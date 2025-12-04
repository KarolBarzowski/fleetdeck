import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { reportsUrl } from '@utils/http/http.utils';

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

export interface ReportPhoto {
  id: string;
  key: string;
  url: string;
  thumbKey?: string;
  thumbUrl?: string;
  order: number;
}

export interface ReportDTO {
  id: string;
  tenantId: string;
  vehicleId: any;
  createdBy: any | { id: string; firstName: string; lastName: string };
  type: ReportType;
  description: string;
  status: ReportStatus;
  photos?: ReportPhoto[];
  createdAt: string;
}

export const reportsServiceApi = createApi({
  reducerPath: 'reportsServiceApi',
  baseQuery: axiosBaseQuery({ baseUrl: reportsUrl }),
  tagTypes: ['REPORTS'],
  endpoints: (builder) => ({
    createReport: builder.mutation<ReportDTO, FormData | { vehicleId: string; type: ReportType; description: string }>(
      {
        query: (data) => {
          const isFormData = data instanceof FormData;
          return { 
            url: '/', 
            method: 'POST', 
            data,
            ...(isFormData && {
              headers: {
                'Content-Type': 'multipart/form-data',
              },
            }),
          };
        },
        invalidatesTags: [{ type: 'REPORTS', id: 'LIST' }],
      }
    ),
    listReports: builder.query<ReportDTO[], { status?: ReportStatus; vehicleId?: string } | void>({
      query: (params) => ({ url: '/', method: 'GET', params }),
      providesTags: (result) =>
        result
          ? [...result.map((r) => ({ type: 'REPORTS' as const, id: r.id })), { type: 'REPORTS', id: 'LIST' }]
          : [{ type: 'REPORTS', id: 'LIST' }],
    }),
    updateReportStatus: builder.mutation<ReportDTO, { id: string; status: ReportStatus }>({
      query: ({ id, status }) => ({ url: `/${id}/status`, method: 'PATCH', data: { status } }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'REPORTS', id }, { type: 'REPORTS', id: 'LIST' }],
    }),
  }),
});

export const { useCreateReportMutation, useListReportsQuery, useUpdateReportStatusMutation } =
  reportsServiceApi;

export default reportsServiceApi;


