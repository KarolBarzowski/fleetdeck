import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { locationsController } from '../controllers/locationsController';

const router = express.Router();

router.get('/', authMiddleware, locationsController.getLocations);
router.post('/', authMiddleware, locationsController.createLocation);
router.get('/:locationId', authMiddleware, locationsController.getLocationById);
router.put('/:locationId', authMiddleware, locationsController.editLocation);
router.delete('/:locationId', authMiddleware, locationsController.deleteLocation);

export default router;
