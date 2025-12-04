import * as React from 'react';
import { Alert, AlertDescription } from '@components/ui/alert';
import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { useGetMyReservationsQuery } from '@store/services/reservationsService';
import { ReservationStatus } from '@enums/vehicles';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Calendar, AlertCircle, CheckCircle, XCircle, Bell } from 'lucide-react';
import {
  getReservationStatusBadgeVariant,
  getReservationStatusLabel,
  getRecentReservations,
} from '@utils/reservations.utils';

const ReservationNotifications = () => {
  const { data: reservations = [] } = useGetMyReservationsQuery();

  const getStatusIcon = (status: ReservationStatus) => {
    switch (status) {
      case ReservationStatus.PENDING:
        return <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-500 flex-shrink-0" />;
      case ReservationStatus.CONFIRMED:
        return <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />;
      case ReservationStatus.CANCELED:
        return <XCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-500 flex-shrink-0" />;
      case ReservationStatus.COMPLETED:
        return <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-500 flex-shrink-0" />;
      default:
        return <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />;
    }
  };

  const getStatusMessage = (status: ReservationStatus, vehicleName: string, startDate: string) => {
    const formattedDate = format(new Date(startDate), 'dd MMMM yyyy', { locale: pl });

    switch (status) {
      case ReservationStatus.PENDING:
        return `Rezerwacja pojazdu ${vehicleName} na ${formattedDate} oczekuje na potwierdzenie`;
      case ReservationStatus.CONFIRMED:
        return `Rezerwacja pojazdu ${vehicleName} na ${formattedDate} została potwierdzona`;
      case ReservationStatus.CANCELED:
        return `Rezerwacja pojazdu ${vehicleName} na ${formattedDate} została anulowana`;
      case ReservationStatus.COMPLETED:
        return `Rezerwacja pojazdu ${vehicleName} na ${formattedDate} została zakończona`;
      default:
        return `Aktualizacja rezerwacji pojazdu ${vehicleName}`;
    }
  };

  const recentReservations = getRecentReservations(reservations, 7);

  if (recentReservations.length === 0) {
    return null;
  }

  return (
    <>
      {recentReservations.length > 0 && (
        <Card>
          <CardHeader className="pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
            <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base">
              <Bell className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
              Ostatnia aktywność
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 sm:space-y-3 px-3 sm:px-6 pb-3 sm:pb-6">
            {recentReservations.slice(0, 3).map((reservation) => (
              <Alert key={reservation.id} className="border-l-4 border-l-blue-500">
                <div className="flex items-start gap-2 sm:gap-3">
                  {getStatusIcon(reservation.status)}
                  <div className="flex-1 min-w-0">
                    <AlertDescription className="text-xs sm:text-sm break-words leading-relaxed">
                      {getStatusMessage(
                        reservation.status,
                        `${reservation.vehicleId?.make} ${reservation.vehicleId?.vehicleModel}`,
                        reservation.startDate
                      )}
                    </AlertDescription>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-2 mt-2">
                      <Badge 
                        variant={getReservationStatusBadgeVariant(reservation.status)}
                        className="text-xs px-1.5 py-0.5 flex-shrink-0"
                      >
                        {getReservationStatusLabel(reservation.status)}
                      </Badge>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(reservation.startDate), 'dd MMM yyyy HH:mm', {
                          locale: pl,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default ReservationNotifications;
