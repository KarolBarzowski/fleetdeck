declare module 'vehicles-types' {
  import { IDepartment } from 'departments-types';
  import { IEmployee } from 'employees-types';
  import { ILocation } from 'locations-types';

  import {
    EuroEmissionStandard,
    FuelType,
    MaintenanceType,
    TransmissionType,
    UsageType,
    VehicleOwnershipType,
    VehicleStatus,
    VehicleType,
  } from '@enums/vehicles';

  interface IPhoto {
    id: string;
    url: string;
    thumbUrl?: string;
    width?: number;
    height?: number;
    size?: number;
    mime?: string;
  }

  interface IVehicle {
    id: string;
    status: VehicleStatus;
    type: VehicleType;
    vin: string;
    make: string;
    vehicleModel: string;
    year: number;
    fuelType?: FuelType;
    euroEmissionStandard?: EuroEmissionStandard;
    transmission?: TransmissionType;
    seatingCapacity: number;
    licensePlate: string;
    mileage?: number;
    locationId?: string | null;
    assignedDriverId?: string | null;
    departmentId?: string | null;
    ownershipType: VehicleOwnershipType;
    usageType: UsageType;
    financingDetails?:
      | ILeaseDetails
      | ILongTermRentalDetails
      | ICashPurchaseDetails
      | ICreditDetails
      | IPrivateUseDetails
      | IOtherDetails;
    insuranceDetails?: IInsuranceDetails;
    maintenanceRecords?: Omit<IMaintenance, 'id'>[];
    photos?: IPhoto[];
  }

  interface IVehiclePopulated
    extends Omit<IVehicle, 'locationId' | 'assignedDriverId' | 'departmentId'> {
    locationId: ILocation | null;
    assignedDriverId: IEmployee | null;
    departmentId: IDepartment | null;
    maintenanceRecords?: IMaintenance[];
  }

  interface ILeaseDetails {
    leasingCompanyName?: string;
    contractNumber?: string;
    startDate?: Date | null;
    endDate?: Date | null;
    buyoutValue?: number;
    monthlyInstallment?: number;
    mileageLimit?: number;
    notes?: string;
  }

  interface ILongTermRentalDetails {
    rentalCompany?: string;
    contractNumber?: string;
    rentalPeriodStart?: Date | null;
    rentalPeriodEnd?: Date | null;
    mileageLimit?: number;
    serviceCostsIncluded?: boolean;
    notes?: string;
  }

  interface ICashPurchaseDetails {
    purchaseDate?: Date | null;
    purchaseValue?: number;
    financingSource?: string;
    notes?: string;
  }

  interface ICreditDetails {
    bankName?: string;
    contractNumber?: string;
    startDate?: Date | null;
    numberOfInstallments?: number;
    monthlyInstallment?: number;
    creditAmount?: number;
    notes?: string;
  }

  interface IPrivateUseDetails {
    ownerDetails?: string;
    startDate?: Date | null;
    notes?: string;
  }

  interface IOtherDetails {
    notes?: string;
  }

  interface IInsuranceDetails {
    insurer?: string;
    policyNumber?: string;
    startDate?: Date | null;
    endDate?: Date | null;
    insuranceType?: string;
    premiumAmount?: number;
    notes?: string;
  }

  interface IMaintenance {
    id: string;
    name: string;
    type: MaintenanceType;
    description?: string;
    date?: Date | null;
    nextMaintenanceDate?: Date | null;
    cost?: number;
    mileage?: number;
  }
}
