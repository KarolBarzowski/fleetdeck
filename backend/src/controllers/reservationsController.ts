import { NextFunction, Request, Response } from 'express';
import { reservationsService } from '../services/reservationsService';
import { IUser } from '../models/User';
import { audit } from '../utils/auditLogger';
import Vehicle from '../models/Vehicle';
import { createNotification } from '../services/notificationsService';
import { NotificationType, NotificationPriority } from '../models/Notification';
import { Employee } from '../models/Employee';
import { Roles } from '../types/authTypes';

const createReservation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId, id: userId } = req.user as IUser;
    const reservation = await reservationsService.createReservation(tenantId!, userId, req.body);
    
    const vehicle = await Vehicle.findById(reservation.vehicleId);
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    
    await audit.reservation.created(req, reservation.id || (reservation as any)._id?.toString() || '', vehicleName);
    
    res.status(201).json(reservation);
  } catch (error) {
    next(error);
  }
};

const getMyReservations = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId, tenantId } = req.user as IUser;
    const reservations = await reservationsService.getMyReservations(userId, tenantId!);
    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

const getReservationsByUserId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { userId } = req.params;
    const reservations = await reservationsService.getReservationsByUserId(userId, tenantId!);
    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

const getReservationsByVehicleId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tenantId } = req.user as IUser;
    const { vehicleId } = req.params;
    const reservations = await reservationsService.getReservationsByVehicleId(vehicleId, tenantId!);
    res.json(reservations);
  } catch (error) {
    next(error);
  }
};

const cancelReservation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId, tenantId } = req.user as IUser;
    const { reservationId } = req.params;
    
    const myReservations = await reservationsService.getMyReservations(userId, tenantId!);
    const reservation = myReservations.find((r: any) => (r.id || (r as any)._id?.toString()) === reservationId);
    const vehicle = reservation && (reservation as any).vehicleId ? await Vehicle.findById((reservation as any).vehicleId) : null;
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    
    await reservationsService.cancelReservation(reservationId, userId, tenantId!);
    
    await audit.reservation.canceled(req, reservationId, vehicleName);
    
    try {
      const employees = await Employee.find({ tenantId, roles: { $in: [Roles.OWNER, Roles.ADMIN] } }).lean();
      const adminUserIds = employees.map((e: any) => e.userId).filter(Boolean);
      
      for (const adminUserId of adminUserIds) {
        await createNotification({
          tenantId: tenantId!,
          userId: adminUserId.toString(),
          type: NotificationType.RESERVATION_CANCELED,
          priority: NotificationPriority.MEDIUM,
          title: 'Rezerwacja została anulowana',
          message: `Użytkownik anulował rezerwację pojazdu: ${vehicleName}`,
          metadata: {
            reservationId,
            vehicleId: reservation && (reservation as any).vehicleId ? (reservation as any).vehicleId.toString() : '',
            userId: userId.toString(),
          },
        });
      }
    } catch (error) {
      console.error('Error creating cancellation notification:', error);
    }
    
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const confirmReservation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId, tenantId } = req.user as IUser;
    const { reservationId } = req.params;
    const reservation = await reservationsService.confirmReservation(reservationId, userId, tenantId!);
    
    try {
      const reservationUserId = (reservation as any).userId?.toString() || (reservation as any).userId;
      if (reservationUserId) {
        const vehicle = await Vehicle.findById((reservation as any).vehicleId);
        const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
        
        await createNotification({
          tenantId: tenantId!,
          userId: reservationUserId,
          type: NotificationType.RESERVATION_APPROVED,
          priority: NotificationPriority.MEDIUM,
          title: 'Rezerwacja została zatwierdzona',
          message: `Twoja rezerwacja pojazdu ${vehicleName} została zatwierdzona`,
          metadata: {
            reservationId: reservationId,
            vehicleId: (reservation as any).vehicleId?.toString(),
          },
        });
      }
    } catch (error) {
      console.error('Error creating approval notification:', error);
    }
    
    res.json(reservation);
  } catch (error) {
    next(error);
  }
};

const updateReservation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId, tenantId } = req.user as IUser;
    const { reservationId } = req.params;
    const reservation = await reservationsService.updateReservation(reservationId, userId, tenantId!, req.body);
    res.json(reservation);
  } catch (error) {
    next(error);
  }
};

export const reservationsController = {
  createReservation,
  getMyReservations,
  getReservationsByUserId,
  getReservationsByVehicleId,
  cancelReservation,
  confirmReservation,
  updateReservation,
};
