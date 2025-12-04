import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { usersUrl } from '@utils/http/http.utils';
import { IUser } from 'users-types';

export enum TagTypes {
  USER_PROFILE = 'USER_PROFILE',
}

export const usersServiceApi = createApi({
  reducerPath: 'usersServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: usersUrl,
  }),
  tagTypes: [TagTypes.USER_PROFILE],
  endpoints: (builder) => ({
    getMe: builder.query<IUser, void>({
      query: () => ({
        url: '/me',
        method: 'GET',
      }),
      providesTags: [TagTypes.USER_PROFILE],
    }),
    selectTenant: builder.mutation<string, string>({
      query: (companyId) => ({
        url: `/selectTenant/${companyId}`,
        method: 'PATCH',
      }),
      invalidatesTags: [TagTypes.USER_PROFILE],
    }),
  }),
});

export const { useSelectTenantMutation, useGetMeQuery } = usersServiceApi;
export default usersServiceApi;
