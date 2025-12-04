import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Badge } from '@components/ui/badge';
import { useGetMyReservationsQuery } from '@store/services/reservationsService';
import { useListReportsQuery, ReportStatus } from '@store/services/reportsService';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Calendar, Clock, Car, TrendingUp, AlertCircle, FileWarning } from 'lucide-react';
import {
  getReservationStatusBadgeVariant,
  getReservationStatusLabel,
  calculateReservationStats,
} from '@utils/reservations.utils';

const ReservationStatistics = () => {
  const { data: reservations = [], isLoading } = useGetMyReservationsQuery();
  const { data: reports = [] } = useListReportsQuery();

  const currentMonth = new Date();
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  const thisMonthReservations = reservations.filter((reservation) => {
    const reservationDate = new Date(reservation.startDate);
    return isWithinInterval(reservationDate, { start: monthStart, end: monthEnd });
  });

  const statusCounts = calculateReservationStats(reservations);
  const totalReservations = reservations.length;
  const thisMonthCount = thisMonthReservations.length;
  const completionRate =
    totalReservations > 0 ? Math.round((statusCounts.completed / totalReservations) * 100) : 0;
  const cancellationRate =
    totalReservations > 0 ? Math.round((statusCounts.canceled / totalReservations) * 100)     : 0;

  const totalReports = reports.length;
  const openReports = reports.filter(r => r.status === ReportStatus.OPEN).length;
  const inProgressReports = reports.filter(r => r.status === ReportStatus.IN_PROGRESS).length;
  const resolvedReports = reports.filter(r => r.status === ReportStatus.RESOLVED).length;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4 sm:p-6">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6">
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-300 break-words pr-2">Wszystkie rezerwacje</CardTitle>
            <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500 flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <div className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">{totalReservations}</div>
            <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">Łączna liczba rezerwacji</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-green-700 dark:text-green-300 break-words pr-2">Ten miesiąc</CardTitle>
            <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <div className="text-xl sm:text-2xl font-bold text-green-900 dark:text-green-100">{thisMonthCount}</div>
            <p className="text-xs text-green-700 dark:text-green-300 mt-1 break-words">
              Rezerwacje w {format(currentMonth, 'MMMM yyyy', { locale: pl })}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-purple-700 dark:text-purple-300 break-words pr-2">Wskaźnik ukończenia</CardTitle>
            <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500 flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <div className="text-xl sm:text-2xl font-bold text-purple-900 dark:text-purple-100">{completionRate}%</div>
            <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">Zakończone rezerwacje</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-4 sm:px-6 pt-4 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-orange-700 dark:text-orange-300 break-words pr-2">Wskaźnik anulowania</CardTitle>
            <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500 flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-4 sm:px-6 pb-4 sm:pb-6">
            <div className="text-xl sm:text-2xl font-bold text-orange-900 dark:text-orange-100">{cancellationRate}%</div>
            <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">Anulowane rezerwacje</p>
          </CardContent>
        </Card>
      </div>

      {totalReports > 0 && (
        <Card>
          <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
            <CardTitle className="text-sm sm:text-base font-semibold flex items-center gap-1.5 sm:gap-2">
              <FileWarning className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
              Moje zgłoszenia
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
              <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors">
                <Badge variant="primary" className="text-xs">{openReports}</Badge>
                <span className="text-xs sm:text-sm font-medium break-words">Otwarte</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors">
                <Badge variant="warning" className="text-xs">{inProgressReports}</Badge>
                <span className="text-xs sm:text-sm font-medium break-words">W toku</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors">
                <Badge variant="success" className="text-xs">{resolvedReports}</Badge>
                <span className="text-xs sm:text-sm font-medium break-words">Rozwiązane</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-3 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors">
                <Badge variant="secondary" className="text-xs">{totalReports}</Badge>
                <span className="text-xs sm:text-sm font-medium break-words">Wszystkie</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {thisMonthReservations.length > 0 && (
        <Card>
          <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
            <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
              <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
              Rezerwacje w tym miesiącu
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="space-y-2 sm:space-y-3">
              {thisMonthReservations.slice(0, 5).map((reservation) => (
                <div
                  key={reservation.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 p-2 sm:p-3 bg-muted/30 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                    <span className="font-medium text-xs sm:text-sm break-words">
                      {reservation.vehicleId?.make} {reservation.vehicleId?.vehicleModel}
                    </span>
                    <Badge variant="outline" className="text-xs flex-shrink-0">{reservation.vehicleId?.licensePlate}</Badge>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                    <Badge variant={getReservationStatusBadgeVariant(reservation.status)} className="text-xs">
                      {getReservationStatusLabel(reservation.status)}
                    </Badge>
                    <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
                      {format(new Date(reservation.startDate), 'dd MMM', { locale: pl })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ReservationStatistics;
