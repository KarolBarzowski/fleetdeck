import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILocation extends Document {
  tenantId: string | Types.ObjectId;
  name: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

const locationSchema = new Schema<ILocation>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    name: { type: String, required: true },
    address: { type: String },
    city: { type: String },
    postalCode: { type: String },
    country: { type: String, default: 'PL' },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const Location = mongoose.model<ILocation>('Location', locationSchema);
