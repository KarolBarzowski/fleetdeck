import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { reservationsUrl } from '@utils/http/http.utils';
import { IReservation } from 'reservations-types';
import vehiclesServiceApi, { TagTypes as VehicleTagTypes } from './vehiclesService';

export enum TagTypes {
  RESERVATION = 'RESERVATION',
}

export const reservationsServiceApi = createApi({
  reducerPath: 'reservationsServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: reservationsUrl,
  }),
  tagTypes: [TagTypes.RESERVATION],
  endpoints: (builder) => ({
    createReservation: builder.mutation<IReservation, Partial<IReservation>>({
      query: (reservationData) => ({
        url: '/',
        method: 'POST',
        data: reservationData,
      }),
      invalidatesTags: [{ type: TagTypes.RESERVATION, id: 'LIST' }],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(vehiclesServiceApi.util.invalidateTags([VehicleTagTypes.VEHICLE_AVAILABILITY]));
        } catch {}
      },
    }),

    getMyReservations: builder.query<IReservation[], void>({
      query: () => ({
        url: '/my',
        method: 'GET',
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: TagTypes.RESERVATION, id })),
              { type: TagTypes.RESERVATION, id: 'LIST' },
            ]
          : [{ type: TagTypes.RESERVATION, id: 'LIST' }],
    }),

    getReservationsByVehicleId: builder.query<IReservation[], string>({
      query: (vehicleId) => ({
        url: `/vehicle/${vehicleId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, vehicleId) => [
        { type: TagTypes.RESERVATION, id: `VEHICLE_${vehicleId}` },
      ],
    }),

    getReservationsByUserId: builder.query<IReservation[], string>({
      query: (userId) => ({
        url: `/user/${userId}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, userId) => [
        { type: TagTypes.RESERVATION, id: `USER_${userId}` },
        { type: TagTypes.RESERVATION, id: 'LIST' },
      ],
    }),

    cancelReservation: builder.mutation<void, string>({
      query: (reservationId) => ({
        url: `/${reservationId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: TagTypes.RESERVATION, id: 'LIST' }],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(vehiclesServiceApi.util.invalidateTags([VehicleTagTypes.VEHICLE_AVAILABILITY]));
        } catch {}
      },
    }),

    confirmReservation: builder.mutation<void, string>({
      query: (reservationId) => ({
        url: `/${reservationId}/confirm`,
        method: 'PATCH',
      }),
      invalidatesTags: [{ type: TagTypes.RESERVATION, id: 'LIST' }],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(vehiclesServiceApi.util.invalidateTags([VehicleTagTypes.VEHICLE_AVAILABILITY]));
        } catch {}
      },
    }),

    updateReservation: builder.mutation<IReservation, { id: string; data: Partial<IReservation> }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: TagTypes.RESERVATION, id }, { type: TagTypes.RESERVATION, id: 'LIST' }],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(vehiclesServiceApi.util.invalidateTags([VehicleTagTypes.VEHICLE_AVAILABILITY]));
        } catch {}
      },
    }),
  }),
});

export const {
  useCreateReservationMutation,
  useGetMyReservationsQuery,
  useGetReservationsByVehicleIdQuery,
  useGetReservationsByUserIdQuery,
  useCancelReservationMutation,
  useConfirmReservationMutation,
  useUpdateReservationMutation,
} = reservationsServiceApi;

export default reservationsServiceApi;
