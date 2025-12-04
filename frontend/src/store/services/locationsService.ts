import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { locationsUrl } from '@utils/http/http.utils';
import { ILocation } from 'locations-types';

export enum TagTypes {
  LOCATION = 'LOCATION',
}

export const locationsServiceApi = createApi({
  reducerPath: 'locationsServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: locationsUrl,
  }),
  tagTypes: [TagTypes.LOCATION],
  endpoints: (builder) => ({
    getLocations: builder.query<ILocation[], void>({
      query: () => ({
        url: '/',
        method: 'GET',
      }),
      providesTags: [TagTypes.LOCATION],
    }),
    getLocationById: builder.query<ILocation, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.LOCATION, id }],
    }),
    createLocation: builder.mutation<ILocation, Partial<ILocation>>({
      query: (location) => ({
        url: '/',
        method: 'POST',
        data: location,
      }),
      invalidatesTags: [TagTypes.LOCATION],
    }),
    editLocation: builder.mutation<ILocation, Partial<ILocation>>({
      query: (location) => ({
        url: `/${location.id}`,
        method: 'PUT',
        data: location,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.LOCATION, id },
        { type: TagTypes.LOCATION, id: 'LIST' },
      ],
    }),
    deleteLocationById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [TagTypes.LOCATION],
    }),
  }),
});

export const {
  useGetLocationByIdQuery,
  useGetLocationsQuery,
  useCreateLocationMutation,
  useEditLocationMutation,
  useDeleteLocationByIdMutation,
} = locationsServiceApi;

export default locationsServiceApi;
