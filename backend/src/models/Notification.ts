import mongoose, { Document, Schema, Types } from 'mongoose';

export enum NotificationType {
  MAINTENANCE_DUE_SOON = 'MAINTENANCE_DUE_SOON',
  INSURANCE_EXPIRING_SOON = 'INSURANCE_EXPIRING_SOON',
  RESERVATION_ENDING = 'RESERVATION_ENDING',
  
  RESERVATION_CREATED = 'RESERVATION_CREATED',
  RESERVATION_APPROVED = 'RESERVATION_APPROVED',
  RESERVATION_REJECTED = 'RESERVATION_REJECTED',
  RESERVATION_CANCELED = 'RESERVATION_CANCELED',
  REPORT_STATUS_CHANGED = 'REPORT_STATUS_CHANGED',
}

export enum NotificationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface INotification extends Document {
  tenantId: Types.ObjectId;
  userId: Types.ObjectId;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  read: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  readAt?: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: Object.values(NotificationPriority),
      default: NotificationPriority.MEDIUM,
      index: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    readAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

notificationSchema.index({ tenantId: 1, userId: 1, read: 1, createdAt: -1 });
notificationSchema.index({ tenantId: 1, userId: 1, createdAt: -1 });
notificationSchema.index({ tenantId: 1, type: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);

