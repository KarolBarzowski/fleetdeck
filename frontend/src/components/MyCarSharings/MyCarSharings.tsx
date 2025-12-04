import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { Car, Users, X, MapPin, Calendar, Clock, ArrowRight, User } from 'lucide-react';
import {
  useGetCarSharingsQuery,
  useCancelCarSharingMutation,
  ICarSharing,
} from '@store/services/carSharingService';
import { useSnackbar } from '@hooks/useSnackbar';
import { useGetMeQuery } from '@store/services/usersService';
import { useGetEmployeesQuery } from '@store/services/employeesService';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { useMemo } from 'react';

const MyCarSharings = () => {
  const { data: carSharings = [], isLoading } = useGetCarSharingsQuery();
  const [cancelCarSharing] = useCancelCarSharingMutation();
  const { data: currentUser } = useGetMeQuery();
  const { data: employees = [] } = useGetEmployeesQuery();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  const userIdToEmployeeId = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of employees) {
      if ((e as any)?.userId && (e as any)?.id) {
        map.set((e as any).userId as string, (e as any).id as string);
      }
    }
    return map;
  }, [employees]);

  const handleCancelRide = async (carSharingId: string) => {
    try {
      await cancelCarSharing(carSharingId).unwrap();
      openSuccessSnackbar('Anulowano współdzielenie pojazdu');
    } catch (error: any) {
      openErrorSnackbar(error?.data?.error || 'Nie udało się anulować współdzielenia pojazdu');
    }
  };

  if (isLoading) {
    return null;
  }

  const myCarSharings = carSharings.filter(
    (cs) => currentUser?.id && typeof cs.driverId === 'object' && currentUser.id === cs.driverId.id
  );

  const myRidesAsPassenger = carSharings.filter(
    (cs) =>
      currentUser?.id &&
      cs.passengers.some((p) => typeof p.userId === 'object' && p.userId.id === currentUser.id)
  );

  if (myCarSharings.length === 0 && myRidesAsPassenger.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
        <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
          <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
          Moje współdzielenia
        </CardTitle>
        <CardDescription className="text-xs mt-1">
          Pojazdy, które współdzielisz oraz przejazdy, do których dołączyłeś
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="grid gap-3 sm:gap-4">
          {myCarSharings.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base">
                <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                Moje udostępnione pojazdy ({myCarSharings.length})
              </h4>
              <div className="grid gap-2 sm:gap-3">
                {myCarSharings.map((offer: ICarSharing) => {
                  const takenSeats = offer.passengers.length;
                  return (
                    <Card key={offer.id} className="border-l-4 border-l-primary">
                      <CardHeader className="p-3 sm:p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-start justify-between gap-3 sm:gap-4">
                          <div className="flex items-start gap-2 sm:gap-4 flex-1 min-w-0 w-full sm:w-auto">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded bg-muted overflow-hidden grid place-items-center shrink-0">
                              {typeof offer.reservationId === 'object' &&
                              offer.reservationId?.vehicleId?.photos?.[0]?.url ? (
                                <img
                                  src={offer.reservationId.vehicleId.photos[0].url}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Car className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-sm sm:text-base mb-1.5 sm:mb-2 break-words">
                                {typeof offer.reservationId === 'object' &&
                                offer.reservationId?.vehicleId
                                  ? `${offer.reservationId.vehicleId.make || ''} ${
                                      offer.reservationId.vehicleId.vehicleModel || ''
                                    }`.trim() || 'Pojazd'
                                  : `Rezerwacja #${offer.id.slice(-8)}`}
                              </CardTitle>
                              <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 flex-wrap">
                                <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                                  {takenSeats}/{offer.availableSeats} miejsc zajętych
                                </Badge>
                                {takenSeats > 0 && (
                                  <Badge variant="default" className="text-xs px-1.5 py-0.5">
                                    {takenSeats} {takenSeats === 1 ? 'pasażer' : 'pasażerów'}
                                  </Badge>
                                )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 mt-2 sm:mt-3 p-2 sm:p-3 bg-muted/50 rounded-lg">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
                                    <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                    <span className="font-medium text-xs">Wyjazd:</span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-muted-foreground ml-4 sm:ml-5 break-words">
                                    {offer.departureLocation}
                                  </p>
                                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground ml-4 sm:ml-5 flex-wrap">
                                    <Calendar className="h-3 w-3 flex-shrink-0" />
                                    {offer.departureDate &&
                                      format(new Date(offer.departureDate), 'dd.MM.yyyy', {
                                        locale: pl,
                                      })}
                                    <Clock className="h-3 w-3 ml-1 sm:ml-2 flex-shrink-0" />
                                    {offer.departureTime}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
                                    <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                    <span className="font-medium text-xs">Powrót:</span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-muted-foreground ml-4 sm:ml-5 break-words">
                                    {offer.returnLocation}
                                  </p>
                                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground ml-4 sm:ml-5 flex-wrap">
                                    <Calendar className="h-3 w-3 flex-shrink-0" />
                                    {offer.returnDate &&
                                      format(new Date(offer.returnDate), 'dd.MM.yyyy', {
                                        locale: pl,
                                      })}
                                    <Clock className="h-3 w-3 ml-1 sm:ml-2 flex-shrink-0" />
                                    {offer.returnTime}
                                  </div>
                                </div>
                              </div>

                              {offer.passengers.length > 0 && (
                                <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-muted/50 rounded-lg">
                                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                                    <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                                    Pasażerowie ({offer.passengers.length})
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                    {offer.passengers.map((passenger, index) => {
                                      if (
                                        typeof passenger.userId === 'object' &&
                                        passenger.userId
                                      ) {
                                        const employeeId = userIdToEmployeeId.get(
                                          passenger.userId.id
                                        );
                                        const name = `${passenger.userId.firstName} ${passenger.userId.lastName}`;
                                        return (
                                          <Badge key={index} variant="outline" className="text-xs">
                                            <User className="h-3 w-3 mr-1" />
                                            {employeeId ? (
                                              <Link
                                                to={AppRoutes.EmployeeDetails.replace(
                                                  ':id',
                                                  employeeId
                                                )}
                                                className="hover:underline"
                                                onClick={(e) => e.stopPropagation()}
                                              >
                                                {name}
                                              </Link>
                                            ) : (
                                              <span>{name}</span>
                                            )}
                                          </Badge>
                                        );
                                      }
                                      return null;
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleCancelRide(offer.id)}
                            className="w-full sm:w-auto mt-2 sm:mt-0 text-xs sm:text-sm h-8 sm:h-9 touch-manipulation"
                          >
                            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                            Anuluj
                          </Button>
                        </div>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {myRidesAsPassenger.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 sm:mb-3 flex items-center gap-1.5 sm:gap-2 mt-4 sm:mt-6 text-sm sm:text-base">
                <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                Moje przejazdy ({myRidesAsPassenger.length})
              </h4>
              <div className="grid gap-2 sm:gap-3">
                {myRidesAsPassenger.map((offer: ICarSharing) => (
                  <Card key={offer.id} className="border-l-4 border-l-success">
                    <CardHeader className="p-3 sm:p-6">
                      <div className="flex items-start gap-2 sm:gap-4">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded bg-muted overflow-hidden grid place-items-center shrink-0">
                          {typeof offer.reservationId === 'object' &&
                          offer.reservationId?.vehicleId?.photos?.[0]?.url ? (
                            <img
                              src={offer.reservationId.vehicleId.photos[0].url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Car className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm sm:text-base mb-1.5 sm:mb-2 break-words">
                            {typeof offer.reservationId === 'object' &&
                            offer.reservationId?.vehicleId
                              ? `${offer.reservationId.vehicleId.make || ''} ${
                                  offer.reservationId.vehicleId.vehicleModel || ''
                                }`.trim() || 'Pojazd'
                              : `Rezerwacja #${offer.id.slice(-8)}`}
                          </CardTitle>
                          <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3 flex-wrap">
                            <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                              {typeof offer.reservationId === 'object' &&
                              offer.reservationId?.vehicleId
                                ? offer.reservationId.vehicleId.licensePlate
                                : ''}
                            </Badge>
                            {typeof offer.driverId === 'object' &&
                              (() => {
                                const employeeId = userIdToEmployeeId.get(offer.driverId.id);
                                const name = `${offer.driverId.firstName} ${offer.driverId.lastName}`;
                                return (
                                  <Badge
                                    variant="secondary"
                                    className="text-xs px-1.5 py-0.5 break-words"
                                  >
                                    Kierowca:{' '}
                                    {employeeId ? (
                                      <Link
                                        to={AppRoutes.EmployeeDetails.replace(':id', employeeId)}
                                        className="hover:underline"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        {name}
                                      </Link>
                                    ) : (
                                      <span>{name}</span>
                                    )}
                                  </Badge>
                                );
                              })()}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 p-2 sm:p-3 bg-muted/50 rounded-lg">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
                                <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                <span className="font-medium text-xs">Wyjazd:</span>
                              </div>
                              <p className="text-xs sm:text-sm text-muted-foreground ml-4 sm:ml-5 break-words">
                                {offer.departureLocation}
                              </p>
                              <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground ml-4 sm:ml-5 flex-wrap">
                                <Calendar className="h-3 w-3 flex-shrink-0" />
                                {offer.departureDate &&
                                  format(new Date(offer.departureDate), 'dd.MM.yyyy', {
                                    locale: pl,
                                  })}
                                <Clock className="h-3 w-3 ml-1 sm:ml-2 flex-shrink-0" />
                                {offer.departureTime}
                              </div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
                                <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                <span className="font-medium text-xs">Powrót:</span>
                              </div>
                              <p className="text-xs sm:text-sm text-muted-foreground ml-4 sm:ml-5 break-words">
                                {offer.returnLocation}
                              </p>
                              <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground ml-4 sm:ml-5 flex-wrap">
                                <Calendar className="h-3 w-3 flex-shrink-0" />
                                {offer.returnDate &&
                                  format(new Date(offer.returnDate), 'dd.MM.yyyy', { locale: pl })}
                                <Clock className="h-3 w-3 ml-1 sm:ml-2 flex-shrink-0" />
                                {offer.returnTime}
                              </div>
                            </div>
                          </div>

                          {offer.passengers.length > 0 && (
                            <div className="mt-2 sm:mt-3 p-2 sm:p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium mb-1.5 sm:mb-2">
                                <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                                Pasażerowie ({offer.passengers.length})
                              </div>
                              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                {offer.passengers.map((passenger, index) => {
                                  if (typeof passenger.userId === 'object' && passenger.userId) {
                                    const employeeId = userIdToEmployeeId.get(passenger.userId.id);
                                    const name = `${passenger.userId.firstName} ${passenger.userId.lastName}`;
                                    return (
                                      <Badge key={index} variant="outline" className="text-xs">
                                        <User className="h-3 w-3 mr-1" />
                                        {employeeId ? (
                                          <Link
                                            to={AppRoutes.EmployeeDetails.replace(
                                              ':id',
                                              employeeId
                                            )}
                                            className="hover:underline"
                                            onClick={(e) => e.stopPropagation()}
                                          >
                                            {name}
                                          </Link>
                                        ) : (
                                          <span>{name}</span>
                                        )}
                                      </Badge>
                                    );
                                  }
                                  return null;
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MyCarSharings;
