import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { uploadPhotos } from '../middlewares/uploadPhotos';
import { reportsController } from '../controllers/reportsController';

const router = express.Router();

router.post('/', authMiddleware, uploadPhotos, reportsController.createReport);
router.get('/', authMiddleware, reportsController.listReports);
router.get('/:id', authMiddleware, reportsController.getReportById);
router.patch('/:id/status', authMiddleware, reportsController.updateReportStatus);

export default router;


