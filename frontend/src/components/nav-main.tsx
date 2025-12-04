'use client';

import {
  Car,
  House,
  Send,
  User,
  Users,
  Calendar,
  Wrench,
  LayoutDashboard,
  FileText,
  Settings,
  UsersRound,
  History,
  MapPin,
} from 'lucide-react';

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@components/ui/sidebar';
import { Link, matchPath, useLocation } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { Separator } from './ui/separator';
import { RBACActions } from '@auth/RBAC/rbac-rules';
import { usePermissions } from '@hooks/usePermissions';

interface INavConfig {
  title: string;
  url: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  permission?: RBACActions;
}

type NavSection = { label: string; items: INavConfig[] };

const userSections: NavSection[] = [
  {
    label: 'Menu',
    items: [
      { title: 'Podsumowanie', url: AppRoutes.Home, icon: House },
      { title: 'Mój profil', url: AppRoutes.MyProfile, icon: User },
      { title: 'Moje rezerwacje', url: AppRoutes.Reservations, icon: Calendar },
      { title: 'Moje zgłoszenia', url: AppRoutes.MyReports, icon: Wrench },
    ],
  },
  {
    label: 'Rezerwacje',
    items: [
      { title: 'Zarezerwuj', url: AppRoutes.Calendar, icon: Calendar },
      { title: 'Współdzielenie samochodu', url: AppRoutes.CarSharing, icon: UsersRound },
    ],
  },
];

const adminSections: NavSection[] = [
  {
    label: 'Zarządzanie',
    items: [
      {
        title: 'Dashboard',
        url: AppRoutes.AdminDashboard,
        icon: LayoutDashboard,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Zarządzanie flotą',
        url: AppRoutes.VehiclesManagement,
        icon: Car,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Zarządzanie rezerwacjami',
        url: AppRoutes.ReservationsManagement,
        icon: Calendar,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Zgłoszenia',
        url: AppRoutes.ReportsManagement,
        icon: Wrench,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Ubezpieczenia',
        url: AppRoutes.InsurancesManagement,
        icon: FileText,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Serwis',
        url: AppRoutes.RepairsManagement,
        icon: Settings,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Lokalizacje',
        url: AppRoutes.Locations,
        icon: MapPin,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Departamenty',
        url: AppRoutes.Departments,
        icon: Users,
        permission: RBACActions.VEHICLES_PAGE,
      },
    ],
  },
  {
    label: 'Administracja',
    items: [
      {
        title: 'Zaproszenia',
        url: AppRoutes.Invitations,
        icon: Send,
        permission: RBACActions.INVITATIONS_PAGE,
      },
      {
        title: 'Pracownicy',
        url: AppRoutes.Employees,
        icon: Users,
        permission: RBACActions.VEHICLES_PAGE,
      },
      {
        title: 'Historia zmian',
        url: AppRoutes.AuditLog,
        icon: History,
        permission: RBACActions.VEHICLES_PAGE,
      },
    ],
  },
];

export function NavMain() {
  const { pathname } = useLocation();
  const { hasPermission } = usePermissions();

  const filterByPermission = (items: INavConfig[]) =>
    items.filter((item) => !item.permission || hasPermission(item.permission));

  const visibleUserSections = userSections
    .map((section) => ({ ...section, items: filterByPermission(section.items) }))
    .filter((section) => section.items.length > 0);

  const visibleAdminSections = adminSections
    .map((section) => ({ ...section, items: filterByPermission(section.items) }))
    .filter((section) => section.items.length > 0);

  return (
    <>
      {visibleUserSections.map((section, index) => (
        <>
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            <SidebarMenu>
              {section.items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={matchPath(item.url, pathname) !== null}
                    tooltip={item.title}
                  >
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          {index < visibleUserSections.length - 1 && <Separator />}
        </>
      ))}
      {visibleAdminSections.length > 0 && visibleUserSections.length > 0 && <Separator />}
      {visibleAdminSections.map((section, index) => (
        <>
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            <SidebarMenu>
              {section.items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={matchPath(item.url, pathname) !== null}
                    tooltip={item.title}
                  >
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          {index < visibleAdminSections.length - 1 && <Separator />}
        </>
      ))}
    </>
  );
}
