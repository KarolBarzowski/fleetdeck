import PageTitle from '@components/PageTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { Car, UsersRound, Clock, MapPin, ArrowRight, User, Calendar as CalendarIcon, X, Users, CheckCircle2 } from 'lucide-react';
import { Badge } from '@components/ui/badge';
import { format, parseISO, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Calendar } from '@components/ui/calendar';
import type { DateRange } from 'react-day-picker';
import { useGetCarSharingsQuery, useJoinCarSharingMutation, useCancelCarSharingMutation, ICarSharing } from '@store/services/carSharingService';
import { useSnackbar } from '@hooks/useSnackbar';
import AppLoader from '@components/Loaders/AppLoader';
import { useGetMeQuery } from '@store/services/usersService';
import { useGetEmployeesQuery } from '@store/services/employeesService';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { useMemo, useState } from 'react';

export default function CarSharingPage() {
  const { data: carSharings = [], isLoading } = useGetCarSharingsQuery();
  const [joinCarSharing] = useJoinCarSharingMutation();
  const [cancelCarSharing] = useCancelCarSharingMutation();
  const { data: currentUser } = useGetMeQuery();
  const { data: employees = [] } = useGetEmployeesQuery();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();
  
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);

  const userIdToEmployeeId = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of employees) {
      if ((e as any)?.userId && (e as any)?.id) {
        map.set((e as any).userId as string, (e as any).id as string);
      }
    }
    return map;
  }, [employees]);
  
  const handleJoinRide = async (carSharingId: string) => {
    try {
      await joinCarSharing(carSharingId).unwrap();
      openSuccessSnackbar('Dołączyłeś do przejazdu');
    } catch (error: any) {
      openErrorSnackbar(error?.data?.error || 'Nie udało się dołączyć do przejazdu');
    }
  };

  const handleCancelRide = async (carSharingId: string) => {
    try {
      await cancelCarSharing(carSharingId).unwrap();
      openSuccessSnackbar('Anulowano współdzielenie pojazdu');
    } catch (error: any) {
      openErrorSnackbar(error?.data?.error || 'Nie udało się anulować współdzielenia pojazdu');
    }
  };

  const availableOffers = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) {
      return carSharings;
    }

    const rangeStart = startOfDay(dateRange.from);
    const rangeEnd = endOfDay(dateRange.to);

    return carSharings.filter((offer) => {
      if (offer.departureDate && offer.returnDate) {
        const offerStart = startOfDay(parseISO(offer.departureDate));
        const offerEnd = endOfDay(parseISO(offer.returnDate));
        
        return !(isAfter(offerStart, rangeEnd) || isBefore(offerEnd, rangeStart));
      }

      if (offer.departureDate) {
        const departureDate = parseISO(offer.departureDate);
        return !isAfter(departureDate, rangeEnd) && !isBefore(departureDate, rangeStart);
      }

      if (offer.returnDate) {
        const returnDate = parseISO(offer.returnDate);
        return !isAfter(returnDate, rangeEnd) && !isBefore(returnDate, rangeStart);
      }

      return false;
    });
  }, [carSharings, dateRange]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageTitle title="Współdzielenie samochodu" />
        <AppLoader />
      </div>
    );
  }

  const totalOffers = availableOffers.length;
  const offersWithSeats = availableOffers.filter(offer => offer.passengers.length < offer.availableSeats).length;

  return (
    <div className="space-y-6">
      <PageTitle title="Współdzielenie samochodu" />

      
      {carSharings.length > 0 && (
        <Card>
          <CardHeader className="bg-muted/30 pb-3 pt-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Filtr dat
            </CardTitle>
            <CardDescription>
              Zaznacz zakres dat, aby znaleźć przejazdy w wybranym okresie
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4">
              
              <div className="flex justify-center">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                  locale={pl}
                  initialFocus
                />
              </div>

              
              {dateRange?.from && dateRange?.to && (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-muted/30 rounded-lg border">
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-sm text-muted-foreground">Zakres dat:</span>
                    <Badge variant="secondary" className="text-sm">
                      <CalendarIcon className="h-3 w-3 mr-1" />
                      {format(dateRange.from, 'dd MMM yyyy', { locale: pl })} - {format(dateRange.to, 'dd MMM yyyy', { locale: pl })}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Znaleziono: {availableOffers.length} {availableOffers.length === 1 ? 'przejazd' : availableOffers.length < 5 ? 'przejazdy' : 'przejazdów'}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDateRange(undefined)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Wyczyść filtr
                  </Button>
                </div>
              )}

              
              {dateRange?.from && !dateRange?.to && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    Wybierz datę końcową zakresu, aby zobaczyć przejazdy
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      
      {totalOffers > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">Wszystkie przejazdy</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{totalOffers}</p>
                </div>
                <UsersRound className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 dark:text-green-300 font-medium">Z wolnymi miejscami</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">{offersWithSeats}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      
      <Card>
        <CardHeader className="bg-muted/30 pb-3 pt-3">
          <CardTitle className="text-xl">Dostępne przejazdy</CardTitle>
          <CardDescription>Dołącz do wspólnego przejazdu z innymi użytkownikami</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {availableOffers.length === 0 ? (
            <Card className="border-2 border-dashed">
              <CardContent className="p-12 text-center">
                <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
                  <UsersRound className="h-12 w-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Brak dostępnych przejazdów</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Aktualnie nikt nie udostępnia miejsc w pojeździe. Sprawdź ponownie później lub utwórz własny przejazd.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {availableOffers.map((offer: ICarSharing) => {
                const takenSeats = offer.passengers.length;
                const availableSeatsCount = offer.availableSeats - takenSeats;
                const hasAvailableSeats = takenSeats < offer.availableSeats;
                const seatsPercentage = (takenSeats / offer.availableSeats) * 100;
                const isDriver = currentUser?.id && typeof offer.driverId === 'object' && currentUser.id === offer.driverId.id;
                
                return (
                  <Card 
                    key={offer.id} 
                    className="hover:shadow-lg transition-all duration-200 border-l-4"
                    style={{
                      borderLeftColor: hasAvailableSeats ? '#22c55e' : '#ef4444'
                    }}
                  >
                    <CardHeader className="pb-3 bg-muted/30">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="w-24 h-24 rounded-lg bg-muted overflow-hidden grid place-items-center shrink-0 border-2 border-border">
                            {typeof offer.reservationId === 'object' && offer.reservationId?.vehicleId?.photos?.[0]?.url ? (
                              <img
                                src={offer.reservationId.vehicleId.photos[0].url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Car className="h-10 w-10 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg font-semibold mb-2">
                              {typeof offer.reservationId === 'object' && offer.reservationId?.vehicleId 
                                ? `${offer.reservationId.vehicleId.make || ''} ${offer.reservationId.vehicleId.vehicleModel || ''}`.trim() || 'Pojazd'
                                : `Rezerwacja #${offer.id.slice(-8)}`}
                            </CardTitle>
                            <div className="flex items-center gap-2 flex-wrap">
                              {typeof offer.reservationId === 'object' && offer.reservationId?.vehicleId && (
                                <Badge variant="outline" className="font-mono">
                                  {offer.reservationId.vehicleId.licensePlate}
                                </Badge>
                              )}
                              <Badge variant={hasAvailableSeats ? 'success' : 'destructive'}>
                                <Users className="h-3 w-3 mr-1" />
                                {takenSeats}/{offer.availableSeats} miejsc
                              </Badge>
                              {hasAvailableSeats && (
                                <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                  Wolne: {availableSeatsCount}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Wykorzystanie miejsc</span>
                          <span className="font-medium">{Math.round(seatsPercentage)}%</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${
                              hasAvailableSeats ? 'bg-green-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${seatsPercentage}%` }}
                          />
                        </div>
                      </div>

                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-primary/10 rounded">
                              <MapPin className="h-4 w-4 text-primary" />
                            </div>
                            <span className="font-semibold text-sm">Wyjazd</span>
                          </div>
                          <div className="ml-8 space-y-1">
                            <p className="text-sm font-medium">{offer.departureLocation}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CalendarIcon className="h-3 w-3" />
                              <span>{offer.departureDate && format(new Date(offer.departureDate), 'dd MMM yyyy', { locale: pl })}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>{offer.departureTime}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-primary/10 rounded">
                              <ArrowRight className="h-4 w-4 text-primary" />
                            </div>
                            <span className="font-semibold text-sm">Powrót</span>
                          </div>
                          <div className="ml-8 space-y-1">
                            <p className="text-sm font-medium">{offer.returnLocation}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <CalendarIcon className="h-3 w-3" />
                              <span>{offer.returnDate && format(new Date(offer.returnDate), 'dd MMM yyyy', { locale: pl })}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>{offer.returnTime}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      
                      <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg border-t border-b">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <span className="text-xs text-muted-foreground">Kierowca</span>
                          <div className="mt-0.5">
                            {typeof offer.driverId === 'object' ? (() => {
                              const employeeId = userIdToEmployeeId.get(offer.driverId.id);
                              const name = `${offer.driverId.firstName} ${offer.driverId.lastName}`;
                              return employeeId ? (
                                <Link
                                  to={AppRoutes.EmployeeDetails.replace(':id', employeeId)}
                                  className="text-sm font-medium hover:underline text-primary"
                                >
                                  {name}
                                </Link>
                              ) : (
                                <span className="text-sm font-medium">{name}</span>
                              );
                            })() : (
                              <span className="text-sm text-muted-foreground">&mdash;</span>
                            )}
                          </div>
                        </div>
                        {isDriver && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary">
                            Ty jesteś kierowcą
                          </Badge>
                        )}
                      </div>

                      
                      <div className="flex justify-end gap-2 pt-2">
                        {isDriver ? (
                          <Button 
                            variant="destructive"
                            onClick={() => handleCancelRide(offer.id)}
                            className="hover:bg-destructive/90"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Anuluj współdzielenie
                          </Button>
                        ) : (
                          <Button 
                            disabled={!hasAvailableSeats}
                            onClick={() => handleJoinRide(offer.id)}
                            className="bg-primary hover:bg-primary/90"
                          >
                            <UsersRound className="h-4 w-4 mr-2" />
                            Dołącz do przejazdu
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

