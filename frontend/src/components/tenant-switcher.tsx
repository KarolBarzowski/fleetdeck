import { Building, ChevronsUpDown, CircleCheck, Plus } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@components/ui/sidebar';
import { useGetMyTenantsQuery } from '@store/services/tenantsService';
import { useGetMeQuery, useSelectTenantMutation } from '@store/services/usersService';
import { useSnackbar } from '@hooks/useSnackbar';
import { useNavigate } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { resetApiState, ServiceName } from '@store/resetStore';
import { useDispatch } from 'react-redux';

export function TenantSwitcher() {
  const { isMobile } = useSidebar();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const { data: user } = useGetMeQuery();
  const { data: tenants = [] } = useGetMyTenantsQuery();
  const [selectTenant] = useSelectTenantMutation();

  const handleSelectTenant = async (tenantId: string) => {
    const response = await selectTenant(tenantId);

    openSnackbar(
      response,
      'Zmieniono organizację na ' + tenants.find((tenant) => tenant.id === tenantId)?.name,
      'Coś poszło nie tak'
    );

    if ('error' in response) return;

    resetApiState(dispatch, [ServiceName.AUTH]);
    navigate(AppRoutes.Home);
    window.location.reload();
  };

  const handleCreateTenant = () => {
    navigate(AppRoutes.NewTenant);
  };

  const activeTenant = tenants.find((tenant) => tenant.id === user?.tenantId);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                <Building className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {activeTenant ? activeTenant?.name : 'Nowa organizacja'}
                </span>
                <span className="truncate text-xs">Organizacja</span>
              </div>
              <ChevronsUpDown className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? 'bottom' : 'right'}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-muted-foreground text-xs">
              Organizacje
            </DropdownMenuLabel>
            {tenants.map((tenant) => (
              <DropdownMenuItem
                key={tenant.id}
                onClick={() => handleSelectTenant(tenant.id)}
                className="gap-2 p-2"
                disabled={tenant.id === user?.tenantId}
              >
                <div className="flex size-6 items-center justify-center rounded-md border">
                  <Building className="size-3.5 shrink-0" />
                </div>
                {tenant.name}
                {tenant.id === user?.tenantId && (
                  <DropdownMenuShortcut>
                    <CircleCheck />
                  </DropdownMenuShortcut>
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 p-2" onClick={handleCreateTenant}>
              <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                <Plus className="size-4" />
              </div>
              <div className="text-muted-foreground font-medium">Nowa organizacja</div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
