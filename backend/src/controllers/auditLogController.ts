import { Request, Response } from 'express';
import { IUser } from '../models/User';
import { getAuditLogs, getAuditLogById, GetAuditLogsParams } from '../services/auditLogService';
import { AuditAction, AuditResourceType } from '../models/AuditLog';

export async function listAuditLogs(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      userId,
      action,
      resourceType,
      resourceId,
      startDate,
      endDate,
      page = '1',
      limit = '50',
    } = req.query;

    const params: GetAuditLogsParams = {
      tenantId: user.tenantId,
      page: parseInt(page as string, 10),
      limit: parseInt(limit as string, 10),
    };

    if (userId) {
      params.userId = userId as string;
    }

    if (action && Object.values(AuditAction).includes(action as AuditAction)) {
      params.action = action as AuditAction;
    }

    if (resourceType && Object.values(AuditResourceType).includes(resourceType as AuditResourceType)) {
      params.resourceType = resourceType as AuditResourceType;
    }

    if (resourceId) {
      params.resourceId = resourceId as string;
    }

    if (startDate) {
      params.startDate = new Date(startDate as string);
    }

    if (endDate) {
      params.endDate = new Date(endDate as string);
    }

    const result = await getAuditLogs(params);

    return res.json(result);
  } catch (error: any) {
    console.error('Error listing audit logs:', error);
    return res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}

export async function getAuditLog(req: Request, res: Response) {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    const log = await getAuditLogById(id, user.tenantId);

    if (!log) {
      return res.status(404).json({ error: 'Audit log not found' });
    }

    return res.json(log);
  } catch (error: any) {
    console.error('Error getting audit log:', error);
    return res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}

