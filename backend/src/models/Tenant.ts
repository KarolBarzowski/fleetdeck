import mongoose, { Document, Schema } from 'mongoose';

export interface ITenant extends Document {
  name: string;
  ownerId: string;
}

const tenantSchema = new Schema<ITenant>(
  {
    name: { type: String, required: true },
    ownerId: mongoose.Schema.Types.ObjectId,
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const Tenant = mongoose.model<ITenant>('Tenant', tenantSchema);
