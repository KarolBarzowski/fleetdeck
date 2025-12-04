import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { Car, MapPin, User, Calendar, Heart } from 'lucide-react';
import type { VehicleWithAvailability } from 'reservations-types';
import { UsageType } from '@enums/vehicles';
import { cn } from '@lib/utils';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { useFavorites, useRecentlyUsed } from '@hooks/useVehiclePreferences';

import VehicleAvailabilityBadge from './VehicleAvailabilityBadge';
import VehiclePreviewDialog from './VehiclePreviewDialog';
import { formatBusyUntil } from '@utils/vehicles.utils';

type VehicleCardProps = {
  vehicle: VehicleWithAvailability;
  coverUrl?: string | null;
  coverAspect?: string;
  className?: string;
};

export default function VehicleCard({
  vehicle,
  coverUrl,
  coverAspect = '16/9',
  className,
}: VehicleCardProps) {
  const [openPreview, setOpenPreview] = React.useState(false);
  const cover = coverUrl ?? vehicle.photos?.[0]?.url ?? null;
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToRecentlyUsed } = useRecentlyUsed();

  React.useEffect(() => {
    if (openPreview) {
      addToRecentlyUsed(vehicle.id);
    }
  }, [openPreview, vehicle.id, addToRecentlyUsed]);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(vehicle.id);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpenPreview(true);
    }
  };

  return (
    <>
      <Card
        className={cn(
          'flex cursor-pointer flex-col overflow-hidden transition-transform hover:-translate-y-0.5 hover:shadow-lg focus-within:shadow-lg',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          className
        )}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-label={`Podgląd: ${vehicle.make} ${vehicle.vehicleModel} ${vehicle.licensePlate}`}
        onClick={() => setOpenPreview(true)}
        onKeyDown={onKey}
      >
        <div className="relative w-full bg-muted" style={{ aspectRatio: coverAspect }}>
          {cover ? (
            <img
              src={cover}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-muted-foreground">
              <Car className="h-6 w-6" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="absolute left-2 top-2">
            <VehicleAvailabilityBadge availability={vehicle.availability} />
          </div>
          <div className="absolute right-2 bottom-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 bg-white/90 hover:bg-white dark:bg-neutral-900/90 dark:hover:bg-neutral-900"
              onClick={handleFavoriteClick}
              aria-label={isFavorite(vehicle.id) ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
            >
              <Heart
                className={cn(
                  'h-5 w-5 transition-colors',
                  isFavorite(vehicle.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'
                )}
              />
            </Button>
          </div>
          {vehicle.availability.status === 'busy' && vehicle.availability.busyByName && (
            <div className="absolute right-2 top-2 flex items-center gap-1 rounded border shadow px-2 py-1 text-xs bg-white text-black dark:bg-neutral-900 dark:text-white">
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[140px] truncate">{vehicle.availability.busyByName}</span>
            </div>
          )}
        </div>

        <CardHeader className="pb-2">
          <div className="min-w-0">
            <CardTitle className="truncate">
              {vehicle.make} {vehicle.vehicleModel}
            </CardTitle>
            <div className="text-muted-foreground text-sm">{vehicle.licensePlate}</div>
          </div>
        </CardHeader>

        <CardContent className="flex-grow space-y-2 pt-0">
          <div className="flex items-center text-sm text-muted-foreground">
            <Car className="mr-2 h-4 w-4 shrink-0" />
            <span>
              {vehicle.year} • {vehicle.seatingCapacity} miejsc
            </span>
          </div>

          {vehicle.locationId && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">{vehicle.locationId.name}</span>
            </div>
          )}

          {vehicle.usageType === UsageType.ASSIGNED && vehicle.assignedDriverId && (
            <div className="flex items-center text-sm text-muted-foreground">
              <User className="mr-2 h-4 w-4 shrink-0" />
              <span className="truncate">
                Przypisany do:{' '}
                <Link
                  to={AppRoutes.EmployeeDetails.replace(':id', vehicle.assignedDriverId.id)}
                  className="underline"
                >
                  {vehicle.assignedDriverId.firstName} {vehicle.assignedDriverId.lastName}
                </Link>
              </span>
            </div>
          )}

          {vehicle.availability.status === 'busy' && vehicle.availability.busyUntil && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="mr-2 h-4 w-4 shrink-0" />
              <span>Zajęty {formatBusyUntil(vehicle.availability.busyUntil)}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <VehiclePreviewDialog open={openPreview} onOpenChange={setOpenPreview} vehicle={vehicle} />
    </>
  );
}
