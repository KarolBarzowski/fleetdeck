import mongoose, { Document, Schema, Types } from 'mongoose';

export enum InvitationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
  CANCELED = 'CANCELED',
}

export interface IInvitation extends Document {
  tenantId: string | Types.ObjectId;
  email: string;
  invitedAt: Date;
  invitedBy: Types.ObjectId;
  status: InvitationStatus;
  token: string;
  resolvedAt?: Date;
  expiresAt?: Date;
}

const invitationSchema = new Schema<IInvitation>(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    email: { type: String, required: true },
    invitedAt: { type: Date, default: Date.now },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: Object.values(InvitationStatus),
      default: InvitationStatus.PENDING,
    },
    resolvedAt: { type: Date },
    expiresAt: { type: Date },
    token: { type: String, required: true, unique: true },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const Invitation = mongoose.model<IInvitation>('Invitation', invitationSchema);
