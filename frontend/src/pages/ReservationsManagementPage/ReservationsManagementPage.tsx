import PageTitle from '@components/PageTitle';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Input } from '@components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import { useGetMyReservationsQuery } from '@store/services/reservationsService';
import { ReservationStatus } from '@enums/vehicles';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Calendar, Clock, Car, User, AlertCircle, Search, Filter } from 'lucide-react';
import { useSnackbar } from '@hooks/useSnackbar';
import { useCancelReservationMutation, useConfirmReservationMutation } from '@store/services/reservationsService';
import { useMemo, useState } from 'react';
import { useGetEmployeesQuery } from '@store/services/employeesService';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import {
  getReservationStatusBadgeVariant,
  getReservationStatusLabel,
  canCancelReservation,
  filterReservations,
} from '@utils/reservations.utils';

const ReservationsManagementPage = () => {
  const { data: reservations = [], isLoading, error } = useGetMyReservationsQuery();
  const { data: employees = [] } = useGetEmployeesQuery();
  const [cancelReservation] = useCancelReservationMutation();
  const [confirmReservation] = useConfirmReservationMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'ALL'>('ALL');

  const handleCancelReservation = async (reservationId: string) => {
    try {
      await cancelReservation(reservationId).unwrap();
      openSuccessSnackbar('Rezerwacja została anulowana');
    } catch (error) {
      openErrorSnackbar('Nie udało się anulować rezerwacji');
    }
  };

  const filteredReservations = filterReservations(reservations, searchTerm, statusFilter);

  const userIdToEmployeeId = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of employees) {
      if ((e as any)?.userId && (e as any)?.id) map.set((e as any).userId as string, (e as any).id as string);
    }
    return map;
  }, [employees]);

  if (isLoading) {
    return (
      <div className="space-y-3 sm:space-y-4 md:space-y-6 px-2 sm:px-0">
        <PageTitle title="Zarządzanie rezerwacjami" />
        <div className="grid gap-3 sm:gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4 sm:p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-3 sm:space-y-4 md:space-y-6 px-2 sm:px-0">
        <PageTitle title="Zarządzanie rezerwacjami" />
        <Card>
          <CardContent className="p-4 sm:p-6 text-center">
            <AlertCircle className="h-10 w-10 sm:h-12 sm:w-12 text-red-500 mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2">Błąd ładowania rezerwacji</h3>
            <p className="text-sm sm:text-base text-muted-foreground px-2">
              Nie udało się pobrać listy rezerwacji. Spróbuj odświeżyć stronę.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6 px-2 sm:px-0">
      <PageTitle title="Zarządzanie rezerwacjami" />

      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <Input
                  placeholder="Szukaj po pojeździe..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 sm:pl-10 text-sm sm:text-base h-9 sm:h-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as ReservationStatus | 'ALL')}
              >
                <SelectTrigger className="h-9 sm:h-10 text-sm sm:text-base">
                  <Filter className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  <SelectValue placeholder="Filtruj status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Wszystkie</SelectItem>
                  <SelectItem value={ReservationStatus.PENDING}>Oczekująca</SelectItem>
                  <SelectItem value={ReservationStatus.CONFIRMED}>Potwierdzona</SelectItem>
                  <SelectItem value={ReservationStatus.CANCELED}>Anulowana</SelectItem>
                  <SelectItem value={ReservationStatus.COMPLETED}>Zakończona</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredReservations.length === 0 ? (
        <Card>
          <CardContent className="p-4 sm:p-6 text-center">
            <Calendar className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2 px-2">
              {searchTerm || statusFilter !== 'ALL' ? 'Brak wyników' : 'Brak rezerwacji'}
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground px-2">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Nie znaleziono rezerwacji spełniających kryteria wyszukiwania.'
                : 'Nie ma jeszcze żadnych rezerwacji w systemie.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          {filteredReservations.map((reservation) => (
            <Card key={reservation.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2 sm:pb-3 px-3 sm:px-6 pt-3 sm:pt-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
                  <CardTitle className="text-base sm:text-lg break-words">
                    {reservation.vehicleId?.make} {reservation.vehicleId?.vehicleModel}
                  </CardTitle>
                  <Badge variant={getReservationStatusBadgeVariant(reservation.status)} className="text-xs sm:text-sm flex-shrink-0">
                    {getReservationStatusLabel(reservation.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-6 pb-3 sm:pb-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <div className="w-full sm:w-40 h-32 sm:h-28 rounded bg-muted overflow-hidden shrink-0 grid place-items-center mx-auto sm:mx-0">
                    {reservation.vehicleId?.photos?.[0]?.url ? (
                      <img
                        src={reservation.vehicleId.photos[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <Car className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 min-w-0">
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                          <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                          <span className="font-medium">Data rozpoczęcia:</span>
                        </div>
                        <span className="break-words ml-5 sm:ml-0">
                          {format(new Date(reservation.startDate), 'dd MMMM yyyy', { locale: pl })}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                          <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                          <span className="font-medium">Data zakończenia:</span>
                        </div>
                        <span className="break-words ml-5 sm:ml-0">
                          {format(new Date(reservation.endDate), 'dd MMMM yyyy', { locale: pl })}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                          <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                          <span className="font-medium">Godziny:</span>
                        </div>
                        <span className="whitespace-nowrap ml-5 sm:ml-0">
                          {format(new Date(reservation.startDate), 'HH:mm')} -{' '}
                          {format(new Date(reservation.endDate), 'HH:mm')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                          <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
                          <span className="font-medium">Numer rejestracyjny:</span>
                        </div>
                        <span className="ml-5 sm:ml-0">{reservation.vehicleId?.licensePlate}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                        <span className="font-medium flex-shrink-0">Utworzona przez:</span>
                        <span className="ml-0 sm:ml-0 break-words">
                          {typeof reservation.userId === 'object' ? (
                            (() => {
                              const u = reservation.userId as any;
                              const eid = userIdToEmployeeId.get(u.id);
                              const name = `${u.firstName} ${u.lastName}`;
                              return eid ? (
                                <Link to={AppRoutes.EmployeeDetails.replace(':id', eid)} className="underline hover:text-primary break-words">
                                  {name}
                                </Link>
                              ) : (
                                <span className="break-words">{name}</span>
                              );
                            })()
                          ) : (
                            <span>&mdash;</span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {canCancelReservation(reservation.status, reservation.startDate) && (
                  <div className="pt-3 sm:pt-4 border-t flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancelReservation(reservation.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 w-full sm:w-auto text-xs sm:text-sm h-8 sm:h-9 touch-manipulation"
                    >
                      Anuluj rezerwację
                    </Button>
                    {reservation.status === ReservationStatus.PENDING && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={async () => {
                          try {
                            await confirmReservation(reservation.id).unwrap();
                            openSuccessSnackbar('Rezerwacja potwierdzona');
                          } catch {
                            openErrorSnackbar('Nie udało się potwierdzić rezerwacji');
                          }
                        }}
                        className="w-full sm:w-auto text-xs sm:text-sm h-8 sm:h-9 touch-manipulation"
                      >
                        Potwierdź rezerwację
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReservationsManagementPage;
