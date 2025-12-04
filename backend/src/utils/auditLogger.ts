import { Request } from 'express';
import { IUser } from '../models/User';
import { createAuditLog, CreateAuditLogParams } from '../services/auditLogService';
import { AuditAction, AuditResourceType } from '../models/AuditLog';

function getIpAddress(req: Request): string | undefined {
  return (
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    (req.headers['x-real-ip'] as string) ||
    req.socket.remoteAddress ||
    undefined
  );
}

function getUserAgent(req: Request): string | undefined {
  return req.headers['user-agent'] || undefined;
}

export async function auditLogger(
  req: Request,
  params: Omit<CreateAuditLogParams, 'userId' | 'tenantId' | 'ipAddress' | 'userAgent'>
): Promise<void> {
  try {
    const user = req.user as IUser;
    if (!user || !user.tenantId || !user.id) {
      return;
    }

    await createAuditLog({
      ...params,
      userId: user.id,
      tenantId: user.tenantId,
      ipAddress: getIpAddress(req),
      userAgent: getUserAgent(req),
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}

export const audit = {
  vehicle: {
    created: (req: Request, vehicleId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.VEHICLE_CREATED,
        resourceType: AuditResourceType.VEHICLE,
        resourceId: vehicleId,
        description: `Utworzono pojazd: ${vehicleName}`,
        metadata: { vehicleId, vehicleName },
      }),

    updated: (req: Request, vehicleId: string, vehicleName: string, changes?: Record<string, any>) =>
      auditLogger(req, {
        action: AuditAction.VEHICLE_UPDATED,
        resourceType: AuditResourceType.VEHICLE,
        resourceId: vehicleId,
        description: `Zaktualizowano pojazd: ${vehicleName}`,
        metadata: { vehicleId, vehicleName, changes },
      }),

    deleted: (req: Request, vehicleId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.VEHICLE_DELETED,
        resourceType: AuditResourceType.VEHICLE,
        resourceId: vehicleId,
        description: `Usunięto pojazd: ${vehicleName}`,
        metadata: { vehicleId, vehicleName },
      }),

    statusChanged: (req: Request, vehicleId: string, vehicleName: string, oldStatus: string, newStatus: string) =>
      auditLogger(req, {
        action: AuditAction.VEHICLE_STATUS_CHANGED,
        resourceType: AuditResourceType.VEHICLE,
        resourceId: vehicleId,
        description: `Zmieniono status pojazdu ${vehicleName} z ${oldStatus} na ${newStatus}`,
        metadata: { vehicleId, vehicleName, oldStatus, newStatus },
      }),
  },

  reservation: {
    created: (req: Request, reservationId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.RESERVATION_CREATED,
        resourceType: AuditResourceType.RESERVATION,
        resourceId: reservationId,
        description: `Utworzono rezerwację dla pojazdu: ${vehicleName}`,
        metadata: { reservationId, vehicleName },
      }),

    updated: (req: Request, reservationId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.RESERVATION_UPDATED,
        resourceType: AuditResourceType.RESERVATION,
        resourceId: reservationId,
        description: `Zaktualizowano rezerwację dla pojazdu: ${vehicleName}`,
        metadata: { reservationId, vehicleName },
      }),

    canceled: (req: Request, reservationId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.RESERVATION_CANCELED,
        resourceType: AuditResourceType.RESERVATION,
        resourceId: reservationId,
        description: `Anulowano rezerwację dla pojazdu: ${vehicleName}`,
        metadata: { reservationId, vehicleName },
      }),

    approved: (req: Request, reservationId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.RESERVATION_APPROVED,
        resourceType: AuditResourceType.RESERVATION,
        resourceId: reservationId,
        description: `Zatwierdzono rezerwację dla pojazdu: ${vehicleName}`,
        metadata: { reservationId, vehicleName },
      }),

    rejected: (req: Request, reservationId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.RESERVATION_REJECTED,
        resourceType: AuditResourceType.RESERVATION,
        resourceId: reservationId,
        description: `Odrzucono rezerwację dla pojazdu: ${vehicleName}`,
        metadata: { reservationId, vehicleName },
      }),
  },

  report: {
    created: (req: Request, reportId: string, vehicleName: string, reportType: string) =>
      auditLogger(req, {
        action: AuditAction.REPORT_CREATED,
        resourceType: AuditResourceType.REPORT,
        resourceId: reportId,
        description: `Utworzono zgłoszenie typu "${reportType}" dla pojazdu: ${vehicleName}`,
        metadata: { reportId, vehicleName, reportType },
      }),

    updated: (req: Request, reportId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.REPORT_UPDATED,
        resourceType: AuditResourceType.REPORT,
        resourceId: reportId,
        description: `Zaktualizowano zgłoszenie dla pojazdu: ${vehicleName}`,
        metadata: { reportId, vehicleName },
      }),

    statusChanged: (req: Request, reportId: string, vehicleName: string, oldStatus: string, newStatus: string) =>
      auditLogger(req, {
        action: AuditAction.REPORT_STATUS_CHANGED,
        resourceType: AuditResourceType.REPORT,
        resourceId: reportId,
        description: `Zmieniono status zgłoszenia dla pojazdu ${vehicleName} z ${oldStatus} na ${newStatus}`,
        metadata: { reportId, vehicleName, oldStatus, newStatus },
      }),
  },

  employee: {
    created: (req: Request, employeeId: string, employeeName: string) =>
      auditLogger(req, {
        action: AuditAction.EMPLOYEE_CREATED,
        resourceType: AuditResourceType.EMPLOYEE,
        resourceId: employeeId,
        description: `Utworzono pracownika: ${employeeName}`,
        metadata: { employeeId, employeeName },
      }),

    updated: (req: Request, employeeId: string, employeeName: string) =>
      auditLogger(req, {
        action: AuditAction.EMPLOYEE_UPDATED,
        resourceType: AuditResourceType.EMPLOYEE,
        resourceId: employeeId,
        description: `Zaktualizowano pracownika: ${employeeName}`,
        metadata: { employeeId, employeeName },
      }),

    deleted: (req: Request, employeeId: string, employeeName: string) =>
      auditLogger(req, {
        action: AuditAction.EMPLOYEE_DELETED,
        resourceType: AuditResourceType.EMPLOYEE,
        resourceId: employeeId,
        description: `Usunięto pracownika: ${employeeName}`,
        metadata: { employeeId, employeeName },
      }),
  },

  repair: {
    created: (req: Request, repairId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.REPAIR_CREATED,
        resourceType: AuditResourceType.REPAIR,
        resourceId: repairId,
        description: `Dodano naprawę dla pojazdu: ${vehicleName}`,
        metadata: { repairId, vehicleName },
      }),

    updated: (req: Request, repairId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.REPAIR_UPDATED,
        resourceType: AuditResourceType.REPAIR,
        resourceId: repairId,
        description: `Zaktualizowano naprawę dla pojazdu: ${vehicleName}`,
        metadata: { repairId, vehicleName },
      }),

    statusChanged: (req: Request, repairId: string, vehicleName: string, oldStatus: string, newStatus: string) =>
      auditLogger(req, {
        action: AuditAction.REPAIR_STATUS_CHANGED,
        resourceType: AuditResourceType.REPAIR,
        resourceId: repairId,
        description: `Zmieniono status naprawy dla pojazdu ${vehicleName} z ${oldStatus} na ${newStatus}`,
        metadata: { repairId, vehicleName, oldStatus, newStatus },
      }),
  },

  carSharing: {
    created: (req: Request, carSharingId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.CAR_SHARING_CREATED,
        resourceType: AuditResourceType.CAR_SHARING,
        resourceId: carSharingId,
        description: `Utworzono współdzielenie pojazdu: ${vehicleName}`,
        metadata: { carSharingId, vehicleName },
      }),

    canceled: (req: Request, carSharingId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.CAR_SHARING_CANCELED,
        resourceType: AuditResourceType.CAR_SHARING,
        resourceId: carSharingId,
        description: `Anulowano współdzielenie pojazdu: ${vehicleName}`,
        metadata: { carSharingId, vehicleName },
      }),

    joined: (req: Request, carSharingId: string, vehicleName: string) =>
      auditLogger(req, {
        action: AuditAction.CAR_SHARING_JOINED,
        resourceType: AuditResourceType.CAR_SHARING,
        resourceId: carSharingId,
        description: `Dołączono do współdzielenia pojazdu: ${vehicleName}`,
        metadata: { carSharingId, vehicleName },
      }),
  },

  user: {
    login: (req: Request, email: string) =>
      auditLogger(req, {
        action: AuditAction.USER_LOGIN,
        resourceType: AuditResourceType.USER,
        description: `Użytkownik zalogował się: ${email}`,
        metadata: { email },
      }),

    logout: (req: Request, email: string) =>
      auditLogger(req, {
        action: AuditAction.USER_LOGOUT,
        resourceType: AuditResourceType.USER,
        description: `Użytkownik wylogował się: ${email}`,
        metadata: { email },
      }),

    passwordChanged: (req: Request, userId: string) =>
      auditLogger(req, {
        action: AuditAction.USER_PASSWORD_CHANGED,
        resourceType: AuditResourceType.USER,
        resourceId: userId,
        description: 'Zmieniono hasło użytkownika',
        metadata: { userId },
      }),
  },
};

