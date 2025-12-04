import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { departmentsUrl } from '@utils/http/http.utils';
import { IDepartment } from 'departments-types';

export enum TagTypes {
  DEPARTMENT = 'DEPARTMENT',
}

export const departmentsServiceApi = createApi({
  reducerPath: 'departmentsServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: departmentsUrl,
  }),
  tagTypes: [TagTypes.DEPARTMENT],
  endpoints: (builder) => ({
    getDepartments: builder.query<IDepartment[], void>({
      query: () => ({
        url: '/',
        method: 'GET',
      }),
      providesTags: [TagTypes.DEPARTMENT],
    }),
    getDepartmentById: builder.query<IDepartment, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.DEPARTMENT, id }],
    }),
    createDepartment: builder.mutation<IDepartment, Partial<IDepartment>>({
      query: (department) => ({
        url: '/',
        method: 'POST',
        data: department,
      }),
      invalidatesTags: [TagTypes.DEPARTMENT],
    }),
    editDepartment: builder.mutation<IDepartment, IDepartment>({
      query: (department) => ({
        url: `/${department.id}`,
        method: 'PUT',
        data: department,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.DEPARTMENT, id },
        { type: TagTypes.DEPARTMENT, id: 'LIST' },
      ],
    }),
    deleteDepartmentById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: TagTypes.DEPARTMENT, id },
        { type: TagTypes.DEPARTMENT, id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetDepartmentByIdQuery,
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useEditDepartmentMutation,
  useDeleteDepartmentByIdMutation,
} = departmentsServiceApi;

export default departmentsServiceApi;
