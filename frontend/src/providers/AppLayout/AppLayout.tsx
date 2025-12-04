import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppSidebar } from '@components/app-sidebar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@components/ui/breadcrumb';
import { Separator } from '@components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@components/ui/sidebar';
import { AppRoutes } from '@enums/routes';
import { matchPath } from 'react-router-dom';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { Button } from '@components/ui/button';
import { Calendar } from 'lucide-react';
import UpcomingReservations from '@components/ReservationNotifications/UpcomingReservations';
import NotificationBell from '@components/NotificationBell/NotificationBell';

interface IBreadcrumb {
  name: string;
  path: string;
}

const getBreadcrumbs = (currentPath: string): IBreadcrumb[] => {
  const breadcrumbs: IBreadcrumb[] = [{ name: 'Home', path: AppRoutes.Home }];

  const routeConfigs = [
    {
      path: AppRoutes.NewVehicle,
      name: 'Nowy pojazd',
      parent: AppRoutes.VehiclesManagement,
      parentName: 'Flota',
    },
    {
      path: AppRoutes.EditVehicle,
      name: 'Edytuj pojazd',
      parent: AppRoutes.VehiclesManagement,
      parentName: 'Flota',
      dynamic: true,
    },
    {
      path: AppRoutes.VehicleDetails,
      name: 'Pojazd',
      parent: AppRoutes.VehiclesManagement,
      parentName: 'Flota',
      dynamic: true,
    },
    {
      path: AppRoutes.VehiclesManagement,
      name: 'Flota',
    },
    {
      path: AppRoutes.AdminDashboard,
      name: 'Dashboard',
    },
    {
      path: AppRoutes.NewTenant,
      name: 'Nowa organizacja',
    },
    {
      path: AppRoutes.TenantSettings,
      name: 'Ustawienia',
    },
    {
      path: AppRoutes.Invitations,
      name: 'Zaproszenia',
    },
    {
      path: AppRoutes.MyReports,
      name: 'Moje zgłoszenia',
    },
    {
      path: AppRoutes.EmployeeDetails,
      name: 'Pracownik',
    },
    {
      path: AppRoutes.Employees,
      name: 'Pracownicy',
    },
    {
      path: AppRoutes.Reservations,
      name: 'Moje rezerwacje',
    },
    {
      path: AppRoutes.Calendar,
      name: 'Kalendarz',
    },
    {
      path: AppRoutes.CarSharing,
      name: 'Współdzielenie samochodu',
    },
    {
      path: AppRoutes.ReservationsManagement,
      name: 'Zarządzanie rezerwacjami',
    },
    {
      path: AppRoutes.ReportsManagement,
      name: 'Zgłoszenia',
    },
    {
      path: AppRoutes.InsurancesManagement,
      name: 'Ubezpieczenia',
    },
    {
      path: AppRoutes.RepairsManagement,
      name: 'Serwis',
    },
    {
      path: AppRoutes.AuditLog,
      name: 'Historia zmian',
    },
    {
      path: AppRoutes.LocationDetails,
      name: 'Lokalizacja',
      parent: AppRoutes.Locations,
      parentName: 'Lokalizacje',
      dynamic: true,
    },
    {
      path: AppRoutes.Locations,
      name: 'Lokalizacje',
    },
    {
      path: AppRoutes.DepartmentDetails,
      name: 'Departament',
      parent: AppRoutes.Departments,
      parentName: 'Departamenty',
      dynamic: true,
    },
    {
      path: AppRoutes.Departments,
      name: 'Departamenty',
    },
  ];

  for (const config of routeConfigs) {
    const match = matchPath(config.path, currentPath);

    if (match) {
      if (config.parent && config.parentName) {
        breadcrumbs.push({ name: config.parentName, path: config.parent });
      }

      let currentCrumbName = config.name;
      if (config.dynamic && match.params.id) {
        if (config.path === AppRoutes.EditVehicle) {
          currentCrumbName = `Edytuj pojazd`;
        } else if (config.path === AppRoutes.VehicleDetails) {
          currentCrumbName = `Pojazd`;
        }
      }
      breadcrumbs.push({ name: currentCrumbName, path: currentPath });

      return breadcrumbs;
    }
  }

  return breadcrumbs;
};

const generateBreadcrumbs = (pathname: AppRoutes) => {
  const pathSegments = getBreadcrumbs(pathname);

  return pathSegments.map(({ name, path }, index) => {
    const isLast = index === pathSegments.length - 1;
    return { name, path, isLast };
  });
};

const AppLayout = (): React.JSX.Element => {
  const location = useLocation();
  const breadcrumbs = generateBreadcrumbs(location.pathname as AppRoutes);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                {breadcrumbs.map(({ name, path, isLast }, i) => (
                  <React.Fragment key={path}>
                    {i > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      {isLast ? (
                        <span className="text-primary">{name}</span>
                      ) : (
                        <BreadcrumbLink to={path}>{name}</BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto px-4 flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Nadchodzące rezerwacje">
                  <Calendar className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="bg-transparent border-0 shadow-none p-0 rounded-none w-[420px]"
              >
                <UpcomingReservations />
              </PopoverContent>
            </Popover>

            <NotificationBell />
          </div>
        </header>
        <main>
          <div className="relative py-16 max-w-screen-xl mx-auto px-4">
            <Outlet />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppLayout;
