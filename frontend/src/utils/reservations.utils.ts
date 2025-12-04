import { ReservationStatus } from '@enums/vehicles';
import { IReservation } from 'reservations-types';

export const getReservationStatusBadgeVariant = (status: ReservationStatus) => {
  switch (status) {
    case ReservationStatus.PENDING:
      return 'warning';
    case ReservationStatus.CONFIRMED:
      return 'success';
    case ReservationStatus.CANCELED:
      return 'destructive';
    case ReservationStatus.COMPLETED:
      return 'secondary';
    default:
      return 'secondary';
  }
};

export const getReservationStatusLabel = (status: ReservationStatus) => {
  switch (status) {
    case ReservationStatus.PENDING:
      return 'Oczekująca';
    case ReservationStatus.CONFIRMED:
      return 'Potwierdzona';
    case ReservationStatus.CANCELED:
      return 'Anulowana';
    case ReservationStatus.COMPLETED:
      return 'Zakończona';
    default:
      return status;
  }
};

export const canCancelReservation = (status: ReservationStatus, startDate: string) => {
  const now = new Date();
  const start = new Date(startDate);
  return (
    status === ReservationStatus.PENDING || (status === ReservationStatus.CONFIRMED && start > now)
  );
};

export const filterReservations = (
  reservations: IReservation[],
  searchTerm: string,
  statusFilter: ReservationStatus | 'ALL'
) => {
  return reservations.filter((reservation) => {
    const matchesSearch =
      reservation.vehicleId?.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.vehicleId?.vehicleModel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.vehicleId?.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || reservation.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
};

export const calculateReservationStats = (reservations: IReservation[]) => {
  return {
    total: reservations.length,
    pending: reservations.filter((r) => r.status === ReservationStatus.PENDING).length,
    confirmed: reservations.filter((r) => r.status === ReservationStatus.CONFIRMED).length,
    completed: reservations.filter((r) => r.status === ReservationStatus.COMPLETED).length,
    canceled: reservations.filter((r) => r.status === ReservationStatus.CANCELED).length,
  };
};

export const getUpcomingReservations = (reservations: IReservation[]) => {
  return reservations
    .filter((reservation) => {
      const reservationDate = new Date(reservation.startDate);
      const now = new Date();
      return reservationDate > now && reservation.status === ReservationStatus.CONFIRMED;
    })
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
};

export const getRecentReservations = (reservations: IReservation[], days: number = 7) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return reservations
    .filter((reservation) => {
      const reservationDate = new Date(reservation.startDate);
      return reservationDate >= cutoffDate;
    })
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
};

export const isActiveReservation = (reservation: IReservation) => {
  return (
    reservation.status === ReservationStatus.PENDING ||
    reservation.status === ReservationStatus.CONFIRMED
  );
};

export const isFutureReservation = (reservation: IReservation) => {
  const reservationDate = new Date(reservation.startDate);
  const now = new Date();
  return reservationDate > now;
};

export const isPastReservation = (reservation: IReservation) => {
  const reservationDate = new Date(reservation.endDate);
  const now = new Date();
  return reservationDate < now;
};

export const getReservationsForVehicle = (reservations: IReservation[], vehicleId: string) => {
  return reservations.filter((reservation) => reservation.vehicleId?.id === vehicleId);
};

export const isVehicleAvailable = (
  reservations: IReservation[],
  vehicleId: string,
  startDate: Date,
  endDate: Date
) => {
  const vehicleReservations = getReservationsForVehicle(reservations, vehicleId);

  return !vehicleReservations.some((reservation) => {
    const resStart = new Date(reservation.startDate);
    const resEnd = new Date(reservation.endDate);

    return (
      resStart < endDate &&
      resEnd > startDate &&
      (reservation.status === ReservationStatus.PENDING ||
        reservation.status === ReservationStatus.CONFIRMED)
    );
  });
};
