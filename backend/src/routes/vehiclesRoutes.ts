import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import {
  createVehicle,
  updateVehicle,
  vehiclesController,
} from '../controllers/vehiclesController';
import { uploadPhotos } from '../middlewares/uploadPhotos';

const router = express.Router();

router.get('/', authMiddleware, vehiclesController.getVehicles);
router.get('/dashboard', authMiddleware, vehiclesController.getDashboard);
router.get('/dashboard/kpis', authMiddleware, vehiclesController.getKPIs);
router.get('/available', authMiddleware, vehiclesController.getAvailableVehicles);
router.post('/', authMiddleware, uploadPhotos, createVehicle);
router.get('/:vehicleId', authMiddleware, vehiclesController.getVehicleById);
router.put('/:id', authMiddleware, uploadPhotos, updateVehicle);
router.delete('/:vehicleId', authMiddleware, vehiclesController.deleteVehicle);

export default router;
