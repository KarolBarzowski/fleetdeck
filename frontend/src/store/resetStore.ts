import { ActionCreatorWithoutPayload, Dispatch } from '@reduxjs/toolkit';

import authServiceApi from './services/authService';
import usersServiceApi from './services/usersService';
import tenantsServiceApi from './services/tenantsService';
import employeesServiceApi from './services/employeesService';
import locationsServiceApi from './services/locationsService';
import reservationsServiceApi from './services/reservationsService';

export enum ServiceName {
  AUTH = 'AUTH',
  TENANTS = 'TENANTS',
  USERS = 'USERS',
  EMPLOYEES = 'EMPLOYEES',
  LOCATIONS = 'LOCATIONS',
  DEPARTMENTS = 'DEPARTMENTS',
  VEHICLES = 'VEHICLES',
  RESERVATIONS = 'RESERVATIONS',
}

const apiResetFunctions: Record<
  ServiceName,
  ActionCreatorWithoutPayload<`${string}/resetApiState`>
> = {
  [ServiceName.AUTH]: authServiceApi.util.resetApiState,
  [ServiceName.TENANTS]: tenantsServiceApi.util.resetApiState,
  [ServiceName.USERS]: usersServiceApi.util.resetApiState,
  [ServiceName.EMPLOYEES]: employeesServiceApi.util.resetApiState,
  [ServiceName.LOCATIONS]: locationsServiceApi.util.resetApiState,
  [ServiceName.DEPARTMENTS]: employeesServiceApi.util.resetApiState,
  [ServiceName.VEHICLES]: employeesServiceApi.util.resetApiState,
  [ServiceName.RESERVATIONS]: reservationsServiceApi.util.resetApiState,
};

export const resetApiState = async (
  dispatch: Dispatch,
  excludeServices: ServiceName[] = []
): Promise<void> => {
  const servicesToReset = Object.values(ServiceName).filter(
    (service) => !excludeServices.includes(service)
  );
  const resetPromises = servicesToReset.map((service) => dispatch(apiResetFunctions[service]()));

  await Promise.all(resetPromises);
};
