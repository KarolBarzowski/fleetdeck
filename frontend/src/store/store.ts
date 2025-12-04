import { configureStore } from '@reduxjs/toolkit';
import authServiceApi from './services/authService';
import usersServiceApi from './services/usersService';
import tenantsServiceApi from './services/tenantsService';
import employeesServiceApi from './services/employeesService';
import locationsServiceApi from './services/locationsService';
import departmentsServiceApi from './services/departmentsService';
import vehiclesServiceApi from './services/vehiclesService';
import reservationsServiceApi from './services/reservationsService';
import reportsServiceApi from './services/reportsService';
import insurancesServiceApi from './services/insurancesService';
import repairsServiceApi from './services/repairsService';
import { carSharingServiceApi } from './services/carSharingService';
import { auditLogServiceApi } from './services/auditLogService';
import { notificationsServiceApi } from './services/notificationsService';
import documentsServiceApi from './services/documentsService';

export const store = configureStore({
  reducer: {
    [authServiceApi.reducerPath]: authServiceApi.reducer,
    [usersServiceApi.reducerPath]: usersServiceApi.reducer,
    [tenantsServiceApi.reducerPath]: tenantsServiceApi.reducer,
    [employeesServiceApi.reducerPath]: employeesServiceApi.reducer,
    [locationsServiceApi.reducerPath]: locationsServiceApi.reducer,
    [departmentsServiceApi.reducerPath]: departmentsServiceApi.reducer,
    [vehiclesServiceApi.reducerPath]: vehiclesServiceApi.reducer,
    [reservationsServiceApi.reducerPath]: reservationsServiceApi.reducer,
    [reportsServiceApi.reducerPath]: reportsServiceApi.reducer,
    [insurancesServiceApi.reducerPath]: insurancesServiceApi.reducer,
    [repairsServiceApi.reducerPath]: repairsServiceApi.reducer,
    [carSharingServiceApi.reducerPath]: carSharingServiceApi.reducer,
    [auditLogServiceApi.reducerPath]: auditLogServiceApi.reducer,
    [notificationsServiceApi.reducerPath]: notificationsServiceApi.reducer,
    [documentsServiceApi.reducerPath]: documentsServiceApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      authServiceApi.middleware,
      usersServiceApi.middleware,
      tenantsServiceApi.middleware,
      employeesServiceApi.middleware,
      locationsServiceApi.middleware,
      departmentsServiceApi.middleware,
      vehiclesServiceApi.middleware,
      reservationsServiceApi.middleware,
      reportsServiceApi.middleware,
      insurancesServiceApi.middleware,
      repairsServiceApi.middleware,
      carSharingServiceApi.middleware,
      auditLogServiceApi.middleware,
      notificationsServiceApi.middleware,
      documentsServiceApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
