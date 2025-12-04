import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { baseUrl } from '@utils/http/http.utils';

export enum TagTypes {
  AUDIT_LOG = 'AUDIT_LOG',
}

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

export interface IAuditLog {
  id: string;
  tenantId: string;
  userId: string | { id: string; firstName: string; lastName: string; email: string };
  action: AuditAction;
  resourceType: AuditResourceType;
  resourceId?: string;
  description: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetAuditLogsParams {
  userId?: string;
  action?: AuditAction;
  resourceType?: AuditResourceType;
  resourceId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogsResponse {
  logs: IAuditLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const auditLogUrl = `${baseUrl}/audit-logs`;

export const auditLogServiceApi = createApi({
  reducerPath: 'auditLogServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: auditLogUrl,
  }),
  tagTypes: [TagTypes.AUDIT_LOG],
  endpoints: (builder) => ({
    getAuditLogs: builder.query<AuditLogsResponse, GetAuditLogsParams | void>({
      query: (params) => {
        const { page, limit, ...rest } = (params ?? {}) as GetAuditLogsParams;
        return {
          url: '/',
          method: 'GET',
          params: {
            ...rest,
            page: page?.toString(),
            limit: limit?.toString(),
          },
        };
      },
      providesTags: [TagTypes.AUDIT_LOG],
    }),

    getAuditLogById: builder.query<IAuditLog, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.AUDIT_LOG, id }],
    }),
  }),
});

export const { useGetAuditLogsQuery, useGetAuditLogByIdQuery } = auditLogServiceApi;
