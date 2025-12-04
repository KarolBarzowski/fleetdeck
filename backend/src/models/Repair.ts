import { Schema, model, Document, Types } from 'mongoose';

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

export interface IRepair extends Document {
  tenantId: string | Types.ObjectId;
  vehicleId: Types.ObjectId;
  title: string;
  description: string;
  type: RepairType;
  status: RepairStatus;
  cost?: number;
  mileage?: number;
  repairDate: Date;
  completionDate?: Date;
  workshopName?: string;
  contactInfo?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const repairSchema = new Schema<IRepair>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, enum: Object.values(RepairType), required: true },
    status: { type: String, enum: Object.values(RepairStatus), default: RepairStatus.PENDING },
    cost: { type: Number, min: 0 },
    mileage: { type: Number, min: 0 },
    repairDate: { type: Date, required: true },
    completionDate: { type: Date },
    workshopName: { type: String },
    contactInfo: { type: String },
    notes: { type: String },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

const Repair = model<IRepair>('Repair', repairSchema);

export default Repair;

