import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { repairsController } from '../controllers/repairsController';

const router = express.Router();

router.get('/', authMiddleware, repairsController.getRepairs);
router.get('/vehicle/:vehicleId', authMiddleware, repairsController.getRepairsByVehicle);
router.get('/:id', authMiddleware, repairsController.getRepairById);
router.post('/', authMiddleware, repairsController.createRepair);
router.put('/:id', authMiddleware, repairsController.updateRepair);
router.patch('/:id/status', authMiddleware, repairsController.updateRepairStatus);
router.delete('/:id', authMiddleware, repairsController.deleteRepair);

export default router;

