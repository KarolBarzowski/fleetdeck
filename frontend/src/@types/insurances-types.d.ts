declare module 'insurances-types' {
  export enum InsuranceType {
    LIABILITY = 'LIABILITY',
    FULL = 'FULL',
    CASCO = 'CASCO',
    OC = 'OC',
    AC = 'AC',
  }

  export interface IInsurance {
    id: string;
    tenantId: string;
    vehicleId: string | VehicleInfo;
    insurer: string;
    policyNumber: string;
    insuranceType: InsuranceType;
    startDate: string;
    endDate: string;
    premiumAmount?: number;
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

