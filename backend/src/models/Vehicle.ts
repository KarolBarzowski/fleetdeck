import { Schema, model, Document, Types } from 'mongoose';
import {
  EuroEmissionStandard,
  FuelType,
  MaintenanceType,
  TransmissionType,
  UsageType,
  VehicleOwnershipType,
  VehicleStatus,
  VehicleType,
} from '../types/vehiclesTypes';

export interface ILeaseDetails {
  leasingCompanyName?: string;
  contractNumber?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  buyoutValue?: number;
  monthlyInstallment?: number;
  mileageLimit?: number;
  notes?: string;
}

export interface ILongTermRentalDetails {
  rentalCompany?: string;
  contractNumber?: string;
  rentalPeriodStart?: Date | null;
  rentalPeriodEnd?: Date | null;
  mileageLimit?: number;
  serviceCostsIncluded?: boolean;
  notes?: string;
}

export interface ICashPurchaseDetails {
  purchaseDate?: Date | null;
  purchaseValue?: number;
  financingSource?: string;
  notes?: string;
}

export interface ICreditDetails {
  bankName?: string;
  contractNumber?: string;
  startDate?: Date | null;
  numberOfInstallments?: number;
  monthlyInstallment?: number;
  creditAmount?: number;
  notes?: string;
}

export interface IPrivateUseDetails {
  ownerDetails?: string;
  startDate?: Date | null;
  notes?: string;
}

export interface IOtherDetails {
  notes?: string;
}

export interface IInsuranceDetails {
  insurer?: string;
  policyNumber?: string;
  startDate?: Date | null;
  endDate?: Date | null;
  insuranceType?: string;
  premiumAmount?: number;
  notes?: string;
}

export interface IMaintenance {
  name: string;
  type: MaintenanceType;
  description?: string;
  date?: Date | null;
  nextMaintenanceDate?: Date | null;
  cost?: number;
  mileage?: number;
}

export interface IPhoto {
  id: string;
  key: string;
  url: string;
  thumbKey?: string;
  thumbUrl?: string;
  order: number;
}

export interface IVehicle extends Document {
  tenantId: string | Types.ObjectId;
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
  locationId: Types.ObjectId | null;
  assignedDriverId: Types.ObjectId | null;
  departmentId: Types.ObjectId | null;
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
  maintenanceRecords?: IMaintenance[];
  photos: IPhoto[];
}

const leaseDetailsSchema = new Schema<ILeaseDetails>(
  {
    leasingCompanyName: { type: String },
    contractNumber: { type: String },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    buyoutValue: { type: Number, min: 0 },
    monthlyInstallment: { type: Number, min: 0 },
    mileageLimit: { type: Number, min: 0 },
    notes: { type: String },
  },
  { _id: false }
);

const longTermRentalDetailsSchema = new Schema<ILongTermRentalDetails>(
  {
    rentalCompany: { type: String },
    contractNumber: { type: String },
    rentalPeriodStart: { type: Date, default: null },
    rentalPeriodEnd: { type: Date, default: null },
    mileageLimit: { type: Number, min: 0 },
    serviceCostsIncluded: { type: Boolean },
    notes: { type: String },
  },
  { _id: false }
);

const cashPurchaseDetailsSchema = new Schema<ICashPurchaseDetails>(
  {
    purchaseDate: { type: Date, default: null },
    purchaseValue: { type: Number, min: 0 },
    financingSource: { type: String },
    notes: { type: String },
  },
  { _id: false }
);

const creditDetailsSchema = new Schema<ICreditDetails>(
  {
    bankName: { type: String },
    contractNumber: { type: String },
    startDate: { type: Date, default: null },
    numberOfInstallments: { type: Number, min: 0 },
    monthlyInstallment: { type: Number, min: 0 },
    creditAmount: { type: Number, min: 0 },
    notes: { type: String },
  },
  { _id: false }
);

const privateUseDetailsSchema = new Schema<IPrivateUseDetails>(
  {
    ownerDetails: { type: String },
    startDate: { type: Date, default: null },
    notes: { type: String },
  },
  { _id: false }
);

const otherDetailsSchema = new Schema<IOtherDetails>(
  {
    notes: { type: String },
  },
  { _id: false }
);

const insuranceDetailsSchema = new Schema<IInsuranceDetails>(
  {
    insurer: { type: String },
    policyNumber: { type: String },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    insuranceType: { type: String },
    premiumAmount: { type: Number, min: 0 },
    notes: { type: String },
  },
  { _id: false }
);

const maintenanceSchema = new Schema<IMaintenance>(
  {
    name: { type: String, required: true },
    type: { type: String, enum: Object.values(MaintenanceType), required: true },
    description: { type: String },
    date: { type: Date, default: null },
    nextMaintenanceDate: { type: Date, default: null },
    cost: { type: Number, min: 0 },
    mileage: { type: Number, min: 0 },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

const PhotoSchema = new Schema(
  {
    id: { type: String, required: true },
    key: { type: String, required: true },
    url: { type: String, required: true },
    thumbKey: { type: String },
    thumbUrl: { type: String },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const vehicleSchema = new Schema<IVehicle>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    status: { type: String, enum: Object.values(VehicleStatus), required: true },
    type: { type: String, enum: Object.values(VehicleType), required: true },
    vin: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      minlength: 17,
      maxlength: 17,
    },
    make: { type: String, required: true },
    vehicleModel: { type: String, required: true },
    year: { type: Number, required: true },
    fuelType: { type: String, enum: Object.values(FuelType) },
    euroEmissionStandard: { type: String, enum: Object.values(EuroEmissionStandard) },
    transmission: { type: String, enum: Object.values(TransmissionType) },
    seatingCapacity: { type: Number, required: true },
    licensePlate: { type: String, required: true, unique: true },
    mileage: { type: Number, min: 0 },
    locationId: { type: Schema.Types.ObjectId, ref: 'Location', default: null },
    assignedDriverId: { type: Schema.Types.ObjectId, ref: 'Employee', default: null },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', default: null },
    ownershipType: { type: String, enum: Object.values(VehicleOwnershipType), required: true },
    usageType: { type: String, enum: Object.values(UsageType), required: true },

    financingDetails: { type: Object },

    insuranceDetails: { type: insuranceDetailsSchema, _id: false },
    maintenanceRecords: [{ type: maintenanceSchema }],
    photos: { type: [PhotoSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

const Vehicle = model<IVehicle>('Vehicle', vehicleSchema);

export default Vehicle;
