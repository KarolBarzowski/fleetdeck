import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { usersController } from '../controllers/usersController';

const router = express.Router();

router.get('/me', authMiddleware, usersController.getMe);
router.patch('/selectTenant/:id', authMiddleware, usersController.selectTenant);

export default router;
