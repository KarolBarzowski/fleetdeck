import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { IInsurance, InsuranceType } from 'insurances-types';
import { insurancesUrl } from '@utils/http/http.utils';

export enum TagTypes {
  INSURANCE = 'INSURANCE',
}

export const insurancesServiceApi = createApi({
  reducerPath: 'insurancesServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: insurancesUrl,
  }),
  tagTypes: [TagTypes.INSURANCE],
  endpoints: (builder) => ({
    getInsurances: builder.query<IInsurance[], { page?: string; limit?: string; vehicleId?: string; insuranceType?: string }>({
      query: (params) => ({
        url: '/',
        method: 'GET',
        params,
      }),
      transformResponse: (response: { data: IInsurance[] }) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: TagTypes.INSURANCE, id } as const)),
              { type: TagTypes.INSURANCE, id: 'LIST' } as const,
            ]
          : [{ type: TagTypes.INSURANCE, id: 'LIST' } as const],
    }),

    getInsuranceById: builder.query<IInsurance, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.INSURANCE, id }],
    }),

    createInsurance: builder.mutation<IInsurance, Partial<IInsurance>>({
      query: (body) => ({
        url: '/',
        method: 'POST',
        data: body,
      }),
      invalidatesTags: [{ type: TagTypes.INSURANCE, id: 'LIST' }],
    }),

    updateInsurance: builder.mutation<IInsurance, { id: string } & Partial<IInsurance>>({
      query: ({ id, ...body }) => ({
        url: `/${id}`,
        method: 'PUT',
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.INSURANCE, id },
        { type: TagTypes.INSURANCE, id: 'LIST' },
      ],
    }),

    deleteInsurance: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: TagTypes.INSURANCE, id },
        { type: TagTypes.INSURANCE, id: 'LIST' },
      ],
    }),

    getExpiringInsurances: builder.query<IInsurance[], { days?: string }>({
      query: (params) => ({
        url: '/expiring',
        method: 'GET',
        params,
      }),
      transformResponse: (response: IInsurance[]) => response || [],
      providesTags: [TagTypes.INSURANCE],
    }),
  }),
});

export const {
  useGetInsurancesQuery,
  useGetInsuranceByIdQuery,
  useCreateInsuranceMutation,
  useUpdateInsuranceMutation,
  useDeleteInsuranceMutation,
  useGetExpiringInsurancesQuery,
} = insurancesServiceApi;

export default insurancesServiceApi;

