import { Router, Request, Response, NextFunction } from 'express';
import db from '../models';
import { z } from 'zod';
import Logger from '../shared/logger/logger';

const router = Router();
const logger = new Logger();

// Mock auth middleware для разработки
const mockAuth = async (req: Request, res: Response, next: NextFunction) => {
	// Создаем или находим тестового пользователя
	let user = await db.User.findOne({ where: { telegramId: 'mock-user-123' } });
	if (!user) {
		user = await db.User.create({
			telegramId: 'mock-user-123',
			firstName: 'Test',
			lastName: 'User',
			username: 'testuser',
			email: 'user@example.com',
		});
	}
	(req as any).user = user;
	next();
};

const createBookingSchema = z.object({
	flightId: z.number(),
	passengers: z.array(
		z.object({
			name: z.string().min(1),
			passport: z.string().min(1),
		}),
	).min(1),
});

// POST /api/bookings - Создать бронирование
router.post('/', mockAuth, async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.id;
		if (!userId) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const data = createBookingSchema.parse(req.body);

		// Проверяем доступность рейса
		const flight = await db.Flight.findByPk(data.flightId, {
			include: [
				{
					model: db.Aircraft,
					as: 'aircraft',
				},
			],
		});

		if (!flight) {
			return res.status(404).json({ error: 'Flight not found' });
		}

		if (flight.availableSeats < data.passengers.length) {
			return res.status(400).json({ error: 'Not enough available seats' });
		}

		if (new Date(flight.departureTime) < new Date()) {
			return res.status(400).json({ error: 'Flight has already departed' });
		}

		// Создаем бронирование
		const totalPrice = Number(flight.price) * data.passengers.length;

		const booking = await db.Booking.create({
			userId,
			status: 'pending',
			totalPrice,
		});

		// Создаем билеты
		const tickets = await Promise.all(
			data.passengers.map((passenger, index) =>
			db.Ticket.create({
				bookingId: booking.id,
				flightId: flight.id,
				passengerName: passenger.name,
				passengerPassport: passenger.passport,
				seatNumber: null, // Можно добавить логику выбора места
				price: flight.price,
			}),
			),
		);

		// Обновляем количество доступных мест
		await flight.update({
			availableSeats: flight.availableSeats - data.passengers.length,
		});

		// Подтверждаем бронирование
		await booking.update({ status: 'confirmed' });

		const bookingWithDetails = await db.Booking.findByPk(booking.id, {
			include: [
				{
					model: db.Ticket,
					as: 'tickets',
					include: [
						{
							model: db.Flight,
							as: 'flight',
							include: [
								{
									model: db.Airport,
									as: 'departureAirport',
								},
								{
									model: db.Airport,
									as: 'arrivalAirport',
								},
							],
						},
					],
				},
			],
		});

		res.status(201).json({ booking: bookingWithDetails });
	} catch (error) {
		logger.error('Error creating booking', error);
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Invalid request data', details: error.errors });
		}
		res.status(500).json({ error: 'Internal server error' });
	}
});

// GET /api/bookings - Получить все бронирования пользователя
router.get('/', mockAuth, async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.id;
		if (!userId) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const bookings = await db.Booking.findAll({
			where: { userId },
			include: [
				{
					model: db.Ticket,
					as: 'tickets',
					include: [
						{
							model: db.Flight,
							as: 'flight',
							include: [
								{
									model: db.Airport,
									as: 'departureAirport',
									attributes: ['id', 'code', 'name', 'city', 'country'],
								},
								{
									model: db.Airport,
									as: 'arrivalAirport',
									attributes: ['id', 'code', 'name', 'city', 'country'],
								},
								{
									model: db.Aircraft,
									as: 'aircraft',
									attributes: ['id', 'model', 'capacity'],
								},
							],
						},
					],
				},
			],
			order: [['createdAt', 'DESC']],
		});

		res.json({ bookings });
	} catch (error) {
		logger.error('Error fetching bookings', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

// GET /api/bookings/:id - Получить конкретное бронирование
router.get('/:id', mockAuth, async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.id;
		if (!userId) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const bookingId = parseInt(req.params.id);

		if (isNaN(bookingId)) {
			return res.status(400).json({ error: 'Invalid booking ID' });
		}

		const booking = await db.Booking.findOne({
			where: { id: bookingId, userId },
			include: [
				{
					model: db.Ticket,
					as: 'tickets',
					include: [
						{
							model: db.Flight,
							as: 'flight',
							include: [
								{
									model: db.Airport,
									as: 'departureAirport',
									attributes: ['id', 'code', 'name', 'city', 'country'],
								},
								{
									model: db.Airport,
									as: 'arrivalAirport',
									attributes: ['id', 'code', 'name', 'city', 'country'],
								},
								{
									model: db.Aircraft,
									as: 'aircraft',
									attributes: ['id', 'model', 'capacity'],
								},
							],
						},
					],
				},
			],
		});

		if (!booking) {
			return res.status(404).json({ error: 'Booking not found' });
		}

		res.json({ booking });
	} catch (error) {
		logger.error('Error fetching booking', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

// DELETE /api/bookings/:id - Отменить бронирование
router.delete('/:id', mockAuth, async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.id;
		if (!userId) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const bookingId = parseInt(req.params.id);

		if (isNaN(bookingId)) {
			return res.status(400).json({ error: 'Invalid booking ID' });
		}

		const booking = await db.Booking.findOne({
			where: { id: bookingId, userId },
			include: [
				{
					model: db.Ticket,
					as: 'tickets',
					include: [
						{
							model: db.Flight,
							as: 'flight',
						},
					],
				},
			],
		});

		if (!booking) {
			return res.status(404).json({ error: 'Booking not found' });
		}

		if (booking.status === 'cancelled') {
			return res.status(400).json({ error: 'Booking already cancelled' });
		}

	// Возвращаем места обратно
	if (booking.tickets && booking.tickets.length > 0) {
		for (const ticket of booking.tickets) {
			const flight = await db.Flight.findByPk(ticket.flightId);
			if (flight) {
				await flight.update({
					availableSeats: flight.availableSeats + 1,
				});
			}
		}
	}

		// Отменяем бронирование
		await booking.update({ status: 'cancelled' });

		res.json({ message: 'Booking cancelled successfully', booking });
	} catch (error) {
		logger.error('Error cancelling booking', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

export default router;

