import mongoose, { Document, Schema, Types } from 'mongoose';

export enum ReportType {
  DAMAGE = 'DAMAGE',
  TECHNICAL = 'TECHNICAL',
  ACCIDENT = 'ACCIDENT',
  SERVICE = 'SERVICE',
}

export enum ReportStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
}

export interface IPhoto {
  id: string;
  key: string;
  url: string;
  thumbKey?: string;
  thumbUrl?: string;
  order: number;
}

export interface IReport extends Document {
  tenantId: Types.ObjectId;
  vehicleId: Types.ObjectId;
  createdBy: Types.ObjectId;
  type: ReportType;
  description: string;
  status: ReportStatus;
  photos?: IPhoto[];
}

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

const reportSchema = new Schema<IReport>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: Object.values(ReportType),
      required: true,
    },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(ReportStatus),
      default: ReportStatus.OPEN,
    },
    photos: { type: [PhotoSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: { transform: (_doc, ret) => ({ ...ret, id: ret._id }) },
  }
);

export const Report = mongoose.model<IReport>('Report', reportSchema);


