import { Request, Response } from 'express';
import * as carSharingService from '../services/carSharingService';
import { Reservation, ReservationStatus } from '../models/Reservation';
import mongoose from 'mongoose';
import { IUser } from '../models/User';
import { audit } from '../utils/auditLogger';
import Vehicle from '../models/Vehicle';

export const createCarSharing = async (req: Request, res: Response) => {
  try {
    const { reservationId, departureLocation, departureDate, departureTime, returnLocation, returnDate, returnTime, availableSeats } = req.body;
    const { tenantId, id: userId } = req.user as IUser;

    if (!tenantId || !userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!reservationId || !departureLocation || !departureDate || !departureTime || !returnLocation || !returnDate || !returnTime || !availableSeats) {
      return res.status(400).json({ error: 'Wszystkie pola są wymagane' });
    }

    const reservation = await Reservation.findById(reservationId);
    if (!reservation || reservation.userId.toString() !== userId) {
      return res.status(403).json({ error: 'Reservation not found or access denied' });
    }

    if (reservation.status === ReservationStatus.CANCELED || reservation.status === ReservationStatus.COMPLETED) {
      return res.status(400).json({ error: 'Nie można utworzyć współdzielenia dla anulowanej lub zakończonej rezerwacji' });
    }

    const departureDateTime = new Date(`${departureDate}T${departureTime}`);
    const returnDateTime = new Date(`${returnDate}T${returnTime}`);
    const reservationStart = new Date(reservation.startDate);
    const reservationEnd = new Date(reservation.endDate);

    if (isNaN(departureDateTime.getTime())) {
      return res.status(400).json({ error: 'Nieprawidłowy format daty i czasu wyjazdu' });
    }
    if (isNaN(returnDateTime.getTime())) {
      return res.status(400).json({ error: 'Nieprawidłowy format daty i czasu powrotu' });
    }

    if (departureDateTime >= returnDateTime) {
      return res.status(400).json({ error: 'Data wyjazdu musi być wcześniejsza niż data powrotu' });
    }

    if (departureDateTime < reservationStart || returnDateTime > reservationEnd) {
      return res.status(400).json({ error: 'Daty współdzielenia muszą mieścić się w okresie rezerwacji' });
    }

    const now = new Date();
    if (departureDateTime < now) {
      return res.status(400).json({ error: 'Data wyjazdu nie może być w przeszłości' });
    }

    if (availableSeats < 1 || availableSeats > 10) {
      return res.status(400).json({ error: 'Liczba miejsc musi być między 1 a 10' });
    }

    const carSharing = await carSharingService.createCarSharing({
      tenantId: new mongoose.Types.ObjectId(tenantId),
      reservationId: new mongoose.Types.ObjectId(reservationId),
      driverId: new mongoose.Types.ObjectId(userId),
      departureLocation,
      departureDate,
      departureTime,
      returnLocation,
      returnDate,
      returnTime,
      availableSeats,
    });

    const populatedCarSharing = await carSharingService.getCarSharingById(carSharing.id);
    
    const vehicle = (populatedCarSharing as any)?.reservationId?.vehicleId;
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    
    await audit.carSharing.created(req, carSharing.id, vehicleName);
    
    res.status(201).json(populatedCarSharing);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getCarSharings = async (req: Request, res: Response) => {
  try {
    const { tenantId } = req.user as IUser;

    if (!tenantId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const carSharings = await carSharingService.getCarSharings(tenantId);
    res.json(Array.isArray(carSharings) ? carSharings : []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getCarSharingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const carSharing = await carSharingService.getCarSharingById(id);
    
    if (!carSharing) {
      return res.status(404).json({ error: 'Car sharing not found' });
    }

    res.json(carSharing);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const joinCarSharing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user as IUser;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const carSharing = await carSharingService.joinCarSharing(id, userId);
    
    const populatedCarSharing = await carSharingService.getCarSharingById(id);
    const vehicle = (populatedCarSharing as any)?.reservationId?.vehicleId;
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    
    await audit.carSharing.joined(req, id, vehicleName);
    
    res.json(carSharing);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const leaveCarSharing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user as IUser;

    const carSharing = await carSharingService.leaveCarSharing(id, userId);
    res.json(carSharing);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const cancelCarSharing = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user as IUser;

    const populatedBeforeCancel = await carSharingService.getCarSharingById(id);
    const vehicle = (populatedBeforeCancel as any)?.reservationId?.vehicleId;
    const vehicleName = vehicle ? `${vehicle.make || ''} ${vehicle.vehicleModel || ''}`.trim() || 'Pojazd' : 'Pojazd';
    
    const carSharing = await carSharingService.cancelCarSharing(id);
    
    if (carSharing.driverId.toString() !== userId) {
      return res.status(403).json({ error: 'Only driver can cancel car sharing' });
    }

    await audit.carSharing.canceled(req, id, vehicleName);

    res.json(carSharing);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

