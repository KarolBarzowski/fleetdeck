import mongoose, { Document, Schema, Types } from 'mongoose';

export enum AuditAction {
  VEHICLE_CREATED = 'VEHICLE_CREATED',
  VEHICLE_UPDATED = 'VEHICLE_UPDATED',
  VEHICLE_DELETED = 'VEHICLE_DELETED',
  VEHICLE_STATUS_CHANGED = 'VEHICLE_STATUS_CHANGED',
  
  RESERVATION_CREATED = 'RESERVATION_CREATED',
  RESERVATION_UPDATED = 'RESERVATION_UPDATED',
  RESERVATION_CANCELED = 'RESERVATION_CANCELED',
  RESERVATION_APPROVED = 'RESERVATION_APPROVED',
  RESERVATION_REJECTED = 'RESERVATION_REJECTED',
  
  REPORT_CREATED = 'REPORT_CREATED',
  REPORT_UPDATED = 'REPORT_UPDATED',
  REPORT_STATUS_CHANGED = 'REPORT_STATUS_CHANGED',
  
  EMPLOYEE_CREATED = 'EMPLOYEE_CREATED',
  EMPLOYEE_UPDATED = 'EMPLOYEE_UPDATED',
  EMPLOYEE_DELETED = 'EMPLOYEE_DELETED',
  
  REPAIR_CREATED = 'REPAIR_CREATED',
  REPAIR_UPDATED = 'REPAIR_UPDATED',
  REPAIR_STATUS_CHANGED = 'REPAIR_STATUS_CHANGED',
  
  INSURANCE_CREATED = 'INSURANCE_CREATED',
  INSURANCE_UPDATED = 'INSURANCE_UPDATED',
  INSURANCE_DELETED = 'INSURANCE_DELETED',
  
  CAR_SHARING_CREATED = 'CAR_SHARING_CREATED',
  CAR_SHARING_CANCELED = 'CAR_SHARING_CANCELED',
  CAR_SHARING_JOINED = 'CAR_SHARING_JOINED',
  
  USER_LOGIN = 'USER_LOGIN',
  USER_LOGOUT = 'USER_LOGOUT',
  USER_PASSWORD_CHANGED = 'USER_PASSWORD_CHANGED',
  
  SETTINGS_UPDATED = 'SETTINGS_UPDATED',
}

export enum AuditResourceType {
  VEHICLE = 'VEHICLE',
  RESERVATION = 'RESERVATION',
  REPORT = 'REPORT',
  EMPLOYEE = 'EMPLOYEE',
  REPAIR = 'REPAIR',
  INSURANCE = 'INSURANCE',
  CAR_SHARING = 'CAR_SHARING',
  USER = 'USER',
  SETTINGS = 'SETTINGS',
}

export interface IAuditLog extends Document {
  tenantId: Types.ObjectId;
  userId: Types.ObjectId;
  action: AuditAction;
  resourceType: AuditResourceType;
  resourceId?: Types.ObjectId | string;
  description: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: {
      type: String,
      enum: Object.values(AuditAction),
      required: true,
      index: true,
    },
    resourceType: {
      type: String,
      enum: Object.values(AuditResourceType),
      required: true,
      index: true,
    },
    resourceId: { type: Schema.Types.Mixed, index: true },
    description: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
    ipAddress: { type: String },
    userAgent: { type: String },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

auditLogSchema.index({ tenantId: 1, createdAt: -1 });
auditLogSchema.index({ tenantId: 1, action: 1, createdAt: -1 });
auditLogSchema.index({ tenantId: 1, resourceType: 1, resourceId: 1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);

