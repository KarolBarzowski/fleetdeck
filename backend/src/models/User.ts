import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  tenantId: string | null;
  microsoftId?: string;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false, select: false },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    tenantId: { type: String, required: false },
    microsoftId: { type: String, required: false },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const User = mongoose.model<IUser>('User', userSchema);
