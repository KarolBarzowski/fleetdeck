import * as React from 'react';
import { Calendar } from '@components/ui/calendar';
import { Button } from '@components/ui/button';
import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import { Textarea } from '@components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { AlertCircle, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { pl } from 'date-fns/locale';
import { addDays, endOfDay, isSameDay, startOfDay, format } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { useIsMobile } from '@hooks/use-mobile';

type ReservationItem = {
  start: string | Date;
  end: string | Date;
};

type Props = {
  reservations: ReservationItem[];
  onCreate: (range: { from: Date; to: Date; purpose?: string }) => void;
  numberOfMonths?: number;
  disablePast?: boolean;
  defaultStartTime?: string;
  defaultEndTime?: string;
  stepMinutes?: number;
  initialRange?: DateRange;
};

export function ReservationCalendar({
  reservations,
  onCreate,
  numberOfMonths = 2,
  disablePast = true,
  defaultStartTime = '09:00',
  defaultEndTime = '17:00',
  stepMinutes = 15,
  initialRange,
}: Props) {
  const isMobile = useIsMobile();
  const [range, setRange] = React.useState<DateRange | undefined>(initialRange);
  const [startTime, setStartTime] = React.useState(defaultStartTime);
  const [endTime, setEndTime] = React.useState(defaultEndTime);
  const [purpose, setPurpose] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  
  const effectiveNumberOfMonths = isMobile ? 1 : numberOfMonths;

  React.useEffect(() => {
    if (!initialRange) return;
    const sameFrom =
      (!!range?.from && !!initialRange.from && range.from.getTime() === initialRange.from.getTime()) ||
      (!range?.from && !initialRange.from);
    const sameTo =
      (!!range?.to && !!initialRange.to && range.to.getTime() === initialRange.to.getTime()) ||
      (!range?.to && !initialRange.to);
    if (!(sameFrom && sameTo)) setRange(initialRange);
  }, [initialRange]);

  const normalized = React.useMemo(
    () =>
      reservations.map((r) => ({
        start: new Date(r.start),
        end: new Date(r.end),
      })),
    [reservations]
  );

  const disabledMatchers = React.useMemo(() => {
    const bookedDayRanges: { from: Date; to: Date }[] = normalized.map(({ start, end }) => ({
      from: startOfDay(start),
      to: endOfDay(end),
    }));

    const base = [...bookedDayRanges];
    if (disablePast) base.push({ before: startOfDay(new Date()) } as any);
    return base;
  }, [normalized, disablePast]);

  function parseHM(hm: string): { h: number; m: number } {
    const [h, m] = hm.split(':').map((x) => parseInt(x, 10));
    return { h: h || 0, m: m || 0 };
  }

  function buildDateTime(fromDay: Date, toDay: Date) {
    const { h: sh, m: sm } = parseHM(startTime);
    const { h: eh, m: em } = parseHM(endTime);

    const from = new Date(fromDay);
    from.setHours(sh, sm, 0, 0);

    const to = new Date(toDay);
    to.setHours(eh, em, 0, 0);

    return { from, to };
  }

  function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
    return aStart < bEnd && bStart < aEnd;
  }

  function hasConflict(start: Date, end: Date) {
    return normalized.some(({ start: s, end: e }) => overlaps(start, end, s, e));
  }

  const handleSelect = (r?: DateRange) => {
    setError(null);
    if (!r?.from) {
      setRange(undefined);
      return;
    }

    if (!r.to) {
      setRange({ from: r.from, to: r.from });
      return;
    }
    setRange(r);
  };

  const canSubmit = !!range?.from && !!range?.to;

  const handleCreate = () => {
    setError(null);
    if (!range?.from || !range?.to) return;

    const { from, to } = buildDateTime(range.from, range.to);

    if (!(to.getTime() > from.getTime())) {
      setError('Godzina zakończenia musi być późniejsza niż rozpoczęcia.');
      return;
    }

    if (hasConflict(from, to)) {
      setError('Wybrany przedział nachodzi na istniejącą rezerwację.');
      return;
    }

    onCreate({ from, to, purpose });
  };

  const stepAttr = String(stepMinutes * 60);

  return (
    <Card>
      <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
        <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
          <CalendarIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          Nowa rezerwacja
        </CardTitle>
        <CardDescription className="text-xs mt-1">
          Wybierz daty i godziny rezerwacji pojazdu
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-3 sm:pt-4 md:pt-6 space-y-3 sm:space-y-4 px-3 sm:px-6">
        
        <div className="bg-muted/30 p-2 sm:p-3 md:p-4 rounded-lg border overflow-x-auto">
          <div className="min-w-0">
            <Calendar
              mode="range"
              selected={range}
              onSelect={handleSelect}
              numberOfMonths={effectiveNumberOfMonths}
              locale={pl}
              disabled={disabledMatchers}
              initialFocus
              className="w-full"
            />
          </div>
        </div>

        
        {range?.from && range?.to && (
          <div className="p-2 sm:p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between">
              <div className="text-xs sm:text-sm min-w-0 flex-1">
                <span className="font-medium text-primary block sm:inline">Wybrany zakres:</span>
                <div className="mt-1 sm:mt-1.5 space-y-0.5 sm:space-y-1 text-muted-foreground">
                  <div className="break-words">
                    {format(range.from, 'dd MMMM yyyy', { locale: pl })}
                    {isSameDay(range.from, range.to) ? null : ` → ${format(range.to, 'dd MMMM yyyy', { locale: pl })}`}
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs">
                    <Clock className="h-3 w-3 flex-shrink-0" />
                    <span className="whitespace-nowrap">{startTime} – {endTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="start-time" className="text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2">
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
              Godzina rozpoczęcia
            </Label>
            <Input
              id="start-time"
              type="time"
              value={startTime}
              step={stepAttr}
              onChange={(e) => setStartTime(e.target.value)}
              className="bg-background text-sm sm:text-base h-9 sm:h-10"
            />
            {range?.from && range?.to && !isSameDay(range.from, range.to) && (
              <p className="text-xs text-muted-foreground">Dla pierwszego dnia</p>
            )}
          </div>
          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="end-time" className="text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2">
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
              Godzina zakończenia
            </Label>
            <Input
              id="end-time"
              type="time"
              value={endTime}
              step={stepAttr}
              onChange={(e) => setEndTime(e.target.value)}
              className="bg-background text-sm sm:text-base h-9 sm:h-10"
            />
            {range?.from && range?.to && !isSameDay(range.from, range.to) && (
              <p className="text-xs text-muted-foreground">Dla ostatniego dnia</p>
            )}
          </div>
        </div>

        
        <div className="space-y-1.5 sm:space-y-2">
          <Label htmlFor="purpose" className="text-xs sm:text-sm font-medium">Cel rezerwacji (opcjonalnie)</Label>
          <Textarea
            id="purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Np. spotkanie u klienta, wyjazd służbowy..."
            rows={3}
            className="text-sm sm:text-base resize-none"
          />
        </div>

        
        {error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-2 sm:p-3 flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-xs sm:text-sm text-destructive break-words">{error}</p>
          </div>
        )}

        
        <div className="flex justify-end pt-2 sm:pt-3 border-t">
          <Button 
            onClick={handleCreate} 
            disabled={!canSubmit}
            className="min-w-28 sm:min-w-32 w-full sm:w-auto text-sm sm:text-base h-9 sm:h-10 md:h-11 touch-manipulation"
            size={isMobile ? "default" : "lg"}
          >
            {range?.from && range?.to && isSameDay(range.from, range.to) ? 'Zarezerwuj' : 'Utwórz rezerwację'}
          </Button>
        </div>

        
        {!range?.from && (
          <div className="text-xs text-muted-foreground text-center py-1.5 sm:py-2 px-2">
            Wybierz dzień lub zakres dni w kalendarzu powyżej
          </div>
        )}
      </CardContent>
    </Card>
  );
}
