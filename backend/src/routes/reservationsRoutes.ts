import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { reservationsController } from '../controllers/reservationsController';

const router = express.Router();

router.post('/', authMiddleware, reservationsController.createReservation);
router.get('/my', authMiddleware, reservationsController.getMyReservations);
router.get('/user/:userId', authMiddleware, reservationsController.getReservationsByUserId);
router.get(
  '/vehicle/:vehicleId',
  authMiddleware,
  reservationsController.getReservationsByVehicleId
);
router.patch('/:reservationId', authMiddleware, reservationsController.updateReservation);
router.delete('/:reservationId', authMiddleware, reservationsController.cancelReservation);
router.patch('/:reservationId/confirm', authMiddleware, reservationsController.confirmReservation);

export default router;
