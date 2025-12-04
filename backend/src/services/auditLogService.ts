import { Types } from 'mongoose';
import { AuditLog, IAuditLog, AuditAction, AuditResourceType } from '../models/AuditLog';
import { IUser } from '../models/User';

export interface CreateAuditLogParams {
  userId: string | Types.ObjectId;
  tenantId: string | Types.ObjectId;
  action: AuditAction;
  resourceType: AuditResourceType;
  resourceId?: string | Types.ObjectId;
  description: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(params: CreateAuditLogParams): Promise<IAuditLog> {
  const {
    userId,
    tenantId,
    action,
    resourceType,
    resourceId,
    description,
    metadata,
    ipAddress,
    userAgent,
  } = params;

  const auditLog = new AuditLog({
    userId: new Types.ObjectId(userId),
    tenantId: new Types.ObjectId(tenantId),
    action,
    resourceType,
    resourceId: resourceId ? (typeof resourceId === 'string' ? resourceId : resourceId) : undefined,
    description,
    metadata: metadata || {},
    ipAddress,
    userAgent,
  });

  return await auditLog.save();
}

export interface GetAuditLogsParams {
  tenantId: string | Types.ObjectId;
  userId?: string | Types.ObjectId;
  action?: AuditAction;
  resourceType?: AuditResourceType;
  resourceId?: string | Types.ObjectId;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface AuditLogsResult {
  logs: IAuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getAuditLogs(params: GetAuditLogsParams): Promise<AuditLogsResult> {
  const {
    tenantId,
    userId,
    action,
    resourceType,
    resourceId,
    startDate,
    endDate,
    page = 1,
    limit = 50,
  } = params;

  const query: any = {
    tenantId: new Types.ObjectId(tenantId),
  };

  if (userId) {
    query.userId = new Types.ObjectId(userId);
  }

  if (action) {
    query.action = action;
  }

  if (resourceType) {
    query.resourceType = resourceType;
  }

  if (resourceId) {
    query.resourceId = typeof resourceId === 'string' ? resourceId : resourceId;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = startDate;
    }
    if (endDate) {
      query.createdAt.$lte = endDate;
    }
  }

  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(query),
  ]);

  return {
    logs: logs as IAuditLog[],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getAuditLogById(logId: string, tenantId: string | Types.ObjectId): Promise<IAuditLog | null> {
  return await AuditLog.findOne({
    _id: new Types.ObjectId(logId),
    tenantId: new Types.ObjectId(tenantId),
  })
    .populate('userId', 'firstName lastName email')
    .lean();
}

