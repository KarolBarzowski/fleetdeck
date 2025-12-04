import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { IRepair, RepairStatus, RepairType } from 'repairs-types';
import { repairsUrl } from '@utils/http/http.utils';

export enum TagTypes {
  REPAIR = 'REPAIR',
}

export const repairsServiceApi = createApi({
  reducerPath: 'repairsServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: repairsUrl,
  }),
  tagTypes: [TagTypes.REPAIR],
  endpoints: (builder) => ({
    getRepairs: builder.query<IRepair[], { page?: string; limit?: string; vehicleId?: string; status?: string; type?: string }>({
      query: (params) => ({
        url: '/',
        method: 'GET',
        params,
      }),
      transformResponse: (response: { data: IRepair[] }) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: TagTypes.REPAIR, id } as const)),
              { type: TagTypes.REPAIR, id: 'LIST' } as const,
            ]
          : [{ type: TagTypes.REPAIR, id: 'LIST' } as const],
    }),

    getRepairById: builder.query<IRepair, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.REPAIR, id }],
    }),

    createRepair: builder.mutation<IRepair, Partial<IRepair>>({
      query: (body) => ({
        url: '/',
        method: 'POST',
        data: body,
      }),
      invalidatesTags: [{ type: TagTypes.REPAIR, id: 'LIST' }],
    }),

    updateRepair: builder.mutation<IRepair, { id: string } & Partial<IRepair>>({
      query: ({ id, ...body }) => ({
        url: `/${id}`,
        method: 'PUT',
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.REPAIR, id },
        { type: TagTypes.REPAIR, id: 'LIST' },
      ],
    }),

    updateRepairStatus: builder.mutation<IRepair, { id: string; status: RepairStatus }>({
      query: ({ id, status }) => ({
        url: `/${id}/status`,
        method: 'PATCH',
        data: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.REPAIR, id },
        { type: TagTypes.REPAIR, id: 'LIST' },
      ],
    }),

    deleteRepair: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: TagTypes.REPAIR, id },
        { type: TagTypes.REPAIR, id: 'LIST' },
      ],
    }),

    getRepairsByVehicle: builder.query<IRepair[], string>({
      query: (vehicleId) => ({
        url: `/vehicle/${vehicleId}`,
        method: 'GET',
      }),
      transformResponse: (response: IRepair[]) => response || [],
      providesTags: [TagTypes.REPAIR],
    }),
  }),
});

export const {
  useGetRepairsQuery,
  useGetRepairByIdQuery,
  useCreateRepairMutation,
  useUpdateRepairMutation,
  useUpdateRepairStatusMutation,
  useDeleteRepairMutation,
  useGetRepairsByVehicleQuery,
} = repairsServiceApi;

export default repairsServiceApi;

