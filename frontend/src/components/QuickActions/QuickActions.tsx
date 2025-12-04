import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { Calendar, Car, UsersRound, FileWarning, Plus, Search, Users, Wrench, FileText, Settings, Send } from 'lucide-react';
import { AppRoutes } from '@enums/routes';
import { useNavigate } from 'react-router';
import { usePermissions } from '@hooks/usePermissions';
import { RBACActions } from '@auth/RBAC/rbac-rules';

export const QuickActionsUser = () => {
  const navigate = useNavigate();

  const quickActions = [
    {
      title: 'Zarezerwuj pojazd',
      description: 'Szybka rezerwacja',
      icon: Calendar,
      route: AppRoutes.Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:hover:bg-blue-900',
    },
    {
      title: 'Moje rezerwacje',
      description: 'Zobacz rezerwacje',
      icon: Car,
      route: AppRoutes.Reservations,
      color: 'text-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100 dark:bg-green-950 dark:hover:bg-green-900',
    },
    {
      title: 'Współdzielenie',
      description: 'Car sharing',
      icon: UsersRound,
      route: AppRoutes.CarSharing,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100 dark:bg-purple-950 dark:hover:bg-purple-900',
    },
    {
      title: 'Zgłoś problem',
      description: 'Nowe zgłoszenie',
      icon: FileWarning,
      route: AppRoutes.MyReports,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 hover:bg-orange-100 dark:bg-orange-950 dark:hover:bg-orange-900',
    },
  ];

  return (
    <Card>
      <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
        <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
          Szybkie akcje
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.route}
                variant="outline"
                className={`flex flex-col items-center justify-center gap-1.5 sm:gap-2 h-20 sm:h-24 ${action.bgColor} border hover:shadow-md transition-all touch-manipulation`}
                onClick={() => navigate(action.route)}
              >
                <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${action.color} flex-shrink-0`} />
                <span className={`text-xs sm:text-xs font-medium ${action.color} text-center leading-tight px-1`}>{action.title}</span>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export const QuickActionsAdmin = () => {
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();

  const adminActions = [
    {
      title: 'Dodaj pojazd',
      description: 'Nowy pojazd do floty',
      icon: Plus,
      route: AppRoutes.NewVehicle,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900',
      permission: RBACActions.VEHICLES_PAGE,
    },
    {
      title: 'Zarządzaj flotą',
      description: 'Wszystkie pojazdy',
      icon: Search,
      route: AppRoutes.VehiclesManagement,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50 hover:bg-teal-100 dark:bg-teal-950 dark:hover:bg-teal-900',
      permission: RBACActions.VEHICLES_PAGE,
    },
    {
      title: 'Zarządzaj rezerwacjami',
      description: 'Rezerwacje pojazdów',
      icon: Calendar,
      route: AppRoutes.ReservationsManagement,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950 dark:hover:bg-blue-900',
      permission: RBACActions.VEHICLES_PAGE,
    },
    {
      title: 'Zgłoszenia',
      description: 'Zarządzaj zgłoszeniami',
      icon: Wrench,
      route: AppRoutes.ReportsManagement,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 hover:bg-orange-100 dark:bg-orange-950 dark:hover:bg-orange-900',
      permission: RBACActions.VEHICLES_PAGE,
    },
    {
      title: 'Ubezpieczenia',
      description: 'Zarządzaj ubezpieczeniami',
      icon: FileText,
      route: AppRoutes.InsurancesManagement,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950 dark:hover:bg-cyan-900',
      permission: RBACActions.VEHICLES_PAGE,
    },
    {
      title: 'Serwis',
      description: 'Zarządzaj serwisem',
      icon: Settings,
      route: AppRoutes.RepairsManagement,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 hover:bg-purple-100 dark:bg-purple-950 dark:hover:bg-purple-900',
      permission: RBACActions.VEHICLES_PAGE,
    },
    {
      title: 'Pracownicy',
      description: 'Zarządzaj pracownikami',
      icon: Users,
      route: AppRoutes.Employees,
      color: 'text-green-600',
      bgColor: 'bg-green-50 hover:bg-green-100 dark:bg-green-950 dark:hover:bg-green-900',
    },
    {
      title: 'Zaproszenia',
      description: 'Zarządzaj zaproszeniami',
      icon: Send,
      route: AppRoutes.Invitations,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50 hover:bg-pink-100 dark:bg-pink-950 dark:hover:bg-pink-900',
      permission: RBACActions.INVITATIONS_PAGE,
    },
  ];

  const filteredActions = adminActions.filter(
    (action) => !action.permission || hasPermission(action.permission)
  );

  if (filteredActions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="bg-muted/30 pb-3 pt-3">
        <CardTitle className="text-base flex items-center gap-2">
          Szybkie akcje
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3">
          {filteredActions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                key={action.route}
                variant="outline"
                className={`flex flex-col items-center justify-center gap-2 h-24 ${action.bgColor} border hover:shadow-md transition-all`}
                onClick={() => navigate(action.route)}
              >
                <Icon className={`h-6 w-6 ${action.color}`} />
                <span className={`text-xs font-medium ${action.color} text-center`}>{action.title}</span>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

const QuickActions = QuickActionsUser;

export default QuickActions;

