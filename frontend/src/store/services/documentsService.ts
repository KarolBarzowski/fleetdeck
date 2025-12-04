import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { documentsUrl } from '@utils/http/http.utils';

export enum DocumentCategory {
  INVOICE = 'INVOICE',
  SERVICE_RECORD = 'SERVICE_RECORD',
  REPAIR_DOCUMENTATION = 'REPAIR_DOCUMENTATION',
  INSURANCE_POLICY = 'INSURANCE_POLICY',
  REGISTRATION = 'REGISTRATION',
  TECHNICAL_INSPECTION = 'TECHNICAL_INSPECTION',
  LEASING_CONTRACT = 'LEASING_CONTRACT',
  PURCHASE_RECEIPT = 'PURCHASE_RECEIPT',
  OTHER = 'OTHER',
}

export enum DocumentEntityType {
  VEHICLE = 'VEHICLE',
  REPAIR = 'REPAIR',
  INSURANCE = 'INSURANCE',
  MAINTENANCE = 'MAINTENANCE',
}

export interface IDocumentFile {
  id: string;
  key: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
}

export interface IDocument {
  id: string;
  tenantId: string;
  entityType: DocumentEntityType;
  entityId: string;
  category: DocumentCategory;
  title: string;
  description?: string;
  documentDate?: string;
  expirationDate?: string;
  file: IDocumentFile;
  uploadedBy: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  tags?: string[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocumentData {
  entityType: DocumentEntityType;
  entityId: string;
  category: DocumentCategory;
  title: string;
  description?: string;
  documentDate?: string;
  expirationDate?: string;
  tags?: string[];
}

export interface ListDocumentsParams {
  entityType?: DocumentEntityType;
  entityId?: string;
  category?: DocumentCategory;
  isArchived?: boolean;
  page?: string;
  limit?: string;
}

export interface DocumentsResponse {
  data: IDocument[];
  pagination: {
    current: number;
    total: number;
    count: number;
    totalCount: number;
  };
}

export const documentsServiceApi = createApi({
  reducerPath: 'documentsServiceApi',
  baseQuery: axiosBaseQuery({ baseUrl: documentsUrl }),
  tagTypes: ['DOCUMENTS'],
  endpoints: (builder) => ({
    listDocuments: builder.query<DocumentsResponse, ListDocumentsParams | void>({
      query: (params) => ({
        url: '/',
        method: 'GET',
        params,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((doc) => ({ type: 'DOCUMENTS' as const, id: doc.id })),
              { type: 'DOCUMENTS', id: 'LIST' },
            ]
          : [{ type: 'DOCUMENTS', id: 'LIST' }],
    }),
    getDocumentById: builder.query<IDocument, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'DOCUMENTS', id }],
    }),
    createDocument: builder.mutation<IDocument, { data: CreateDocumentData; file: File }>({
      query: ({ data, file }) => {
        const formData = new FormData();
        formData.append('document', file);
        Object.keys(data).forEach((key) => {
          const value = data[key as keyof CreateDocumentData];
          if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
              value.forEach((item) => formData.append(`${key}[]`, item));
            } else {
              formData.append(key, String(value));
            }
          }
        });

        return {
          url: '/',
          method: 'POST',
          data: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
      },
      invalidatesTags: [{ type: 'DOCUMENTS', id: 'LIST' }],
    }),
    updateDocument: builder.mutation<IDocument, { id: string } & Partial<CreateDocumentData>>({
      query: ({ id, ...body }) => ({
        url: `/${id}`,
        method: 'PATCH',
        data: body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'DOCUMENTS', id },
        { type: 'DOCUMENTS', id: 'LIST' },
      ],
    }),
    deleteDocument: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'DOCUMENTS', id },
        { type: 'DOCUMENTS', id: 'LIST' },
      ],
    }),
    archiveDocument: builder.mutation<IDocument, { id: string; isArchived: boolean }>({
      query: ({ id, isArchived }) => ({
        url: `/${id}/archive`,
        method: 'PATCH',
        data: { isArchived },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'DOCUMENTS', id },
        { type: 'DOCUMENTS', id: 'LIST' },
      ],
    }),
    getExpiringDocuments: builder.query<IDocument[], { days?: number } | void>({
      query: (params) => ({
        url: '/expiring',
        method: 'GET',
        params,
      }),
      providesTags: [{ type: 'DOCUMENTS', id: 'EXPIRING' }],
    }),
  }),
});

export const {
  useListDocumentsQuery,
  useGetDocumentByIdQuery,
  useCreateDocumentMutation,
  useUpdateDocumentMutation,
  useDeleteDocumentMutation,
  useArchiveDocumentMutation,
  useGetExpiringDocumentsQuery,
} = documentsServiceApi;

export default documentsServiceApi;

