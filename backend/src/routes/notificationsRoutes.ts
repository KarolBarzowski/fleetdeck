import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import {
  listNotifications,
  getUnreadNotificationsCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotificationById,
} from '../controllers/notificationsController';

const router = Router();

router.use(authMiddleware);

router.get('/', listNotifications);

router.get('/unread-count', getUnreadNotificationsCount);

router.patch('/:id/read', markNotificationAsRead);

router.patch('/read-all', markAllNotificationsAsRead);

router.delete('/:id', deleteNotificationById);

export default router;

