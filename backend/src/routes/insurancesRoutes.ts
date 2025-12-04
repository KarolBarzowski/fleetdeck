import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { insurancesController } from '../controllers/insurancesController';

const router = express.Router();

router.get('/', authMiddleware, insurancesController.getInsurances);
router.get('/expiring', authMiddleware, insurancesController.getExpiringSoon);
router.get('/:id', authMiddleware, insurancesController.getInsuranceById);
router.post('/', authMiddleware, insurancesController.createInsurance);
router.put('/:id', authMiddleware, insurancesController.updateInsurance);
router.delete('/:id', authMiddleware, insurancesController.deleteInsurance);

export default router;

