import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@utils/http/authorization.middleware';
import { vehiclesUrl } from '@utils/http/http.utils';
import { IVehiclePopulated } from 'vehicles-types';
import { VehicleWithAvailability } from 'reservations-types';
import { VehicleFormValues } from '@pages/NewVehiclePage/NewVehiclePage.utils';
import { VehicleStatus } from '@enums/vehicles';

export enum TagTypes {
  VEHICLE = 'VEHICLE',
  VEHICLE_AVAILABILITY = 'VEHICLE_AVAILABILITY',
}

function toVehicleFormData(data: VehicleFormValues): FormData {
  const fd = new FormData();
  const { newPhotos, ...rest } = data;

  fd.append('data', JSON.stringify(rest));

  (newPhotos ?? []).forEach((f: File) => fd.append('photos', f));
  return fd;
}

export const vehiclesServiceApi = createApi({
  reducerPath: 'vehiclesServiceApi',
  baseQuery: axiosBaseQuery({
    baseUrl: vehiclesUrl,
  }),
  tagTypes: [TagTypes.VEHICLE, TagTypes.VEHICLE_AVAILABILITY],
  endpoints: (builder) => ({
    getAvailableVehicles: builder.query<VehicleWithAvailability[], void>({
      query: () => ({
        url: '/available',
        method: 'GET',
      }),
      providesTags: [TagTypes.VEHICLE_AVAILABILITY],
    }),

    getAvailableVehiclesByRange: builder.query<
      VehicleWithAvailability[],
      { startDate: string; endDate: string; departmentId?: string; locationId?: string; name?: string }
    >({
      query: ({ startDate, endDate, departmentId, locationId, name }) => ({
        url: '/available',
        method: 'GET',
        params: { startDate, endDate, departmentId, locationId, name },
      }),
      providesTags: [TagTypes.VEHICLE_AVAILABILITY],
    }),

    getVehicles: builder.query<IVehiclePopulated[], void>({
      query: () => ({
        url: '/',
        method: 'GET',
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: TagTypes.VEHICLE, id } as const)),
              { type: TagTypes.VEHICLE, id: 'LIST' } as const,
            ]
          : [{ type: TagTypes.VEHICLE, id: 'LIST' } as const],
    }),

    getVehicleById: builder.query<IVehiclePopulated, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: TagTypes.VEHICLE, id }],
    }),

    getDashboard: builder.query<
      {
        upcomingMaintenance: Array<{
          vehicleId: string;
          vehicleName: string;
          licensePlate: string;
          maintenanceName: string;
          maintenanceType: string;
          nextMaintenanceDate: string;
        }>;
        expiringInsurance: Array<{
          vehicleId: string;
          vehicleName: string;
          licensePlate: string;
          insurer?: string;
          policyNumber?: string;
          endDate: string;
        }>;
      },
      void
    >({
      query: () => ({
        url: '/dashboard',
        method: 'GET',
      }),
      providesTags: [TagTypes.VEHICLE],
    }),

    getDashboardKPIs: builder.query<
      {
        fleetUtilization: {
          utilizationRate: number;
          vehicleUsageRate: number;
          utilizedDays: number;
          totalVehicleDays: number;
          vehiclesUsed: number;
          totalReservationsThisMonth: number;
          avgReservationsPerVehicle: string;
        };
        costs: {
          monthly: {
            service: number;
            insurance: number;
            total: number;
          };
          yearly: {
            service: number;
            insurance: number;
            total: number;
          };
          costPerVehicleMonthly: number;
        };
        availability: {
          totalVehicles: number;
          activeVehicles: number;
          maintenanceVehicles: number;
          inactiveVehicles: number;
          availabilityRate: number;
        };
      },
      void
    >({
      query: () => ({
        url: '/dashboard/kpis',
        method: 'GET',
      }),
      providesTags: [TagTypes.VEHICLE],
    }),

    createVehicle: builder.mutation<IVehiclePopulated, VehicleFormValues>({
      query: (body) => ({
        url: '/',
        method: 'POST',
        data: toVehicleFormData(body),
      }),
      invalidatesTags: [{ type: TagTypes.VEHICLE, id: 'LIST' }, TagTypes.VEHICLE_AVAILABILITY],
    }),

    editVehicle: builder.mutation<IVehiclePopulated, { id: string } & VehicleFormValues>({
      query: ({ id, ...body }) => ({
        url: `/${id}`,
        method: 'PUT',
        data: toVehicleFormData(body),
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.VEHICLE, id },
        { type: TagTypes.VEHICLE, id: 'LIST' },
        TagTypes.VEHICLE_AVAILABILITY,
      ],
    }),

    deleteVehicleById: builder.mutation<void, string>({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: TagTypes.VEHICLE, id },
        { type: TagTypes.VEHICLE, id: 'LIST' },
        TagTypes.VEHICLE_AVAILABILITY,
      ],
    }),

    updateVehicleStatus: builder.mutation<void, { id: string; status: VehicleStatus }>({
      query: ({ id, status }) => {
        const fd = new FormData();
        fd.append('data', JSON.stringify({ status }));
        return {
          url: `/${id}`,
          method: 'PUT',
          data: fd,
        };
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: TagTypes.VEHICLE, id },
        { type: TagTypes.VEHICLE, id: 'LIST' },
        TagTypes.VEHICLE_AVAILABILITY,
      ],
    }),
  }),
});

export const {
  useGetAvailableVehiclesQuery,
  useGetAvailableVehiclesByRangeQuery,
  useGetVehiclesQuery,
  useGetVehicleByIdQuery,
  useGetDashboardQuery,
  useGetDashboardKPIsQuery,
  useCreateVehicleMutation,
  useEditVehicleMutation,
  useDeleteVehicleByIdMutation,
  useUpdateVehicleStatusMutation,
} = vehiclesServiceApi;

export default vehiclesServiceApi;
