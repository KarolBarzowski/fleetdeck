import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@components/ui/dialog';
import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Separator } from '@components/ui/separator';
import { format, parseISO } from 'date-fns';
import { pl } from 'date-fns/locale';
import {
  Calendar,
  Clock,
  Car,
  User,
  AlertCircle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { ReservationStatus } from '@enums/vehicles';
import { IReservation } from 'reservations-types';
import { useCancelReservationMutation } from '@store/services/reservationsService';
import { useSnackbar } from '@hooks/useSnackbar';
import {
  getReservationStatusBadgeVariant,
  getReservationStatusLabel,
  canCancelReservation,
} from '@utils/reservations.utils';
import { Calendar as CalendarUI } from '@components/ui/calendar';
import type { DateRange } from 'react-day-picker';
import { LocalStorageKeys } from '@enums/localStorage';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reservation: IReservation | null;
}

export default function ReservationDetailsDialog({ open, onOpenChange, reservation }: Props) {
  const [cancelReservation] = useCancelReservationMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();
  const [calendarRange, setCalendarRange] = React.useState<DateRange | undefined>(undefined);

  const handleCancelReservation = async () => {
    if (!reservation) return;

    try {
      await cancelReservation(reservation.id).unwrap();
      openSuccessSnackbar('Rezerwacja została anulowana');
      onOpenChange(false);
    } catch (error) {
      openErrorSnackbar('Nie udało się anulować rezerwacji');
    }
  };

  const getStatusIcon = (status: ReservationStatus) => {
    switch (status) {
      case ReservationStatus.PENDING:
        return <AlertCircle className="h-4 w-4" />;
      case ReservationStatus.CONFIRMED:
        return <CheckCircle className="h-4 w-4" />;
      case ReservationStatus.CANCELED:
        return <XCircle className="h-4 w-4" />;
      case ReservationStatus.COMPLETED:
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  React.useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(LocalStorageKeys.CALENDAR_SELECTED_RANGE);
      if (raw) {
        const parsed = JSON.parse(raw) as { from?: string; to?: string } | null;
        if (parsed && (parsed.from || parsed.to)) {
          setCalendarRange({
            from: parsed.from ? parseISO(parsed.from) : undefined,
            to: parsed.to ? parseISO(parsed.to) : undefined,
          });
          return;
        }
      }
    } catch {}

    if (reservation) {
      setCalendarRange({ from: new Date(reservation.startDate), to: new Date(reservation.endDate) });
    }
  }, [open, reservation]);

  if (!reservation) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getStatusIcon(reservation.status)}
            Szczegóły rezerwacji
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Status rezerwacji</CardTitle>
                <Badge
                  variant={getReservationStatusBadgeVariant(reservation.status)}
                  className="flex items-center gap-1"
                >
                  {getStatusIcon(reservation.status)}
                  {getReservationStatusLabel(reservation.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Data rozpoczęcia:</span>
                    <span>
                      {format(new Date(reservation.startDate), 'dd MMMM yyyy', { locale: pl })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Data zakończenia:</span>
                    <span>
                      {format(new Date(reservation.endDate), 'dd MMMM yyyy', { locale: pl })}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Godziny:</span>
                    <span>
                      {format(new Date(reservation.startDate), 'HH:mm')} -{' '}
                      {format(new Date(reservation.endDate), 'HH:mm')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Czas trwania:</span>
                    <span>
                      {Math.ceil(
                        (new Date(reservation.endDate).getTime() -
                          new Date(reservation.startDate).getTime()) /
                          (1000 * 60 * 60)
                      )}{' '}
                      godzin
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pojazd</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Car className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Pojazd:</span>
                <span>
                  {reservation.vehicleId?.make} {reservation.vehicleId?.vehicleModel}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Car className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Numer rejestracyjny:</span>
                <span className="font-mono">{reservation.vehicleId?.licensePlate}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Kalendarz</CardTitle>
            </CardHeader>
            <CardContent>
              <CalendarUI mode="range" selected={calendarRange} numberOfMonths={2} locale={pl} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informacje o rezerwującym</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Rezerwujący:</span>
                <span>Ty</span>
              </div>
            </CardContent>
          </Card>

          {reservation.purpose && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cel rezerwacji</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{reservation.purpose}</p>
              </CardContent>
            </Card>
          )}

          {canCancelReservation(reservation.status, reservation.startDate) && (
            <>
              <Separator />
              <div className="flex justify-end">
                <Button
                  variant="destructive"
                  onClick={handleCancelReservation}
                  className="flex items-center gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Anuluj rezerwację
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
