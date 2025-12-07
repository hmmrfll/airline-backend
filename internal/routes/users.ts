import { Router, Request, Response } from 'express';
import db from '../models';
import { z } from 'zod';
import Logger from '../shared/logger/logger';
import AuthMiddleware from '../shared/middleware/auth';
import config from '../../cmd/config';

const router = Router();
const logger = new Logger();
const authMiddleware = new AuthMiddleware(config, logger);

const updateUserSchema = z.object({
	email: z.string().email().optional(),
	phone: z.string().optional(),
	passportNumber: z.string().optional(),
});

// GET /api/users/me - Получить информацию о текущем пользователе
router.get('/me', authMiddleware.authenticate.bind(authMiddleware), async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.id;
		if (!userId) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const user = await db.User.findByPk(userId);

		if (!user) {
			return res.status(404).json({ error: 'User not found' });
		}

		res.json({ user });
	} catch (error) {
		logger.error('Error fetching user', error);
		res.status(500).json({ error: 'Internal server error' });
	}
});

// PUT /api/users/me - Обновить информацию о пользователе
router.put('/me', authMiddleware.authenticate.bind(authMiddleware), async (req: Request, res: Response) => {
	try {
		const userId = (req as any).user?.id;
		if (!userId) {
			return res.status(401).json({ error: 'Unauthorized' });
		}

		const data = updateUserSchema.parse(req.body);

		const user = await db.User.findByPk(userId);

		if (!user) {
			return res.status(404).json({ error: 'User not found' });
		}

		await user.update(data);

		res.json({ user });
	} catch (error) {
		logger.error('Error updating user', error);
		if (error instanceof z.ZodError) {
			return res.status(400).json({ error: 'Invalid request data', details: error.errors });
		}
		res.status(500).json({ error: 'Internal server error' });
	}
});

export default router;

