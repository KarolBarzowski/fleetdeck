import * as React from 'react';
import { useMemo } from 'react';
import { useGetMyReservationsQuery } from '@store/services/reservationsService';
import { useGetCarSharingsQuery, ICarSharing } from '@store/services/carSharingService';
import { useGetMeQuery } from '@store/services/usersService';
import { getUpcomingReservations } from '@utils/reservations.utils';
import { Badge } from '@components/ui/badge';
import { Calendar, Clock, Car, Users, MapPin, ArrowRight } from 'lucide-react';
import { format, isAfter } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';

export default function UpcomingReservations() {
  const { data: reservations = [] } = useGetMyReservationsQuery();
  const { data: carSharings = [] } = useGetCarSharingsQuery();
  const { data: currentUser } = useGetMeQuery();
  const upcoming = getUpcomingReservations(reservations);

  const upcomingCarSharings = useMemo(() => {
    if (!currentUser?.id || !carSharings || carSharings.length === 0) return [];

    const now = new Date();
    const userId = currentUser.id.toString();

    return carSharings
      .filter((cs: ICarSharing) => {
        if (cs.status !== 'ACTIVE') return false;

        try {
          const departureDateTime = new Date(`${cs.departureDate}T${cs.departureTime}`);
          if (!isAfter(departureDateTime, now)) return false;
        } catch {
          return false;
        }

        let isDriver = false;
        if (typeof cs.driverId === 'object' && cs.driverId !== null) {
          const driverIdObj = cs.driverId as any;
          const driverId = driverIdObj.id?.toString() || driverIdObj._id?.toString() || String(driverIdObj);
          isDriver = driverId === userId;
        } else if (typeof cs.driverId === 'string') {
          isDriver = cs.driverId === userId;
        }

        let isPassenger = false;
        if (cs.passengers && Array.isArray(cs.passengers) && cs.passengers.length > 0) {
          isPassenger = cs.passengers.some((p: any) => {
            if (!p || !p.userId) return false;
            
            if (typeof p.userId === 'object' && p.userId !== null) {
              const passengerUserId = p.userId.id?.toString() || p.userId._id?.toString() || (p.userId as any).toString();
              return passengerUserId === userId;
            } else if (typeof p.userId === 'string') {
              return p.userId.toString() === userId;
            }
            return false;
          });
        }

        return isDriver || isPassenger;
      })
      .sort((a: ICarSharing, b: ICarSharing) => {
        try {
          const dateA = new Date(`${a.departureDate}T${a.departureTime}`).getTime();
          const dateB = new Date(`${b.departureDate}T${b.departureTime}`).getTime();
          return dateA - dateB;
        } catch {
          return 0;
        }
      })
      .slice(0, 6);
  }, [carSharings, currentUser?.id]);

  if ((!upcoming || upcoming.length === 0) && upcomingCarSharings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {upcoming && upcoming.length > 0 && (
        <Card>
          <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
            <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
              Nadchodzące rezerwacje
              <Badge variant="secondary" className="ml-0.5 sm:ml-1 text-xs px-1.5 py-0.5">{upcoming.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 sm:pt-4 space-y-2 px-3 sm:px-6 pb-3 sm:pb-6">
            {upcoming.slice(0, 6).map((reservation) => (
              <div
                key={reservation.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 p-2 sm:p-2.5 border rounded-md hover:bg-muted/50 transition-colors"
              >
                <div className="min-w-0 flex-1 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                    <span className="font-medium text-xs sm:text-sm break-words">
                      {reservation.vehicleId?.make} {reservation.vehicleId?.vehicleModel}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground flex-wrap">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                      <span className="whitespace-nowrap">
                        {format(new Date(reservation.startDate), 'dd MMM yyyy', { locale: pl })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                      <span className="whitespace-nowrap">
                        {format(new Date(reservation.startDate), 'HH:mm')} -
                        {format(new Date(reservation.endDate), 'HH:mm')}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge variant="default" className="text-xs px-1.5 py-0.5 flex-shrink-0 self-start sm:self-center">{reservation.vehicleId?.licensePlate}</Badge>
              </div>
            ))}
            {upcoming.length > 6 && (
              <div className="text-xs text-muted-foreground text-center pt-1">…i więcej</div>
            )}
          </CardContent>
        </Card>
      )}

      {upcomingCarSharings.length > 0 && (
        <Card>
          <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
            <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
              Nadchodzące wspólne przejazdy
              <Badge variant="secondary" className="ml-0.5 sm:ml-1 text-xs px-1.5 py-0.5">{upcomingCarSharings.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3 sm:pt-4 space-y-2 sm:space-y-3 px-3 sm:px-6 pb-3 sm:pb-6">
            {upcomingCarSharings.map((cs: ICarSharing) => {
              const vehicle = typeof cs.reservationId === 'object' ? cs.reservationId.vehicleId : null;
              const isDriver = typeof cs.driverId === 'object' && currentUser?.id === cs.driverId.id;
              const departureDateTime = new Date(`${cs.departureDate}T${cs.departureTime}`);

              return (
                <div
                  key={cs.id}
                  className="p-2.5 sm:p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-start justify-between gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                    <div className="flex-1 min-w-0 w-full sm:w-auto">
                      <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
                        {vehicle ? (
                          <>
                            <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                            <span className="font-medium text-xs sm:text-sm break-words">
                              {vehicle.make} {vehicle.vehicleModel}
                            </span>
                          </>
                        ) : (
                          <span className="font-medium text-xs sm:text-sm break-words">Pojazd</span>
                        )}
                        {isDriver && (
                          <Badge variant="outline" className="text-xs px-1.5 py-0.5 flex-shrink-0">
                            Kierowca
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs text-muted-foreground mb-1">
                        <div className="flex items-center gap-1 flex-wrap">
                          <MapPin className="h-3 w-3 flex-shrink-0" />
                          <span className="break-words">{cs.departureLocation}</span>
                        </div>
                        <ArrowRight className="h-3 w-3 flex-shrink-0 hidden sm:inline" />
                        <ArrowRight className="h-3 w-3 flex-shrink-0 rotate-90 sm:hidden" />
                        <div className="flex items-center gap-1">
                          <span className="break-words">{cs.returnLocation}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground flex-wrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                          <span className="whitespace-nowrap">{format(departureDateTime, 'dd MMM yyyy', { locale: pl })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0" />
                          <span className="whitespace-nowrap">{cs.departureTime}</span>
                        </div>
                      </div>
                    </div>
                    {vehicle && (
                      <Badge variant="default" className="shrink-0 text-xs px-1.5 py-0.5 self-start sm:self-center">
                        {vehicle.licensePlate}
                      </Badge>
                    )}
                  </div>
                  {typeof cs.driverId === 'object' && (
                    <div className="mt-1.5 sm:mt-2 pt-1.5 sm:pt-2 border-t text-xs text-muted-foreground break-words">
                      <span>Kierowca: </span>
                      <span className="font-medium">
                        {cs.driverId.firstName} {cs.driverId.lastName}
                      </span>
                    </div>
                  )}
                  {cs.passengers && cs.passengers.length > 0 && !isDriver && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3 inline mr-1 flex-shrink-0" />
                      <span>{cs.passengers.length} {cs.passengers.length === 1 ? 'pasażer' : 'pasażerów'}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}


