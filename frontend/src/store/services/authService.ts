import { LocalStorageKeys } from '@enums/localStorage';
import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';

import { authUrl } from '../../utils/http/http.utils';
import usersServiceApi, { TagTypes as UsersTagTypes } from './usersService';

enum TagTypes {
  USER = 'USER',
}

export const storeToken = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(LocalStorageKeys.ACCESS_TOKEN, JSON.stringify(accessToken));
  localStorage.setItem(LocalStorageKeys.REFRESH_TOKEN, JSON.stringify(refreshToken));
};

export const authServiceApi = createApi({
  reducerPath: 'authServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: authUrl,
  }),
  tagTypes: [TagTypes.USER],
  endpoints: (builder) => ({
    registerUser: builder.mutation<
      { accessToken: string; refreshToken: string },
      { firstName: string; lastName: string; email: string; password: string }
    >({
      query: (data) => ({
        url: '/register',
        method: 'POST',
        data,
      }),
      invalidatesTags: [TagTypes.USER],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          storeToken(data.accessToken, data.refreshToken);
          dispatch(usersServiceApi.util.invalidateTags([UsersTagTypes.USER_PROFILE]));
        } catch (error) {
          console.error('Error storing tokens', error);
        }
      },
    }),

    loginUser: builder.mutation<
      { accessToken: string; refreshToken: string },
      { email: string; password: string }
    >({
      query: (data) => ({
        url: '/login',
        method: 'POST',
        data,
      }),
      invalidatesTags: [TagTypes.USER],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          storeToken(data.accessToken, data.refreshToken);
          dispatch(usersServiceApi.util.invalidateTags([UsersTagTypes.USER_PROFILE]));
        } catch (error) {
          console.error('Error storing tokens', error);
        }
      },
    }),

    logoutUser: builder.mutation<void, void>({
      query: () => ({
        url: '/logout',
        method: 'POST',
      }),
      invalidatesTags: [TagTypes.USER],
      async onQueryStarted(_, { dispatch }) {
        localStorage.removeItem(LocalStorageKeys.ACCESS_TOKEN);
        localStorage.removeItem(LocalStorageKeys.REFRESH_TOKEN);

        dispatch(usersServiceApi.util.invalidateTags([UsersTagTypes.USER_PROFILE]));
      },
    }),

    renewToken: builder.mutation<{ token: string }, void>({
      query: () => ({
        url: '/renewToken',
        method: 'POST',
        data: {
          refreshToken: JSON.parse(localStorage.getItem(LocalStorageKeys.REFRESH_TOKEN) || '""'),
        },
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          localStorage.setItem(LocalStorageKeys.ACCESS_TOKEN, JSON.stringify(data.token));
        } catch (error) {
          console.error('Error refreshing token', error);
        }
      },
    }),

    forgotPassword: builder.mutation<void, { email: string }>({
      query: (data) => ({
        url: '/forgotPassword',
        method: 'POST',
        data,
      }),
    }),

    verifyForgotPasswordToken: builder.mutation<void, { token: string }>({
      query: (data) => ({
        url: '/forgotPassword/verify',
        method: 'POST',
        data,
      }),
    }),

    resetPassword: builder.mutation<void, { password: string; token: string }>({
      query: (data) => ({
        url: '/resetPassword',
        method: 'POST',
        data,
      }),
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useLogoutUserMutation,
  useForgotPasswordMutation,
  useVerifyForgotPasswordTokenMutation,
  useResetPasswordMutation,
} = authServiceApi;

export default authServiceApi;
