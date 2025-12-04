import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { carSharingUrl } from '@utils/http/http.utils';

export enum TagTypes {
  CAR_SHARING = 'CAR_SHARING',
}

export interface ICarSharing {
  id: string;
  tenantId: string;
  reservationId: string | {
    id: string;
    vehicleId?: {
      make: string;
      vehicleModel: string;
      licensePlate: string;
      photos?: Array<{ url: string }>;
    };
  };
  driverId: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  departureLocation: string;
  departureDate: string;
  departureTime: string;
  returnLocation: string;
  returnDate: string;
  returnTime: string;
  availableSeats: number;
  passengers: Array<{
    userId: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    joinedAt: string;
  }>;
  status: 'ACTIVE' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
}

export const carSharingServiceApi = createApi({
  reducerPath: 'carSharingServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: carSharingUrl,
  }),
  tagTypes: [TagTypes.CAR_SHARING],
  endpoints: (builder) => ({
    createCarSharing: builder.mutation<ICarSharing, Partial<ICarSharing>>({
      query: (data) => ({
        url: '/',
        method: 'POST',
        data,
      }),
      invalidatesTags: [{ type: TagTypes.CAR_SHARING, id: 'LIST' }],
    }),

    getCarSharings: builder.query<ICarSharing[], void>({
      query: () => ({
        url: '/',
        method: 'GET',
      }),
      transformResponse: (response: ICarSharing[]) => {
        return Array.isArray(response) ? response : [];
      },
      providesTags: (result) =>
        result && Array.isArray(result)
          ? [
              ...result.map(({ id }) => ({ type: TagTypes.CAR_SHARING, id })),
              { type: TagTypes.CAR_SHARING, id: 'LIST' },
            ]
          : [{ type: TagTypes.CAR_SHARING, id: 'LIST' }],
    }),

    getCarSharingById: builder.query<ICarSharing, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (result, error, id) => [{ type: TagTypes.CAR_SHARING, id }],
    }),

    joinCarSharing: builder.mutation<ICarSharing, string>({
      query: (id) => ({
        url: `/${id}/join`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: TagTypes.CAR_SHARING, id },
        { type: TagTypes.CAR_SHARING, id: 'LIST' },
      ],
    }),

    leaveCarSharing: builder.mutation<ICarSharing, string>({
      query: (id) => ({
        url: `/${id}/leave`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: TagTypes.CAR_SHARING, id },
        { type: TagTypes.CAR_SHARING, id: 'LIST' },
      ],
    }),

    cancelCarSharing: builder.mutation<ICarSharing, string>({
      query: (id) => ({
        url: `/${id}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [
        { type: TagTypes.CAR_SHARING, id },
        { type: TagTypes.CAR_SHARING, id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useCreateCarSharingMutation,
  useGetCarSharingsQuery,
  useGetCarSharingByIdQuery,
  useJoinCarSharingMutation,
  useLeaveCarSharingMutation,
  useCancelCarSharingMutation,
} = carSharingServiceApi;

