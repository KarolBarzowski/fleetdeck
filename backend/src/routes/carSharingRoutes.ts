import express from 'express';
import * as carSharingController from '../controllers/carSharingController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = express.Router();

router.post('/', authMiddleware, carSharingController.createCarSharing);
router.get('/', authMiddleware, carSharingController.getCarSharings);
router.get('/:id', authMiddleware, carSharingController.getCarSharingById);
router.post('/:id/join', authMiddleware, carSharingController.joinCarSharing);
router.post('/:id/leave', authMiddleware, carSharingController.leaveCarSharing);
router.post('/:id/cancel', authMiddleware, carSharingController.cancelCarSharing);

export default router;

