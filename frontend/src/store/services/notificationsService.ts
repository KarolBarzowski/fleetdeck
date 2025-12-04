import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { baseUrl } from '@utils/http/http.utils';

export enum TagTypes {
  NOTIFICATION = 'NOTIFICATION',
}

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

export interface INotification {
  id: string;
  tenantId: string;
  userId: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  read: boolean;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  readAt?: string;
}

const notificationsUrl = `${baseUrl}/notifications`;

export const notificationsServiceApi = createApi({
  reducerPath: 'notificationsServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: notificationsUrl,
  }),
  tagTypes: [TagTypes.NOTIFICATION],
  endpoints: (builder) => ({
    getNotifications: builder.query<
      INotification[],
      { read?: boolean; type?: NotificationType; limit?: number } | void
    >({
      query: (params = {}) => ({
        url: '/',
        method: 'GET',
        params,
      }),
      providesTags: [TagTypes.NOTIFICATION],
    }),

    getUnreadCount: builder.query<{ count: number }, void>({
      query: () => ({
        url: '/unread-count',
        method: 'GET',
      }),
      providesTags: [TagTypes.NOTIFICATION],
    }),

    markAsRead: builder.mutation<INotification, string>({
      query: (id) => ({
        url: `/${id}/read`,
        method: 'PATCH',
      }),
      invalidatesTags: [TagTypes.NOTIFICATION],
    }),

    markAllAsRead: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/read-all',
        method: 'PATCH',
      }),
      invalidatesTags: [TagTypes.NOTIFICATION],
    }),

    deleteNotification: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [TagTypes.NOTIFICATION],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationsServiceApi;

