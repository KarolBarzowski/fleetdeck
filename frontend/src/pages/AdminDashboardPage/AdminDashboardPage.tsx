import PageTitle from '@components/PageTitle';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Badge } from '@components/ui/badge';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Wrench, FileText, AlertCircle, TrendingUp, Users, Car, Calendar, FileWarning, DollarSign, Percent, BarChart3 } from 'lucide-react';
import { useGetDashboardQuery, useGetDashboardKPIsQuery } from '@store/services/vehiclesService';
import { useGetMyReservationsQuery } from '@store/services/reservationsService';
import { useGetEmployeesQuery } from '@store/services/employeesService';
import { useGetVehiclesQuery } from '@store/services/vehiclesService';
import { useListReportsQuery, ReportStatus } from '@store/services/reportsService';
import AppLoader from '@components/Loaders/AppLoader';
import { QuickActionsAdmin } from '@components/QuickActions/QuickActions';

export default function AdminDashboardPage() {
  const { data: dashboardData, isLoading: dashboardLoading } = useGetDashboardQuery();
  const { data: kpis, isLoading: kpisLoading } = useGetDashboardKPIsQuery();
  const { data: reservations = [], isLoading: reservationsLoading } = useGetMyReservationsQuery();
  const { data: employees = [], isLoading: employeesLoading } = useGetEmployeesQuery();
  const { data: vehicles = [], isLoading: vehiclesLoading } = useGetVehiclesQuery();
  const { data: reports = [], isLoading: reportsLoading } = useListReportsQuery();

  const isLoading = dashboardLoading || kpisLoading || reservationsLoading || employeesLoading || vehiclesLoading || reportsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageTitle title="Dashboard administratora" />
        <AppLoader />
      </div>
    );
  }

  const { upcomingMaintenance, expiringInsurance } = dashboardData || { upcomingMaintenance: [], expiringInsurance: [] };
  
  const pendingReservations = reservations.filter(r => r.status === 'PENDING');
  
  const totalEmployees = employees.length;
  
  const totalReports = reports.length;
  const openReports = reports.filter(r => r.status === ReportStatus.OPEN).length;
  const inProgressReports = reports.filter(r => r.status === ReportStatus.IN_PROGRESS).length;
  const resolvedReports = reports.filter(r => r.status === ReportStatus.RESOLVED).length;

  return (
    <div className="space-y-6">
      <PageTitle title="Dashboard administratora" />
      <QuickActionsAdmin />

      
      {kpis && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Kluczowe wskaźniki (KPI)</h2>
          
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Wykorzystanie floty
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Wykorzystanie czasu</span>
                    <Percent className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">{kpis.fleetUtilization.utilizationRate}%</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {kpis.fleetUtilization.utilizedDays} z {kpis.fleetUtilization.totalVehicleDays} dni
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Wykorzystanie pojazdów</span>
                    <Car className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">{kpis.fleetUtilization.vehicleUsageRate}%</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {kpis.fleetUtilization.vehiclesUsed} z {kpis.availability.activeVehicles} aktywnych pojazdów
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Średnia rezerwacji</span>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">{kpis.fleetUtilization.avgReservationsPerVehicle}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {kpis.fleetUtilization.totalReservationsThisMonth} rezerwacji w tym miesiącu
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Koszty eksploatacji
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Koszty miesięczne</span>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-bold">
                    {kpis.costs.monthly.total.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 space-y-1">
                    <div>Serwis: {kpis.costs.monthly.service.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN</div>
                    <div>Ubezpieczenia: {kpis.costs.monthly.insurance.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN</div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Koszty roczne</span>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-bold">
                    {kpis.costs.yearly.total.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 space-y-1">
                    <div>Serwis: {kpis.costs.yearly.service.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN</div>
                    <div>Ubezpieczenia: {kpis.costs.yearly.insurance.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN</div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Koszt na pojazd</span>
                    <Car className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-bold">
                    {kpis.costs.costPerVehicleMonthly.toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} PLN
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Miesięcznie na aktywny pojazd</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Średni koszt/pojazd/rok</span>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-2xl font-bold">
                    {kpis.availability.activeVehicles > 0 
                      ? Math.round(kpis.costs.yearly.total / kpis.availability.activeVehicles).toLocaleString('pl-PL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                      : '0'} PLN
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Rocznie na aktywny pojazd</p>
                </div>
              </div>
            </CardContent>
          </Card>

          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Dostępność floty
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Dostępność</span>
                    <Percent className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">{kpis.availability.availabilityRate}%</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {kpis.availability.activeVehicles} z {kpis.availability.totalVehicles} pojazdów
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Aktywne</span>
                    <Car className="h-4 w-4 text-green-500" />
                  </div>
                  <div className="text-3xl font-bold text-green-600">{kpis.availability.activeVehicles}</div>
                  <p className="text-xs text-muted-foreground mt-1">Dostępne</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">W serwisie</span>
                    <Wrench className="h-4 w-4 text-orange-500" />
                  </div>
                  <div className="text-3xl font-bold text-orange-600">{kpis.availability.maintenanceVehicles}</div>
                  <p className="text-xs text-muted-foreground mt-1">Wymagają naprawy</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Nieaktywne</span>
                    <AlertCircle className="h-4 w-4 text-gray-500" />
                  </div>
                  <div className="text-3xl font-bold text-gray-600">{kpis.availability.inactiveVehicles}</div>
                  <p className="text-xs text-muted-foreground mt-1">Wyłączone</p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Wszystkie</span>
                    <Car className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">{kpis.availability.totalVehicles}</div>
                  <p className="text-xs text-muted-foreground mt-1">W flocie</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-blue-900 dark:text-blue-100">
                Pracownicy
              </CardTitle>
              <div className="p-2 bg-blue-500 rounded-lg">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-4xl font-bold text-blue-900 dark:text-blue-100">
                {totalEmployees}
              </div>
            </div>
            <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
              Zarejestrowani użytkownicy w systemie
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-orange-900 dark:text-orange-100">
                Oczekujące rezerwacje
              </CardTitle>
              <div className="p-2 bg-orange-500 rounded-lg">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-4xl font-bold text-orange-900 dark:text-orange-100">
                {pendingReservations.length}
              </div>
            </div>
            <p className="text-sm text-orange-700 dark:text-orange-300 mt-2">
              Rezerwacje wymagające potwierdzenia
            </p>
          </CardContent>
        </Card>
      </div>

      
      {totalReports > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <FileWarning className="h-5 w-5" />
              Zgłoszenia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2 p-3 border rounded-lg">
                <Badge variant="primary">{openReports}</Badge>
                <span className="text-sm font-medium">Otwarte</span>
              </div>
              <div className="flex items-center gap-2 p-3 border rounded-lg">
                <Badge variant="warning">{inProgressReports}</Badge>
                <span className="text-sm font-medium">W toku</span>
              </div>
              <div className="flex items-center gap-2 p-3 border rounded-lg">
                <Badge variant="success">{resolvedReports}</Badge>
                <span className="text-sm font-medium">Rozwiązane</span>
              </div>
              <div className="flex items-center gap-2 p-3 border rounded-lg">
                <Badge variant="secondary">{totalReports}</Badge>
                <span className="text-sm font-medium">Wszystkie</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Nadchodzące przeglądy
            </CardTitle>
            <Badge variant="secondary">{upcomingMaintenance.length}</Badge>
          </CardHeader>
          <CardContent>
            {upcomingMaintenance.length === 0 ? (
              <p className="text-sm text-muted-foreground">Brak nadchodzących przeglądów</p>
            ) : (
              <div className="space-y-3">
                {upcomingMaintenance.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.vehicleName}</p>
                      <p className="text-sm text-muted-foreground">{item.licensePlate}</p>
                      <p className="text-xs text-muted-foreground">{item.maintenanceName}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">
                        {format(new Date(item.nextMaintenanceDate), 'dd MMM yyyy', { locale: pl })}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Wygasające ubezpieczenia
            </CardTitle>
            <Badge variant="secondary">{expiringInsurance.length}</Badge>
          </CardHeader>
          <CardContent>
            {expiringInsurance.length === 0 ? (
              <p className="text-sm text-muted-foreground">Brak wygasających ubezpieczeń</p>
            ) : (
              <div className="space-y-3">
                {expiringInsurance.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.vehicleName}</p>
                      <p className="text-sm text-muted-foreground">{item.licensePlate}</p>
                      {item.insurer && (
                        <p className="text-xs text-muted-foreground">{item.insurer}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive">
                        {format(new Date(item.endDate), 'dd MMM yyyy', { locale: pl })}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      
      {pendingReservations.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Oczekujące rezerwacje
            </CardTitle>
            <Badge variant="warning">{pendingReservations.length}</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingReservations.slice(0, 5).map((reservation) => (
                <div key={reservation.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">
                      {(reservation as any).vehicleId?.make} {(reservation as any).vehicleId?.vehicleModel}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Nr rejestracyjny: {(reservation as any).vehicleId?.licensePlate}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">
                      {format(new Date(reservation.startDate), 'dd MMM yyyy', { locale: pl })}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

