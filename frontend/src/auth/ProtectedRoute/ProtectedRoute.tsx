import React from 'react';
import { AppRoutes } from '@enums/routes';
import { useGetMeQuery } from '@store/services/usersService';
import { matchPath, Navigate, useLocation } from 'react-router';
import AppLoader from '@components/Loaders/AppLoader';

interface IProtectedRouteProps {
  element: React.ReactNode;
}

const ProtectedRoute: React.FC<IProtectedRouteProps> = ({ element }) => {
  const { pathname } = useLocation();

  const { data: user, isLoading, isError } = useGetMeQuery();

  if (isLoading) return <AppLoader />;

  if (isError) return <Navigate to={AppRoutes.Login} />;

  if (!user?.tenantId && !isLoading && !matchPath(pathname, AppRoutes.NewTenant))
    return <Navigate to={AppRoutes.NewTenant} />;

  return <>{element}</>;
};

export default ProtectedRoute;
