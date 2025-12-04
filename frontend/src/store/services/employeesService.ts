import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { employeesUrl } from '@utils/http/http.utils';
import { IEmployee } from 'employees-types';

export enum TagTypes {
  EMPLOYEES = 'EMPLOYEES',
}

export const employeesServiceApi = createApi({
  reducerPath: 'employeesServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: employeesUrl,
  }),
  tagTypes: [TagTypes.EMPLOYEES],
  endpoints: (builder) => ({
    getEmployees: builder.query<IEmployee[], void>({
      query: () => ({
        url: '/',
        method: 'GET',
      }),
      providesTags: [TagTypes.EMPLOYEES],
    }),
    getMyEmployee: builder.query<IEmployee, void>({
      query: () => ({
        url: '/me',
        method: 'GET',
      }),
    }),
    getEmployeeById: builder.query<IEmployee, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.EMPLOYEES, id }],
    }),
    deleteEmployeeById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [TagTypes.EMPLOYEES],
    }),
    updateEmployeeById: builder.mutation<IEmployee, { id: string; data: Partial<IEmployee> }>({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PATCH',
        data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        TagTypes.EMPLOYEES,
        { type: TagTypes.EMPLOYEES, id },
      ],
    }),
  }),
});

export const {
  useGetEmployeesQuery,
  useDeleteEmployeeByIdMutation,
  useGetEmployeeByIdQuery,
  useGetMyEmployeeQuery,
  useUpdateEmployeeByIdMutation,
} = employeesServiceApi;

export default employeesServiceApi;
