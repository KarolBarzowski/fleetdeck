export enum VehicleType {
  Passenger = 'passenger',
  Truck = 'truck',
  Motorcycle = 'motorcycle',
  Van = 'van',
  Bus = 'bus',
  Trailer = 'trailer',
  Other = 'other',
}

export enum VehicleStatus {
  Active = 'active',
  Inactive = 'inactive',
  Maintenance = 'maintenance',
  Decommissioned = 'decommissioned',
}

export enum FuelType {
  PETROL = 'petrol',
  DIESEL = 'diesel',
  ELECTRIC = 'electric',
  HYBRID = 'hybrid',
  PLUGIN_HYBRID = 'pluginHybrid',
  LPG = 'lpg',
  CNG = 'cng',
  HYDROGEN = 'hydrogen',
  OTHER = 'other',
}

export enum EuroEmissionStandard {
  EURO1 = 'euro1',
  EURO2 = 'euro2',
  EURO3 = 'euro3',
  EURO4 = 'euro4',
  EURO5 = 'euro5',
  EURO6 = 'euro6',
  EURO6D = 'euro6d',
  OTHER = 'other',
}

export enum TransmissionType {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
  OTHER = 'other',
}

export enum VehicleOwnershipType {
  LEASE = 'lease',
  LONG_TERM_RENTAL = 'long_term_rental',
  CASH_PURCHASE = 'cash_purchase',
  LOAN = 'loan',
  PRIVATE_USE = 'private_use',
  OTHER = 'other',
}

export enum UsageType {
  SHARED = 'shared',
  ASSIGNED = 'assigned',
  PRIVATE = 'private',
}

export enum MaintenanceType {
  INSPECTION = 'Inspection',
  REPAIR = 'Repair',
  PART_REPLACEMENT = 'Part Replacement',
  OIL_CHANGE = 'Oil Change',
  TIRE_CHANGE = 'Tire Change',
  OTHER = 'Other',
}

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELED = 'CANCELED',
  COMPLETED = 'COMPLETED',
}
