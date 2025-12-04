import { Reservation, IReservation, ReservationStatus } from '../models/Reservation';
import Vehicle from '../models/Vehicle';
import { Types } from 'mongoose';

const createReservation = async (
  tenantId: string,
  userId: string,
  reservationData: Partial<IReservation>
): Promise<IReservation> => {
  const { vehicleId, startDate, endDate } = reservationData;

  if (!vehicleId || !startDate || !endDate) {
    throw new Error('Vehicle ID, start date, and end date are required.');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime())) {
    throw new Error('Nieprawidłowy format daty rozpoczęcia');
  }
  if (isNaN(end.getTime())) {
    throw new Error('Nieprawidłowy format daty zakończenia');
  }

  if (start >= end) {
    throw new Error('Data rozpoczęcia musi być wcześniejsza niż data zakończenia');
  }

  const now = new Date();
  if (start < now) {
    throw new Error('Nie można utworzyć rezerwacji z datą w przeszłości');
  }

  const existingReservation = await Reservation.findOne({
    vehicleId,
    status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING] },
    $or: [
      { startDate: { $lt: end, $gte: start } },
      { endDate: { $gt: start, $lte: end } },
      { startDate: { $lte: start }, endDate: { $gte: end } },
    ],
  });

  if (existingReservation) {
    throw new Error('Vehicle is already reserved for the selected time period.');
  }

  const reservation = new Reservation({
    ...reservationData,
    tenantId: new Types.ObjectId(tenantId),
    userId: new Types.ObjectId(userId),
  });

  await reservation.save();
  return reservation;
};

const getMyReservations = async (userId: string, tenantId: string) => {
  return await Reservation.find({ userId, tenantId })
    .populate('vehicleId')
    .populate('userId', 'firstName lastName');
};

const getReservationsByUserId = async (userId: string, tenantId: string) => {
  return await Reservation.find({ userId, tenantId })
    .populate('vehicleId')
    .populate('userId', 'firstName lastName');
};

const getReservationsByVehicleId = async (vehicleId: string, tenantId: string) => {
  return await Reservation.find({ vehicleId, tenantId }).populate('userId', 'firstName lastName');
};

const cancelReservation = async (reservationId: string, userId: string, tenantId: string) => {
  const reservation = await Reservation.findOne({
    _id: reservationId,
    userId,
    tenantId,
  });

  if (!reservation) {
    throw new Error('Reservation not found or you do not have permission to cancel it.');
  }

  reservation.status = ReservationStatus.CANCELED;
  await reservation.save();
  return reservation;
};

const confirmReservation = async (reservationId: string, userId: string, tenantId: string) => {
  const reservation = await Reservation.findOne({
    _id: reservationId,
    userId,
    tenantId,
  });

  if (!reservation) {
    throw new Error('Reservation not found or you do not have permission to confirm it.');
  }

  reservation.status = ReservationStatus.CONFIRMED;
  await reservation.save();
  return reservation;
};

const updateReservation = async (
  reservationId: string,
  userId: string,
  tenantId: string,
  updateData: Partial<IReservation>
) => {
  const reservation = await Reservation.findOne({
    _id: reservationId,
    userId,
    tenantId,
  });

  if (!reservation) {
    throw new Error('Reservation not found or you do not have permission to update it.');
  }

  if (updateData.startDate || updateData.endDate || updateData.vehicleId) {
    const startDate = updateData.startDate ? new Date(updateData.startDate) : reservation.startDate;
    const endDate = updateData.endDate ? new Date(updateData.endDate) : reservation.endDate;
    const vehicleId = updateData.vehicleId ? updateData.vehicleId : reservation.vehicleId;

    if (isNaN(startDate.getTime())) {
      throw new Error('Nieprawidłowy format daty rozpoczęcia');
    }
    if (isNaN(endDate.getTime())) {
      throw new Error('Nieprawidłowy format daty zakończenia');
    }

    if (startDate >= endDate) {
      throw new Error('Data rozpoczęcia musi być wcześniejsza niż data zakończenia');
    }

    const now = new Date();
    if (startDate < now && new Date(reservation.startDate) >= now) {
      throw new Error('Nie można zmienić daty rozpoczęcia na datę w przeszłości');
    }

    const conflictingReservation = await Reservation.findOne({
      vehicleId,
      status: { $in: [ReservationStatus.CONFIRMED, ReservationStatus.PENDING] },
      _id: { $ne: reservationId },
      $or: [
        { startDate: { $lt: endDate, $gte: startDate } },
        { endDate: { $gt: startDate, $lte: endDate } },
        { startDate: { $lte: startDate }, endDate: { $gte: endDate } },
      ],
    });

    if (conflictingReservation) {
      throw new Error('Vehicle is already reserved for the selected time period.');
    }
  }

  Object.assign(reservation, updateData);
  await reservation.save();
  return reservation;
};

export const reservationsService = {
  createReservation,
  getMyReservations,
  getReservationsByUserId,
  getReservationsByVehicleId,
  cancelReservation,
  confirmReservation,
  updateReservation,
};
