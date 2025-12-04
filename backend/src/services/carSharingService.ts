import { ICarSharing, CarSharingStatus } from '../models/CarSharing';
import { CarSharing } from '../models/CarSharing';
import mongoose from 'mongoose';

export const createCarSharing = async (data: Partial<ICarSharing>) => {
  return await CarSharing.create(data);
};

export const getCarSharings = async (tenantId: string) => {
  return await CarSharing.find({ tenantId: new mongoose.Types.ObjectId(tenantId), status: CarSharingStatus.ACTIVE })
    .populate({
      path: 'reservationId',
      populate: {
        path: 'vehicleId',
        select: 'make vehicleModel licensePlate photos',
      },
    })
    .populate('driverId', 'firstName lastName email')
    .populate('passengers.userId', 'firstName lastName email')
    .sort({ createdAt: -1 });
};

export const getCarSharingById = async (id: string) => {
  return await CarSharing.findById(id)
    .populate({
      path: 'reservationId',
      populate: {
        path: 'vehicleId',
        select: 'make vehicleModel licensePlate photos',
      },
    })
    .populate('driverId', 'firstName lastName email')
    .populate('passengers.userId', 'firstName lastName email');
};

export const getCarSharingByReservationId = async (reservationId: string) => {
  return await CarSharing.findOne({ reservationId: new mongoose.Types.ObjectId(reservationId) });
};

export const getCarSharingByReservationIdAndDates = async (
  reservationId: string,
  departureDate: string,
  departureTime: string,
  returnDate: string,
  returnTime: string
) => {
  return await CarSharing.findOne({
    reservationId: new mongoose.Types.ObjectId(reservationId),
    departureDate,
    departureTime,
    returnDate,
    returnTime,
  });
};

export const joinCarSharing = async (carSharingId: string, userId: string) => {
  const carSharing = await CarSharing.findById(carSharingId);
  
  if (!carSharing) {
    throw new Error('Car sharing not found');
  }

  if (carSharing.status !== CarSharingStatus.ACTIVE) {
    throw new Error('Nie można dołączyć do anulowanego lub zakończonego współdzielenia');
  }

  const departureDateTime = new Date(`${carSharing.departureDate}T${carSharing.departureTime}`);
  const now = new Date();
  if (departureDateTime < now) {
    throw new Error('Nie można dołączyć do przejazdu, który już się rozpoczął');
  }

  const isPassenger = carSharing.passengers.some(
    (p) => p.userId.toString() === userId
  );

  if (isPassenger) {
    throw new Error('You are already a passenger');
  }

  if (carSharing.driverId.toString() === userId) {
    throw new Error('Kierowca nie może dołączyć jako pasażer');
  }

  const takenSeats = carSharing.passengers.length;
  if (takenSeats >= carSharing.availableSeats) {
    throw new Error('No available seats');
  }

  carSharing.passengers.push({ userId: userId as any, joinedAt: new Date() });
  await carSharing.save();

  return carSharing;
};

export const leaveCarSharing = async (carSharingId: string, userId: string) => {
  const carSharing = await CarSharing.findById(carSharingId);
  
  if (!carSharing) {
    throw new Error('Car sharing not found');
  }

  carSharing.passengers = carSharing.passengers.filter(
    (p) => p.userId.toString() !== userId
  );
  
  await carSharing.save();

  return carSharing;
};

export const cancelCarSharing = async (carSharingId: string) => {
  const carSharing = await CarSharing.findById(carSharingId);
  
  if (!carSharing) {
    throw new Error('Car sharing not found');
  }

  carSharing.status = CarSharingStatus.CANCELLED;
  await carSharing.save();

  return carSharing;
};

export const updateCarSharing = async (id: string, data: Partial<ICarSharing>) => {
  return await CarSharing.findByIdAndUpdate(id, data, { new: true });
};

