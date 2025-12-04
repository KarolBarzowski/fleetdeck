import { Schema, model, Types, Document } from 'mongoose';
import { Roles } from '../types/authTypes';

export interface IEmployee extends Document {
  userId: Types.ObjectId;
  tenantId: Types.ObjectId | string;
  firstName: string;
  lastName: string;
  emails: Array<{ name?: string; value: string }>;
  phoneNumbers: Array<{ name?: string; value: string }>;
  roles: Roles[];
}

const EmailSchema = new Schema({
  name: { type: String, trim: true },
  value: { type: String, required: true, trim: true },
});

const PhoneNumberSchema = new Schema({
  name: { type: String, trim: true },
  value: { type: String, required: true, trim: true },
});

const EmployeeSchema = new Schema<IEmployee>(
  {
    userId: Types.ObjectId,
    tenantId: Types.ObjectId,
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    emails: {
      type: [EmailSchema],
      default: [],
    },
    phoneNumbers: {
      type: [PhoneNumberSchema],
      default: [],
    },
    roles: {
      type: [String],
      enum: Object.values(Roles),
      default: [Roles.USER],
    },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const Employee = model<IEmployee>('Employee', EmployeeSchema);
