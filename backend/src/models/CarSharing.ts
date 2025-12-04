import mongoose, { Document, Schema, Types } from 'mongoose';

export enum CarSharingStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export interface IPassenger {
  userId: Types.ObjectId;
  joinedAt: Date;
}

export interface ICarSharing extends Document {
  tenantId: Types.ObjectId;
  reservationId: Types.ObjectId;
  driverId: Types.ObjectId;
  departureLocation: string;
  departureDate: string;
  departureTime: string;
  returnLocation: string;
  returnDate: string;
  returnTime: string;
  availableSeats: number;
  passengers: IPassenger[];
  status: CarSharingStatus;
}

const passengerSchema = new Schema<IPassenger>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const carSharingSchema = new Schema<ICarSharing>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    reservationId: { type: Schema.Types.ObjectId, ref: 'Reservation', required: true },
    driverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    departureLocation: { type: String, required: true },
    departureDate: { type: String, required: true },
    departureTime: { type: String, required: true },
    returnLocation: { type: String, required: true },
    returnDate: { type: String, required: true },
    returnTime: { type: String, required: true },
    availableSeats: { type: Number, required: true, min: 1 },
    passengers: { type: [passengerSchema], default: [] },
    status: {
      type: String,
      enum: Object.values(CarSharingStatus),
      default: CarSharingStatus.ACTIVE,
    },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const CarSharing = mongoose.model<ICarSharing>('CarSharing', carSharingSchema);

