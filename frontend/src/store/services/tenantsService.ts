import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { tenantsUrl } from '@utils/http/http.utils';
import { IInvitation, ITenant } from 'tenants-types';
import { IUser } from 'users-types';

export enum TagTypes {
  TENANT = 'TENANT',
}

export const tenantsServiceApi = createApi({
  reducerPath: 'tenantsServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: tenantsUrl,
  }),
  tagTypes: [TagTypes.TENANT],
  endpoints: (builder) => ({
    getMyTenants: builder.query<ITenant[], void>({
      query: () => ({
        url: '/my',
        method: 'GET',
      }),
      providesTags: [TagTypes.TENANT],
    }),
    createTenant: builder.mutation<ITenant, Partial<ITenant>>({
      query: (tenant) => ({
        url: '/',
        method: 'POST',
        data: tenant,
      }),
      invalidatesTags: [TagTypes.TENANT],
    }),
    inviteUser: builder.mutation<void, { email: string }>({
      query: ({ email }) => ({
        url: `/invitations`,
        method: 'POST',
        data: { email },
      }),
      invalidatesTags: [TagTypes.TENANT],
    }),
    getInvitations: builder.query<IInvitation[], void>({
      query: () => ({
        url: '/invitations',
        method: 'GET',
      }),
      providesTags: [TagTypes.TENANT],
    }),
    verifyInvitationById: builder.mutation<IInvitation, string>({
      query: (token) => ({
        url: `/invitations/verify`,
        method: 'POST',
        data: {
          token,
        },
      }),
    }),
    getUsers: builder.query<IUser[], void>({
      query: () => ({
        url: '/users',
        method: 'GET',
      }),
      providesTags: [TagTypes.TENANT],
    }),
    updateInvitationStatusById: builder.mutation<void, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/invitations/${id}/status`,
        method: 'PATCH',
        data: { status },
      }),
      invalidatesTags: [TagTypes.TENANT],
    }),
    resendInvitationById: builder.mutation<void, { id: string }>({
      query: ({ id }) => ({
        url: `/invitations/${id}/resend`,
        method: 'POST',
      }),
      invalidatesTags: [TagTypes.TENANT],
    }),
    deleteInvitationById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/invitations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [TagTypes.TENANT],
    }),
    acceptInvitation: builder.mutation<void, string>({
      query: (token) => ({
        url: `/invitations/accept`,
        method: 'POST',
        data: { token },
      }),
      invalidatesTags: [TagTypes.TENANT],
    }),
  }),
});

export const {
  useGetMyTenantsQuery,
  useCreateTenantMutation,
  useInviteUserMutation,
  useGetInvitationsQuery,
  useGetUsersQuery,
  useResendInvitationByIdMutation,
  useUpdateInvitationStatusByIdMutation,
  useDeleteInvitationByIdMutation,
  useVerifyInvitationByIdMutation,
  useAcceptInvitationMutation,
} = tenantsServiceApi;
export default tenantsServiceApi;
