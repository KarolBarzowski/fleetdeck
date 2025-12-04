import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import { listAuditLogs, getAuditLog } from '../controllers/auditLogController';

const router = Router();

router.use(authMiddleware);

router.get('/', listAuditLogs);

router.get('/:id', getAuditLog);

export default router;

