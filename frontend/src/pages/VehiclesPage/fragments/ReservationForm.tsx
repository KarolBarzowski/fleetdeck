import * as React from 'react';
import { Button } from '@components/ui/button';
import { reservability } from '@utils/vehicles.utils';
import type { VehicleWithAvailability, IReservation } from 'reservations-types';
import { cn } from '@lib/utils';
import { useSnackbar } from '@hooks/useSnackbar';
import { useCreateReservationMutation } from '@store/services/reservationsService';
import { ReservationStatus } from '@enums/vehicles';

type Props = {
  vehicle: VehicleWithAvailability;
  reservations?: IReservation[];
  className?: string;
};

type Slot = { start: Date; end: Date };

const toLocalInputValue = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const overlaps = (a: Slot, b: Slot) => a.start < b.end && b.start < a.end;

export default function ReservationForm({ vehicle, reservations = [], className }: Props) {
  const { openSnackbar } = useSnackbar();
  const [createReservation, { isLoading, reset, error, isError }] = useCreateReservationMutation();

  const now = new Date();
  const defaultStart = new Date(Math.ceil((now.getTime() + 30 * 60e3) / (15 * 60e3)) * (15 * 60e3));
  const defaultEnd = new Date(defaultStart.getTime() + 60 * 60e3);

  const [startStr, setStartStr] = React.useState(() => toLocalInputValue(defaultStart));
  const [endStr, setEndStr] = React.useState(() => toLocalInputValue(defaultEnd));
  const [purpose, setPurpose] = React.useState('');

  const busySlots: Slot[] = React.useMemo(() => {
    const slots = reservations
      .filter((r) => r.status !== ReservationStatus.CANCELED)
      .map((r) => ({ start: new Date(r.startDate), end: new Date(r.endDate) }));

    if (vehicle.availability.status === 'busy' && vehicle.availability.busyUntil) {
      const end = new Date(vehicle.availability.busyUntil);
      if (end > new Date()) slots.push({ start: new Date(), end });
    }
    return slots.sort((a, b) => +a.start - +b.start);
  }, [reservations, vehicle.availability]);

  const start = new Date(startStr);
  const end = new Date(endStr);
  const current: Slot = { start, end };

  const hasConflict = busySlots.some((s) => overlaps(current, s));
  const { isReservable, disabledReason } = reservability(vehicle);
  const basicInvalid =
    Number.isNaN(+start) || Number.isNaN(+end) || start >= end || purpose.trim().length < 3;

  const canSubmit = isReservable && !hasConflict && !basicInvalid && !isLoading;

  const suggestNearest = () => {
    const stepMin = 30;
    const lengthMin = 60;
    const base = new Date();
    for (let i = 0; i < 48; i++) {
      const s = new Date(base.getTime() + i * stepMin * 60e3);
      const e = new Date(s.getTime() + lengthMin * 60e3);
      const slot = { start: s, end: e };
      if (!busySlots.some((b) => overlaps(slot, b))) {
        setStartStr(toLocalInputValue(s));
        setEndStr(toLocalInputValue(e));
        return;
      }
    }
  };

  const submit = async () => {
    if (!canSubmit) return;
    reset();

    const payload = {
      vehicleId: vehicle.id as unknown as string,
      startDate: new Date(startStr).toISOString(),
      endDate: new Date(endStr).toISOString(),
      purpose: purpose.trim(),
    };

    const response = await createReservation(payload as any);
    openSnackbar(response, 'Rezerwacja utworzona', 'Nie udało się utworzyć rezerwacji');
  };

  const inlineError =
    isError &&
    ((error as any)?.data?.error ||
      (error as any)?.data ||
      (error as any)?.error ||
      'Wystąpił błąd.');

  return (
    <div className={cn('space-y-3', className)}>
      <h3 className="text-sm font-semibold">Zarezerwuj termin</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Od">
          <input
            type="datetime-local"
            className="w-full rounded border px-2 py-1"
            value={startStr}
            onChange={(e) => {
              reset();
              setStartStr(e.target.value);
            }}
            step={900}
          />
        </Field>
        <Field label="Do">
          <input
            type="datetime-local"
            className="w-full rounded border px-2 py-1"
            value={endStr}
            onChange={(e) => {
              reset();
              setEndStr(e.target.value);
            }}
            step={900}
          />
        </Field>
      </div>

      <Field label="Cel wyjazdu">
        <input
          className="w-full rounded border px-2 py-1"
          placeholder="Np. spotkanie u klienta"
          value={purpose}
          onChange={(e) => {
            reset();
            setPurpose(e.target.value);
          }}
        />
        <div className="mt-1 text-xs text-muted-foreground">Min. 3 znaki.</div>
      </Field>

      {hasConflict && (
        <div
          className="rounded border border-amber-300 bg-amber-50 px-2 py-1 text-sm"
          role="alert"
          aria-live="polite"
        >
          Wybrany termin nachodzi na istniejącą rezerwację.{' '}
          <button type="button" className="underline underline-offset-2" onClick={suggestNearest}>
            Pokaż najbliższy wolny slot
          </button>
          .
        </div>
      )}

      {!isReservable && (
        <div className="rounded border border-gray-200 bg-gray-50 px-2 py-1 text-sm" role="note">
          {disabledReason}
        </div>
      )}

      {inlineError && (
        <div className="rounded border border-rose-300 bg-rose-50 px-2 py-1 text-sm" role="alert">
          {inlineError}
        </div>
      )}

      <div className="flex gap-2">
        <Button disabled={!canSubmit} onClick={submit}>
          {isLoading ? 'Rezerwuję…' : 'Rezerwuj'}
        </Button>
        <Button type="button" variant="outline" onClick={suggestNearest} disabled={isLoading}>
          Najbliższy wolny slot
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
