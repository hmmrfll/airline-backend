import { Router, Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import db from '../models';
import { z } from 'zod';
import Logger from '../shared/logger/logger';

const router = Router();
const logger = new Logger();

// Mock auth middleware для разработки
const mockAuth = async (req: Request, res: Response, next: NextFunction) => {
	// Создаем или находим тестового пользователя-админа
	let user = await db.User.findOne({ where: { telegramId: 'mock-admin-123' } });
	if (!user) {
		user = await db.User.create({
			telegramId: 'mock-admin-123',
			firstName: 'Admin',
			lastName: 'User',
			username: 'adminuser',
			email: 'admin@example.com',
		});
	}
	(req as any).user = user;
	next();
};

// TODO: Add admin check middleware
const adminCheck = async (req: Request, res: Response, next: any) => {
	// For now, allow all authenticated users
	// In production, check if user has admin role
	next();
};

const createFlightSchema = z.object({
	flightNumber: z.string().min(1),
	departureAirportId: z.number(),
	arrivalAirportId: z.number(),
	aircraftId: z.number(),
	departureTime: z.string().datetime(),
	arrivalTime: z.string().datetime(),
	price: z.number().positive(),
	availableSeats: z.number().int().min(0),
});

// GET /api/admin/flights - Получить все рейсы
router.get('/flights', mockAuth, adminCheck, async (req: Request, res: Response) => {
	try {
		const flights = await db.Flight.findAll({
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
			order: [['departureTime', 'DESC']],
		});

		res.json({ flights });
	} catch (error) {
		logger.error('Error fetching flights', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

// POST /api/admin/flights - Создать новый рейс
router.post('/flights', mockAuth, adminCheck, async (req: Request, res: Response) => {
	try {
		const data = createFlightSchema.parse(req.body);

		const flight = await db.Flight.create({
			...data,
			departureTime: new Date(data.departureTime),
			arrivalTime: new Date(data.arrivalTime),
		});

		const flightWithDetails = await db.Flight.findByPk(flight.id, {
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
		});

		res.status(201).json({ flight: flightWithDetails });
	} catch (error) {
		logger.error('Error creating flight', error);
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Invalid request data', details: error.errors });
		}
		res.status(500).json({ error: 'Internal server error' });
	}
});

// PUT /api/admin/flights/:id - Обновить рейс
router.put('/flights/:id', mockAuth, adminCheck, async (req: Request, res: Response) => {
	try {
		const flightId = parseInt(req.params.id);
		const data = createFlightSchema.partial().parse(req.body);

		if (isNaN(flightId)) {
			return res.status(400).json({ error: 'Invalid flight ID' });
		}

		const flight = await db.Flight.findByPk(flightId);

		if (!flight) {
			return res.status(404).json({ error: 'Flight not found' });
		}

		// Конвертируем строки дат в Date объекты
		const updateData: any = { ...data };
		if (data.departureTime) {
			updateData.departureTime = new Date(data.departureTime);
		}
		if (data.arrivalTime) {
			updateData.arrivalTime = new Date(data.arrivalTime);
		}

		await flight.update(updateData);

		const updatedFlight = await db.Flight.findByPk(flightId, {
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
		});

		res.json({ flight: updatedFlight });
	} catch (error) {
		logger.error('Error updating flight', error);
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Invalid request data', details: error.errors });
		}
		res.status(500).json({ error: 'Internal server error' });
	}
});

// DELETE /api/admin/flights/:id - Удалить рейс
router.delete('/flights/:id', mockAuth, adminCheck, async (req: Request, res: Response) => {
	try {
		const flightId = parseInt(req.params.id);

		if (isNaN(flightId)) {
			return res.status(400).json({ error: 'Invalid flight ID' });
		}

		const flight = await db.Flight.findByPk(flightId);

		if (!flight) {
			return res.status(404).json({ error: 'Flight not found' });
		}

		await flight.destroy();

		res.json({ message: 'Flight deleted successfully' });
	} catch (error) {
		logger.error('Error deleting flight', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

// GET /api/admin/bookings - Получить все бронирования
router.get('/bookings', mockAuth, adminCheck, async (req: Request, res: Response) => {
	try {
		const bookings = await db.Booking.findAll({
			include: [
				{
					model: db.User,
					as: 'user',
					attributes: ['id', 'firstName', 'lastName', 'email', 'phone'],
				},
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

// GET /api/admin/stats - Получить статистику
router.get('/stats', mockAuth, adminCheck, async (req: Request, res: Response) => {
	try {
		const totalBookings = await db.Booking.count();
		const confirmedBookings = await db.Booking.count({ where: { status: 'confirmed' } });
		const totalRevenue = await db.Booking.sum('totalPrice', { where: { status: 'confirmed' } });
	const totalFlights = await db.Flight.count();
	const upcomingFlights = await db.Flight.count({
		where: {
			departureTime: {
				[Op.gte]: new Date(),
			},
		},
	});

		res.json({
			stats: {
				totalBookings,
				confirmedBookings,
				totalRevenue: totalRevenue || 0,
				totalFlights,
				upcomingFlights,
			},
		});
	} catch (error) {
		logger.error('Error fetching stats', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

export default router;

