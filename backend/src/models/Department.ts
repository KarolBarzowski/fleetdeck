import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDepartment extends Document {
  tenantId: string | Types.ObjectId;
  name: string;
}

const departmentSchema = new Schema<IDepartment>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: { type: String, required: true },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const Department = mongoose.model<IDepartment>('Department', departmentSchema);
