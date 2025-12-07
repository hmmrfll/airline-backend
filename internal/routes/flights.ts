import { Router, Request, Response } from 'express';
import db from '../models';
import { z } from 'zod';
import Logger from '../shared/logger/logger';

const router = Router();
const logger = new Logger();

const searchFlightsSchema = z.object({
	departureAirportId: z.coerce.number().optional(),
	arrivalAirportId: z.coerce.number().optional(),
	departureDate: z.string().optional(),
	passengers: z.coerce.number().min(1).max(10).optional().default(1),
});

// GET /api/flights/search - Поиск рейсов
router.get('/search', async (req: Request, res: Response) => {
	try {
		const query = searchFlightsSchema.parse(req.query);

		const where: any = {};

		if (query.departureAirportId) {
			where.departureAirportId = query.departureAirportId;
		}

		if (query.arrivalAirportId) {
			where.arrivalAirportId = query.arrivalAirportId;
		}

		if (query.departureDate) {
			const startDate = new Date(query.departureDate);
			startDate.setHours(0, 0, 0, 0);
			const endDate = new Date(query.departureDate);
			endDate.setHours(23, 59, 59, 999);

			where.departureTime = {
				[db.Sequelize.Op.between]: [startDate, endDate],
			};
		}

		// Только будущие рейсы с доступными местами
		where.departureTime = {
			...where.departureTime,
			[db.Sequelize.Op.gte]: new Date(),
		};

		where.availableSeats = {
			[db.Sequelize.Op.gte]: query.passengers || 1,
		};

		const flights = await db.Flight.findAll({
			where,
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
			order: [['departureTime', 'ASC']],
		});

		res.json({ flights });
	} catch (error) {
		logger.error('Error searching flights', error);
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Invalid query parameters', details: error.errors });
		}
		res.status(500).json({ error: 'Internal server error' });
	}
});

// GET /api/flights/:id - Получить информацию о рейсе
router.get('/:id', async (req: Request, res: Response) => {
	try {
		const flightId = parseInt(req.params.id);

		if (isNaN(flightId)) {
			return res.status(400).json({ error: 'Invalid flight ID' });
		}

		const flight = await db.Flight.findByPk(flightId, {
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

		if (!flight) {
			return res.status(404).json({ error: 'Flight not found' });
		}

		res.json({ flight });
	} catch (error) {
		logger.error('Error fetching flight', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

export default router;

