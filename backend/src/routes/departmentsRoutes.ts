import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { departmentsController } from '../controllers/departmentsController';

const router = express.Router();

router.get('/', authMiddleware, departmentsController.getDepartments);
router.post('/', authMiddleware, departmentsController.createDepartment);
router.get('/:departmentId', authMiddleware, departmentsController.getDepartmentById);
router.put('/:departmentId', authMiddleware, departmentsController.editDepartment);
router.delete('/:departmentId', authMiddleware, departmentsController.deleteDepartment);

export default router;
