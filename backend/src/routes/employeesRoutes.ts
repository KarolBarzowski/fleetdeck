import express from 'express';
import { employeesController } from '../controllers/employeesController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = express.Router();

router.get('/', authMiddleware, employeesController.getEmployees);
router.get('/me', authMiddleware, employeesController.getMyEmployee);
router.get('/:id', authMiddleware, employeesController.getEmployeeById);
router.patch('/:id', authMiddleware, employeesController.updateEmployee);
router.delete('/:id', authMiddleware, employeesController.deleteEmployeeById);

export default router;
