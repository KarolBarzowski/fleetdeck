import { Types } from 'mongoose';
import { Notification, INotification, NotificationType, NotificationPriority } from '../models/Notification';
import Vehicle from '../models/Vehicle';
import { Reservation, ReservationStatus } from '../models/Reservation';

export { NotificationType, NotificationPriority } from '../models/Notification';

export interface CreateNotificationParams {
  tenantId: string | Types.ObjectId;
  userId: string | Types.ObjectId;
  type: NotificationType;
  priority?: NotificationPriority;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

export async function createNotification(params: CreateNotificationParams): Promise<INotification> {
  const {
    tenantId,
    userId,
    type,
    priority = NotificationPriority.MEDIUM,
    title,
    message,
    metadata,
  } = params;

  const notification = new Notification({
    tenantId: new Types.ObjectId(tenantId),
    userId: new Types.ObjectId(userId),
    type,
    priority,
    title,
    message,
    metadata: metadata || {},
  });

  return await notification.save();
}

export interface GetNotificationsParams {
  tenantId: string | Types.ObjectId;
  userId: string | Types.ObjectId;
  read?: boolean;
  type?: NotificationType;
  limit?: number;
}

export async function getNotifications(params: GetNotificationsParams): Promise<INotification[]> {
  const {
    tenantId,
    userId,
    read,
    type,
    limit = 50,
  } = params;

  const query: any = {
    tenantId: new Types.ObjectId(tenantId),
    userId: new Types.ObjectId(userId),
  };

  if (read !== undefined) {
    query.read = read;
  }

  if (type) {
    query.type = type;
  }

  const notifications = await Notification.find(query)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  
  return notifications.map((n: any) => ({
    ...n,
    id: n._id?.toString() || n.id || n._id,
    tenantId: n.tenantId?.toString() || n.tenantId,
    userId: n.userId?.toString() || n.userId,
  }));
}

export async function markAsRead(
  notificationId: string,
  tenantId: string | Types.ObjectId,
  userId: string | Types.ObjectId
): Promise<INotification | null> {
  try {
    if (!Types.ObjectId.isValid(notificationId)) {
      throw new Error(`Invalid notification ID format: ${notificationId}`);
    }

    let tenantObjectId: Types.ObjectId;
    if (typeof tenantId === 'string') {
      if (!Types.ObjectId.isValid(tenantId)) {
        throw new Error(`Invalid tenant ID format: ${tenantId}`);
      }
      tenantObjectId = new Types.ObjectId(tenantId);
    } else {
      tenantObjectId = tenantId;
    }

    let userObjectId: Types.ObjectId;
    if (typeof userId === 'string') {
      if (!Types.ObjectId.isValid(userId)) {
        throw new Error(`Invalid user ID format: ${userId}`);
      }
      userObjectId = new Types.ObjectId(userId);
    } else {
      userObjectId = userId;
    }

    const result = await Notification.findOneAndUpdate(
      {
        _id: new Types.ObjectId(notificationId),
        tenantId: tenantObjectId,
        userId: userObjectId,
      },
      {
        read: true,
        readAt: new Date(),
      },
      { new: true }
    ).lean();

    return result;
  } catch (error: any) {
    console.error('Error in markAsRead service:', {
      notificationId,
      tenantId,
      userId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

export async function markAllAsRead(
  tenantId: string | Types.ObjectId,
  userId: string | Types.ObjectId
): Promise<void> {
  await Notification.updateMany(
    {
      tenantId: new Types.ObjectId(tenantId),
      userId: new Types.ObjectId(userId),
      read: false,
    },
    {
      read: true,
      readAt: new Date(),
    }
  );
}

export async function getUnreadCount(
  tenantId: string | Types.ObjectId,
  userId: string | Types.ObjectId
): Promise<number> {
  return await Notification.countDocuments({
    tenantId: new Types.ObjectId(tenantId),
    userId: new Types.ObjectId(userId),
    read: false,
  });
}

export async function deleteNotification(
  notificationId: string,
  tenantId: string | Types.ObjectId,
  userId: string | Types.ObjectId
): Promise<boolean> {
  const result = await Notification.deleteOne({
    _id: new Types.ObjectId(notificationId),
    tenantId: new Types.ObjectId(tenantId),
    userId: new Types.ObjectId(userId),
  });
  return result.deletedCount > 0;
}

export async function checkUpcomingMaintenance(tenantId: string): Promise<void> {
  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const vehicles = await Vehicle.find({ tenantId: new Types.ObjectId(tenantId) }).lean();

  const { Employee } = await import('../models/Employee');
  const { Roles } = await import('../types/authTypes');

  const employees = await Employee.find({ 
    tenantId: new Types.ObjectId(tenantId), 
    roles: { $in: [Roles.OWNER, Roles.ADMIN] } 
  }).lean();
  const adminUserIds = employees
    .map((e: any) => {
      const userId = e.userId;
      if (typeof userId === 'object' && userId) {
        return userId._id?.toString() || userId.toString();
      }
      return userId?.toString();
    })
    .filter(Boolean);

  for (const vehicle of vehicles) {
    if (!vehicle.maintenanceRecords || vehicle.maintenanceRecords.length === 0) continue;

    for (const record of vehicle.maintenanceRecords) {
      if (!record.nextMaintenanceDate) continue;

      const nextDate = new Date(record.nextMaintenanceDate);
      
      if (nextDate > now && nextDate <= sevenDaysFromNow) {
        for (const userId of adminUserIds) {
          const existingNotification = await Notification.findOne({
            tenantId: new Types.ObjectId(tenantId),
            userId: new Types.ObjectId(userId.toString()),
            type: NotificationType.MAINTENANCE_DUE_SOON,
            'metadata.vehicleId': vehicle._id.toString(),
            'metadata.maintenanceRecordId': (record as any)._id?.toString(),
            'metadata.nextMaintenanceDate': nextDate.toISOString(),
            createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
          }).lean();
          
          if (!existingNotification) {
            await createNotification({
              tenantId,
              userId: userId.toString(),
              type: NotificationType.MAINTENANCE_DUE_SOON,
              priority: NotificationPriority.URGENT,
              title: 'Przegląd techniczny za mniej niż 7 dni',
              message: `Pojazd ${vehicle.make} ${vehicle.vehicleModel} (${vehicle.licensePlate}) - przegląd "${record.name}" za mniej niż 7 dni (${nextDate.toLocaleDateString('pl-PL')})`,
              metadata: {
                vehicleId: vehicle._id.toString(),
                maintenanceRecordId: (record as any)._id?.toString(),
                nextMaintenanceDate: nextDate.toISOString(),
                daysUntil: Math.ceil((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
              },
            });
          }
        }
      }
      else if (nextDate > sevenDaysFromNow && nextDate <= thirtyDaysFromNow) {
        for (const userId of adminUserIds) {
          const existingNotification = await Notification.findOne({
            tenantId: new Types.ObjectId(tenantId),
            userId: new Types.ObjectId(userId.toString()),
            type: NotificationType.MAINTENANCE_DUE_SOON,
            'metadata.vehicleId': vehicle._id.toString(),
            'metadata.maintenanceRecordId': (record as any)._id?.toString(),
            'metadata.nextMaintenanceDate': nextDate.toISOString(),
            createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
          }).lean();
          
          if (!existingNotification) {
            await createNotification({
              tenantId,
              userId: userId.toString(),
              type: NotificationType.MAINTENANCE_DUE_SOON,
              priority: NotificationPriority.HIGH,
              title: 'Przegląd techniczny za mniej niż 30 dni',
              message: `Pojazd ${vehicle.make} ${vehicle.vehicleModel} (${vehicle.licensePlate}) - przegląd "${record.name}" za mniej niż 30 dni (${nextDate.toLocaleDateString('pl-PL')})`,
              metadata: {
                vehicleId: vehicle._id.toString(),
                maintenanceRecordId: (record as any)._id?.toString(),
                nextMaintenanceDate: nextDate.toISOString(),
                daysUntil: Math.ceil((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
              },
            });
          }
        }
      }
    }
  }
}

export async function checkExpiringInsurance(tenantId: string): Promise<void> {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

  const vehicles = await Vehicle.find({
    tenantId: new Types.ObjectId(tenantId),
    'insuranceDetails.endDate': { $exists: true, $ne: null },
  }).lean();

  const { Employee } = await import('../models/Employee');
  const { Roles } = await import('../types/authTypes');

  const employees = await Employee.find({ 
    tenantId: new Types.ObjectId(tenantId), 
    roles: { $in: [Roles.OWNER, Roles.ADMIN] } 
  }).lean();
  const adminUserIds = employees
    .map((e: any) => {
      const userId = e.userId;
      if (typeof userId === 'object' && userId) {
        return userId._id?.toString() || userId.toString();
      }
      return userId?.toString();
    })
    .filter(Boolean);

  for (const vehicle of vehicles) {
    if (!vehicle.insuranceDetails?.endDate) continue;

    const endDate = new Date(vehicle.insuranceDetails.endDate);
    
    if (endDate > now && endDate <= thirtyDaysFromNow) {
      for (const userId of adminUserIds) {
        const existingNotification = await Notification.findOne({
          tenantId: new Types.ObjectId(tenantId),
          userId: new Types.ObjectId(userId.toString()),
          type: NotificationType.INSURANCE_EXPIRING_SOON,
          'metadata.vehicleId': vehicle._id.toString(),
          'metadata.endDate': endDate.toISOString(),
          createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
        }).lean();
        
        if (!existingNotification) {
          await createNotification({
            tenantId,
            userId: userId.toString(),
            type: NotificationType.INSURANCE_EXPIRING_SOON,
            priority: NotificationPriority.URGENT,
            title: 'Ubezpieczenie wygasa za mniej niż 30 dni',
            message: `Ubezpieczenie pojazdu ${vehicle.make} ${vehicle.vehicleModel} (${vehicle.licensePlate}) wygasa za mniej niż 30 dni (${endDate.toLocaleDateString('pl-PL')})`,
            metadata: {
              vehicleId: vehicle._id.toString(),
              endDate: endDate.toISOString(),
              daysUntil: Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
            },
          });
        }
      }
    }
    else if (endDate > thirtyDaysFromNow && endDate <= sixtyDaysFromNow) {
      for (const userId of adminUserIds) {
        const existingNotification = await Notification.findOne({
          tenantId: new Types.ObjectId(tenantId),
          userId: new Types.ObjectId(userId.toString()),
          type: NotificationType.INSURANCE_EXPIRING_SOON,
          'metadata.vehicleId': vehicle._id.toString(),
          'metadata.endDate': endDate.toISOString(),
          createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
        }).lean();
        
        if (!existingNotification) {
          await createNotification({
            tenantId,
            userId: userId.toString(),
            type: NotificationType.INSURANCE_EXPIRING_SOON,
            priority: NotificationPriority.HIGH,
            title: 'Ubezpieczenie wygasa za mniej niż 60 dni',
            message: `Ubezpieczenie pojazdu ${vehicle.make} ${vehicle.vehicleModel} (${vehicle.licensePlate}) wygasa za mniej niż 60 dni (${endDate.toLocaleDateString('pl-PL')})`,
            metadata: {
              vehicleId: vehicle._id.toString(),
              endDate: endDate.toISOString(),
              daysUntil: Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
            },
          });
        }
      }
    }
  }
}

export async function checkEndingReservations(tenantId: string): Promise<void> {
  const now = new Date();
  const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const reservations = await Reservation.find({
    tenantId: new Types.ObjectId(tenantId),
    status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING] },
    endDate: {
      $gte: now,
      $lte: oneDayFromNow,
    },
  })
    .populate('userId', '_id')
    .lean();

  for (const reservation of reservations) {
    const userIdObj = (reservation as any).userId;
    let userId: string | undefined;
    if (typeof userIdObj === 'object' && userIdObj) {
      userId = userIdObj._id?.toString() || userIdObj.id?.toString();
    } else if (typeof userIdObj === 'string') {
      userId = userIdObj;
    }
    if (!userId) continue;

    const existingNotification = await Notification.findOne({
      tenantId: new Types.ObjectId(tenantId),
      userId: new Types.ObjectId(userId),
      type: NotificationType.RESERVATION_ENDING,
      'metadata.reservationId': reservation._id.toString(),
      createdAt: { $gte: new Date(now.getTime() - 12 * 60 * 60 * 1000) },
    }).lean();

    if (!existingNotification) {
      await createNotification({
        tenantId,
        userId: userId.toString(),
        type: NotificationType.RESERVATION_ENDING,
        priority: NotificationPriority.MEDIUM,
        title: 'Rezerwacja kończy się wkrótce',
        message: `Twoja rezerwacja kończy się jutro (${new Date(reservation.endDate).toLocaleDateString('pl-PL')})`,
        metadata: {
          reservationId: reservation._id.toString(),
          vehicleId: reservation.vehicleId.toString(),
          endDate: reservation.endDate.toISOString(),
        },
      });
    }
  }
}

