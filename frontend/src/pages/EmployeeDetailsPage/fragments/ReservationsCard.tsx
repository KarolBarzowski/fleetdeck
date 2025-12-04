import { Card, CardHeader, CardTitle, CardContent } from '@components/ui/card';
import { Badge } from '@components/ui/badge';
import { Calendar, Clock, Car, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { useGetReservationsByUserIdQuery } from '@store/services/reservationsService';
import {
  getReservationStatusBadgeVariant,
  getReservationStatusLabel,
} from '@utils/reservations.utils';
import * as React from 'react';

const ReservationsCard = ({ userId }: { userId: string }) => {
  const { data: reservations = [], isLoading, error } = useGetReservationsByUserIdQuery(userId);

  const sortedReservations = React.useMemo(() => {
    return [...reservations].sort((a, b) => {
      const dateA = new Date(a.startDate).getTime();
      const dateB = new Date(b.startDate).getTime();
      return dateA - dateB;
    });
  }, [reservations]);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Rezerwacje</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-14 bg-muted animate-pulse rounded" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center text-muted-foreground">
              <AlertCircle className="h-6 w-6 mx-auto mb-2 text-red-500" />
              Nie udało się załadować rezerwacji.
            </div>
          ) : sortedReservations.length === 0 ? (
            <div className="text-center text-muted-foreground">Brak rezerwacji</div>
          ) : (
            <div className="space-y-3">
              {sortedReservations.map((reservation) => {
                const photo = reservation.vehicleId?.photos?.[0];
                const cover = photo?.thumbUrl ?? photo?.url ?? undefined;
                return (
                  <div
                    key={reservation.id}
                    className="rounded border p-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-16 w-24 shrink-0 overflow-hidden rounded bg-muted">
                        {cover ? (
                          <img
                            src={cover}
                            alt="Miniatura pojazdu"
                            className="h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="h-full w-full grid place-items-center text-xs text-muted-foreground">
                            Brak zdjęcia
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-medium truncate">
                            {reservation.vehicleId?.make} {reservation.vehicleId?.vehicleModel}
                          </div>
                          <Badge variant={getReservationStatusBadgeVariant(reservation.status)}>
                            {getReservationStatusLabel(reservation.status)}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {format(new Date(reservation.startDate), 'dd MMM yyyy', { locale: pl })}
                              {' - '}
                              {format(new Date(reservation.endDate), 'dd MMM yyyy', { locale: pl })}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {format(new Date(reservation.startDate), 'HH:mm')}
                              {' - '}
                              {format(new Date(reservation.endDate), 'HH:mm')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span>{reservation.vehicleId?.licensePlate}</span>
                          </div>
                        </div>
                        
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
};

export default ReservationsCard;
