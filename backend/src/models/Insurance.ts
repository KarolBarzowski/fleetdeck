import { Schema, model, Document, Types } from 'mongoose';

export enum InsuranceType {
  LIABILITY = 'LIABILITY',
  FULL = 'FULL',
  CASCO = 'CASCO',
  OC = 'OC',
  AC = 'AC',
}

export interface IInsurance extends Document {
  tenantId: string | Types.ObjectId;
  vehicleId: Types.ObjectId;
  insurer: string;
  policyNumber: string;
  insuranceType: InsuranceType;
  startDate: Date;
  endDate: Date;
  premiumAmount?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const insuranceSchema = new Schema<IInsurance>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    insurer: { type: String, required: true },
    policyNumber: { type: String, required: true },
    insuranceType: { type: String, enum: Object.values(InsuranceType), required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    premiumAmount: { type: Number, min: 0 },
    notes: { type: String },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

const Insurance = model<IInsurance>('Insurance', insuranceSchema);

export default Insurance;

