import * as React from 'react';
import PageTitle from '@components/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { Calendar as CalendarUI } from '@components/ui/calendar';
import type { DateRange } from 'react-day-picker';
import { pl } from 'date-fns/locale';
import { formatISO, isAfter, startOfDay, endOfDay, parseISO } from 'date-fns';
import AppLoader from '@components/Loaders/AppLoader';
import { FolderOpen, Star, Clock, Filter, Calendar as CalendarIcon, Search, X, AlertCircle } from 'lucide-react';
import { useGetAvailableVehiclesByRangeQuery } from '@store/services/vehiclesService';
import VehicleCard from '@pages/VehiclesPage/fragments/VehicleCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import { useGetDepartmentsQuery } from '@store/services/departmentsService';
import { useGetLocationsQuery } from '@store/services/locationsService';
import { useFavorites, useRecentlyUsed } from '@hooks/useVehiclePreferences';
import { LocalStorageKeys } from '@enums/localStorage';

type Range = DateRange | undefined;

const CalendarPage = () => {
  const [range, setRange] = React.useState<Range>(undefined);
  const [filters, setFilters] = React.useState<{ departmentId?: string; locationId?: string; name: string }>(
    { name: '' }
  );
  const [quickFilter, setQuickFilter] = React.useState<'all' | 'favorites' | 'recent'>('all');
  const { favorites } = useFavorites();
  const { recentlyUsed } = useRecentlyUsed();

  const { data: departments = [] } = useGetDepartmentsQuery();
  const { data: locations = [] } = useGetLocationsQuery();

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(LocalStorageKeys.CALENDAR_SELECTED_RANGE);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { from?: string; to?: string } | null;
      if (parsed && (parsed.from || parsed.to)) {
        setRange({
          from: parsed.from ? parseISO(parsed.from) : undefined,
          to: parsed.to ? parseISO(parsed.to) : undefined,
        });
      }
    } catch {}
  }, []);

  const validRange = React.useMemo(() => {
    if (!range?.from || !range?.to) return null;
    const from = startOfDay(range.from);
    const to = endOfDay(range.to);
    if (isAfter(from, to)) return null;
    return { from, to };
  }, [range]);

  React.useEffect(() => {
    try {
      const toSave = range
        ? {
            from: range.from ? range.from.toISOString() : undefined,
            to: range.to ? range.to.toISOString() : undefined,
          }
        : null;
      localStorage.setItem(LocalStorageKeys.CALENDAR_SELECTED_RANGE, JSON.stringify(toSave));
    } catch {}
  }, [range]);

  const { data: vehicles = [], isLoading, isFetching, error } =
    useGetAvailableVehiclesByRangeQuery(
      validRange
        ? {
            startDate: formatISO(validRange.from),
            endDate: formatISO(validRange.to),
            departmentId: filters.departmentId || undefined,
            locationId: filters.locationId || undefined,
            name: filters.name || undefined,
          }
        :
          { startDate: '', endDate: '', departmentId: undefined, locationId: undefined, name: undefined },
      { skip: !validRange }
    );

  const filteredVehicles = React.useMemo(() => {
    if (!validRange || vehicles.length === 0) return vehicles;
    
    switch (quickFilter) {
      case 'favorites':
        return vehicles.filter((v) => favorites.includes(v.id));
      case 'recent':
        return vehicles.filter((v) => recentlyUsed.includes(v.id));
      default:
        return vehicles;
    }
  }, [vehicles, quickFilter, favorites, recentlyUsed, validRange]);

  const hasFilters = filters.departmentId || filters.locationId || filters.name;

  return (
    <div className="space-y-6">
      <PageTitle title="Kalendarz" />

      
      <Card>
        <CardHeader className="bg-muted/30 pb-3 pt-3">
          <CardTitle className="text-xl flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Wybierz zakres dat i filtry
          </CardTitle>
          <CardDescription>
            Zaznacz przedział czasowy i wybierz pojazdy według swoich preferencji
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="md:col-span-2">
              <div className="bg-muted/30 p-4 rounded-lg border">
                <CalendarUI
                  mode="range"
                  selected={range}
                  onSelect={setRange}
                  numberOfMonths={2}
                  locale={pl}
                  initialFocus
                />
              </div>
              
              
              {range?.from && range?.to && (
                <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="font-medium text-primary">Wybrany zakres:</span>
                      <div className="mt-1 space-y-1">
                        <div className="text-muted-foreground">
                          Od: {range.from.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                        <div className="text-muted-foreground">
                          Do: {range.to.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setRange(undefined)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            
            <div className="flex flex-col gap-4 md:col-span-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    Departament
                  </label>
                  <Select
                    value={filters.departmentId ?? 'ALL'}
                    onValueChange={(v) =>
                      setFilters((f) => ({ ...f, departmentId: v === 'ALL' ? undefined : v }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Wybierz departament" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">Wszystkie</SelectItem>
                      {departments?.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    Lokalizacja
                  </label>
                  <Select
                    value={filters.locationId ?? 'ALL'}
                    onValueChange={(v) =>
                      setFilters((f) => ({ ...f, locationId: v === 'ALL' ? undefined : v }))
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Wybierz lokalizację" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">Wszystkie</SelectItem>
                      {locations?.map((l) => (
                        <SelectItem key={l.id} value={l.id}>
                          {l.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  Nazwa / tablica
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="np. Octavia lub GDA12345"
                    value={filters.name}
                    onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
                    className="pl-10"
                  />
                  {filters.name && (
                    <button
                      onClick={() => setFilters((f) => ({ ...f, name: '' }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  )}
                </div>
              </div>

              
              {hasFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters({ name: '' })}
                  className="w-full"
                >
                  <X className="h-4 w-4 mr-2" />
                  Wyczyść filtry
                </Button>
              )}
            </div>
          </div>

          
          {validRange && vehicles.length > 0 && (
            <div className="pt-4 border-t space-y-3">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Szybkie filtrowanie:</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button
                  variant={quickFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setQuickFilter('all')}
                  className="h-8"
                >
                  Wszystkie ({vehicles.length})
                </Button>
                {favorites.length > 0 && (
                  <Button
                    variant={quickFilter === 'favorites' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setQuickFilter('favorites')}
                    className="h-8 hover:bg-yellow-50 hover:text-yellow-700 dark:hover:bg-yellow-950"
                  >
                    <Star className="h-4 w-4 mr-1.5" />
                    Ulubione ({favorites.filter((id) => vehicles.some((v) => v.id === id)).length})
                  </Button>
                )}
                {recentlyUsed.length > 0 && (
                  <Button
                    variant={quickFilter === 'recent' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setQuickFilter('recent')}
                    className="h-8 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950"
                  >
                    <Clock className="h-4 w-4 mr-1.5" />
                    Ostatnio używane ({recentlyUsed.filter((id) => vehicles.some((v) => v.id === id)).length})
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      
      {isLoading || isFetching ? (
        <AppLoader />
      ) : error ? (
        <Card className="border-2 border-dashed border-destructive/50">
          <CardContent className="flex flex-col items-center justify-center text-center p-12">
            <div className="mx-auto w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="h-12 w-12 text-destructive" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Wystąpił błąd</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Nie udało się pobrać dostępnych pojazdów. Spróbuj ponownie później.
            </p>
          </CardContent>
        </Card>
      ) : validRange ? (
        <>
          
          {filteredVehicles.length > 0 && (
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Dostępne pojazdy</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Znaleziono: <span className="font-semibold">{filteredVehicles.length}</span> {filteredVehicles.length === 1 ? 'pojazd' : filteredVehicles.length < 5 ? 'pojazdy' : 'pojazdów'}
                </p>
              </div>
            </div>
          )}

          {filteredVehicles.length === 0 ? (
            <Card className="border-2 border-dashed">
              <CardContent className="flex flex-col items-center justify-center text-center p-12">
                <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
                  <FolderOpen className="h-12 w-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  {quickFilter === 'favorites'
                    ? 'Brak ulubionych pojazdów w tym terminie'
                    : quickFilter === 'recent'
                      ? 'Brak ostatnio używanych pojazdów w tym terminie'
                      : 'Brak dostępnych pojazdów'}
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                  {quickFilter === 'favorites'
                    ? 'Żaden z Twoich ulubionych pojazdów nie jest dostępny w wybranym terminie.'
                    : quickFilter === 'recent'
                      ? 'Żaden z ostatnio używanych pojazdów nie jest dostępny w wybranym terminie.'
                      : 'Żaden pojazd nie jest dostępny w wybranym terminie.'}
                </p>
                {quickFilter !== 'all' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickFilter('all')}
                  >
                    Pokaż wszystkie pojazdy
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} />
              ))}
            </div>
          )}
        </>
      ) : (
        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col items-center justify-center text-center p-12">
            <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
              <CalendarIcon className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Wybierz zakres dat</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Zaznacz przedział czasowy w kalendarzu powyżej, aby zobaczyć dostępne pojazdy w wybranym okresie.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CalendarPage;


