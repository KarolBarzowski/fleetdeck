declare module 'repairs-types' {
  export enum RepairStatus {
    PENDING = 'PENDING',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
  }

  export enum RepairType {
    MAINTENANCE = 'MAINTENANCE',
    REPAIR = 'REPAIR',
    ACCIDENT = 'ACCIDENT',
    INSPECTION = 'INSPECTION',
    OTHER = 'OTHER',
  }

  export interface IRepair {
    id: string;
    tenantId: string;
    vehicleId: string | VehicleInfo;
    title: string;
    description: string;
    type: RepairType;
    status: RepairStatus;
    cost?: number;
    mileage?: number;
    repairDate: string;
    completionDate?: string;
    workshopName?: string;
    contactInfo?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
  }

  interface VehicleInfo {
    id: string;
    make: string;
    vehicleModel: string;
    licensePlate: string;
    vin?: string;
  }
}

