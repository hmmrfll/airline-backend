import { Router, Request, Response } from 'express';
import db from '../models';
import Logger from '../shared/logger/logger';

const router = Router();
const logger = new Logger();

// GET /api/airports - Получить все аэропорты
router.get('/', async (req: Request, res: Response) => {
	try {
		const airports = await db.Airport.findAll({
			order: [['city', 'ASC'], ['name', 'ASC']],
		});

		res.json({ airports });
	} catch (error) {
		logger.error('Error fetching airports', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

// GET /api/airports/:id - Получить конкретный аэропорт
router.get('/:id', async (req: Request, res: Response) => {
	try {
		const airportId = parseInt(req.params.id);

		if (isNaN(airportId)) {
			return res.status(400).json({ error: 'Invalid airport ID' });
		}

		const airport = await db.Airport.findByPk(airportId);

		if (!airport) {
			return res.status(404).json({ error: 'Airport not found' });
		}

		res.json({ airport });
	} catch (error) {
		logger.error('Error fetching airport', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

export default router;

