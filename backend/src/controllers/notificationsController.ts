import { Request, Response } from 'express';
import { IUser } from '../models/User';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  deleteNotification,
  GetNotificationsParams,
} from '../services/notificationsService';

export async function listNotifications(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId || !user.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { read, type, limit } = req.query;

    const params: GetNotificationsParams = {
      tenantId: user.tenantId,
      userId: user.id,
      limit: limit ? parseInt(limit as string, 10) : undefined,
    };

    if (read !== undefined) {
      params.read = read === 'true';
    }

    if (type) {
      params.type = type as any;
    }

    const notifications = await getNotifications(params);

    return res.json(notifications);
  } catch (error: any) {
    console.error('Error listing notifications:', error);
    return res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}

export async function getUnreadNotificationsCount(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId || !user.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const count = await getUnreadCount(user.tenantId, user.id);

    return res.json({ count });
  } catch (error: any) {
    console.error('Error getting unread count:', error);
    return res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}

export async function markNotificationAsRead(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId || !user.id) {
      console.error('Unauthorized: missing user, tenantId, or id', {
        hasUser: !!user,
        hasTenantId: !!user?.tenantId,
        hasId: !!user?.id,
        userId: user?.id,
        tenantId: user?.tenantId,
      });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid notification ID' });
    }

    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid notification ID format' });
    }
    console.log('Marking notification as read:', {
      notificationId: id,
      tenantId: user.tenantId,
      userId: user.id,
      tenantIdType: typeof user.tenantId,
      userIdType: typeof user.id,
    });

    const notification = await markAsRead(id, user.tenantId, user.id);

    if (!notification) {
      console.warn('Notification not found:', {
        notificationId: id,
        tenantId: user.tenantId,
        userId: user.id,
      });
      return res.status(404).json({ error: 'Notification not found' });
    }

    return res.json(notification);
  } catch (error: any) {
    console.error('Error marking notification as read:', {
      error: error?.message,
      stack: error?.stack,
      params: req.params,
      user: req.user ? {
        id: (req.user as IUser).id,
        tenantId: (req.user as IUser).tenantId,
      } : 'no user',
    });
    return res.status(500).json({ 
      error: error?.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    });
  }
}

export async function markAllNotificationsAsRead(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId || !user.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await markAllAsRead(user.tenantId, user.id);

    return res.json({ message: 'All notifications marked as read' });
  } catch (error: any) {
    console.error('Error marking all notifications as read:', error);
    return res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}

export async function deleteNotificationById(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId || !user.id) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const deleted = await deleteNotification(id, user.tenantId, user.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    return res.json({ message: 'Notification deleted' });
  } catch (error: any) {
    console.error('Error deleting notification:', error);
    return res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}

