declare module 'reservations-types' {
  import { ReservationStatus } from '@enums/vehicles';
  import { IVehiclePopulated } from 'vehicles-types';

  export interface IReservation {
    id: string;
    tenantId: string;
    vehicleId: IVehiclePopulated;
    userId: string | { id: string; firstName: string; lastName: string };
    startDate: string;
    endDate: string;
    purpose?: string;
    status: ReservationStatus;
  }

  export interface VehicleWithAvailability extends IVehiclePopulated {
    availability: {
      status: 'available' | 'busy' | 'in-service';
      busyUntil?: string;
      busyByName?: string;
      busyById?: string;
    };
  }
}
