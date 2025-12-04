import * as React from 'react';
import { Calendar } from '@components/ui/calendar';
import { isSameDay, format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { IReservation } from 'reservations-types';

export default function BusyCalendar({ reservations }: { reservations: IReservation[] }) {
  const normalized = React.useMemo(
    () =>
      reservations.map((r) => ({
        start: new Date(r.startDate),
        end: new Date(r.endDate),
      })),
    [reservations]
  );

  const modifiers = React.useMemo(
    () => ({
      booked: normalized.map(({ start, end }) => ({ from: start, to: end })),
      today: new Date(),
    }),
    [normalized]
  );

  const modifiersClassNames = {
    booked: 'bg-rose-200 text-rose-900',
    today: 'ring-1 ring-primary',
  };

  const [selected, setSelected] = React.useState<Date | undefined>();

  const dayReservations = React.useMemo(() => {
    if (!selected) return [];
    return normalized
      .filter(({ start, end }) => {
        return (
          isSameDay(selected, start) ||
          isSameDay(selected, end) ||
          (selected > start && selected < end)
        );
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime());
  }, [selected, normalized]);

  return (
    <div className="space-y-3">
      <Calendar
        className="w-full"
        numberOfMonths={1}
        locale={pl}
        mode="single"
        selected={selected}
        onSelect={(d) => setSelected(d ?? undefined)}
        modifiers={modifiers}
        modifiersClassNames={modifiersClassNames}
        showOutsideDays
      />

      <div className="text-sm">
        {selected ? (
          dayReservations.length ? (
            <ul className="space-y-1">
              {dayReservations.map(({ start, end }, i) => (
                <li key={i} className="flex items-center justify-between rounded border px-2 py-1">
                  <span className="text-muted-foreground">
                    {format(start, 'HH:mm')}–{format(end, 'HH:mm')}
                  </span>
                  <span className="font-medium">{format(start, 'd MMM yyyy', { locale: pl })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pl-2 text-muted-foreground">
              Brak rezerwacji {format(selected, 'd MMM yyyy', { locale: pl })}.
            </p>
          )
        ) : (
          <p className="pl-2 text-muted-foreground">Kliknij dzień, aby zobaczyć szczegóły.</p>
        )}
      </div>

      <div className="pl-2 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded bg-rose-200" /> Zajęte
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded ring-1 ring-primary" /> Dziś
        </span>
      </div>
    </div>
  );
}
