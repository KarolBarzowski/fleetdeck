import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@components/ui/dialog';
import VehicleGallery from './VehicleGallery';
import VehicleAvailabilityBadge from './VehicleAvailabilityBadge';
import VehicleSpecList from './VehicleSpecList';
import ReservationHistory from './ReservationHistory';
import type { VehicleWithAvailability } from 'reservations-types';
import {
  useGetReservationsByVehicleIdQuery,
  useCreateReservationMutation,
} from '@store/services/reservationsService';
import { useSnackbar } from '@hooks/useSnackbar';
import { ReservationCalendar } from './ReservationCalendar';
import { LocalStorageKeys } from '@enums/localStorage';
import { parseISO } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { User, Car, Gauge, Fuel, Calendar as CalendarIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { ReservationStatus } from '@enums/vehicles';
import { useRecentlyUsed } from '@hooks/useVehiclePreferences';
import { fuelTypeLabels, transmissionTypeLabels } from '@utils/vehicles.utils';

export default function VehiclePreviewDialog({
  open,
  onOpenChange,
  vehicle,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  vehicle: VehicleWithAvailability;
}) {
  const { openErrorSnackbar, openSuccessSnackbar } = useSnackbar();
  const { addToRecentlyUsed } = useRecentlyUsed();
  const [initialRange, setInitialRange] = React.useState<DateRange | undefined>(undefined);
  const {
    data: reservations = [],
    isLoading,
    isError,
    refetch,
  } = useGetReservationsByVehicleIdQuery(vehicle.id, { skip: !open });

  React.useEffect(() => {
    if (open) {
      addToRecentlyUsed(vehicle.id);
    }
  }, [open, vehicle.id, addToRecentlyUsed]);

  const [createReservation, { isLoading: isCreating }] = useCreateReservationMutation();

  React.useEffect(() => {
    if (isError) openErrorSnackbar('Nie udało się pobrać rezerwacji pojazdu.');
  }, [isError, openErrorSnackbar]);

  React.useEffect(() => {
    if (!open) return;
    try {
      const raw = localStorage.getItem(LocalStorageKeys.CALENDAR_SELECTED_RANGE);
      if (raw) {
        const parsed = JSON.parse(raw) as { from?: string; to?: string } | null;
        if (parsed && (parsed.from || parsed.to)) {
          setInitialRange({
            from: parsed.from ? parseISO(parsed.from) : undefined,
            to: parsed.to ? parseISO(parsed.to) : undefined,
          });
        }
      }
    } catch {}
  }, [open]);

  const busyUserId = React.useMemo(() => {
    if (vehicle.availability.status !== 'busy') return undefined;
    try {
      const now = new Date();
      const current = (reservations as any[]).find((r: any) => {
        const start = new Date(r.startDate);
        const end = new Date(r.endDate);
        return start <= now && now < end;
      });
      const user = current?.userId as any;
      if (!user) return undefined;
      if (typeof user === 'string') return user as string;
      if (typeof user === 'object' && 'id' in user) return (user as { id: string }).id;
    } catch {}
    return undefined;
  }, [reservations, vehicle.availability.status]);

  const linkEmployeeId = vehicle.availability.busyById ?? busyUserId;

  const handleCreateReservation = async ({ from, to, purpose }: { from: Date; to: Date; purpose?: string }) => {
    try {
      await createReservation({
        vehicleId: vehicle.id,
        startDate: from.toISOString(),
        endDate: to.toISOString(),
        purpose,
      } as any).unwrap();
      addToRecentlyUsed(vehicle.id);
      openSuccessSnackbar('Rezerwacja została utworzona pomyślnie');
      refetch();
    } catch (error: any) {
      openErrorSnackbar(error?.data?.message || 'Nie udało się utworzyć rezerwacji');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-full md:max-w-7xl h-[90vh] p-0 overflow-y-auto">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-muted/30">
          <div className="flex flex-row items-center justify-between">
            <DialogTitle className="text-2xl font-bold">
              {`${vehicle.make} ${vehicle.vehicleModel} (${vehicle.year})`}
            </DialogTitle>
            <VehicleAvailabilityBadge availability={vehicle.availability} />
          </div>
          <DialogDescription className="text-base mt-2">
            {vehicle.licensePlate && (
              <span className="font-mono text-lg">{vehicle.licensePlate}</span>
            )}
          </DialogDescription>
          {vehicle.availability.status === 'busy' && vehicle.availability.busyByName && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3">
              <User className="h-4 w-4" />
              <span>Przez:</span>
              {linkEmployeeId ? (
                <Link
                  to={AppRoutes.EmployeeDetails.replace(':id', linkEmployeeId)}
                  className="font-medium text-primary hover:underline"
                >
                  {vehicle.availability.busyByName}
                </Link>
              ) : (
                <span className="font-medium">{vehicle.availability.busyByName}</span>
              )}
            </div>
          )}
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          
          <div className="space-y-6">
            
            <Card>
              <CardHeader className="bg-muted/30 pb-3 pt-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  Zdjęcia pojazdu
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <VehicleGallery photos={vehicle.photos ?? []} visibleThumbs={4} aspect="16/9" />
              </CardContent>
            </Card>

            
            <Card>
              <CardHeader className="bg-muted/30 pb-3 pt-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Gauge className="h-4 w-4" />
                  Dane techniczne
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                
                <VehicleSpecList
                  vehicle={vehicle}
                  show={{ tech: true, own: false, assign: false, fin: false, ins: false, maint: false }}
                  hideTechFields={{
                    year: true,
                    fuelType: true,
                  }}
                />
              </CardContent>
            </Card>
          </div>

          <div className="p-4 space-y-4">
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Ładowanie rezerwacji…</p>
            ) : isError ? (
              <div className="rounded border border-rose-300 bg-rose-50 px-2 py-1 text-sm">
                Nie udało się pobrać rezerwacji.{' '}
                <button className="underline" onClick={() => refetch()}>
                  Spróbuj ponownie
                </button>
              </div>
            ) : (
              <>
                <ReservationHistory items={reservations} />

                <ReservationCalendar
                  reservations={reservations
                    .filter((r: any) => r.status !== ReservationStatus.CANCELED)
                    .map((r) => ({
                      start: r.startDate,
                      end: r.endDate,
                    }))}
                  onCreate={handleCreateReservation}
                  numberOfMonths={2}
                  initialRange={initialRange}
                />
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
