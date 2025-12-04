import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { Heart, Star } from 'lucide-react';
import { useFavorites } from '@hooks/useVehiclePreferences';
import { useGetVehiclesQuery } from '@store/services/vehiclesService';
import { useNavigate } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { Car } from 'lucide-react';

const FavoriteVehicles = () => {
  const { favorites, removeFromFavorites } = useFavorites();
  const { data: vehicles = [] } = useGetVehiclesQuery();
  const navigate = useNavigate();

  const favoriteVehicles = vehicles.filter((v) => favorites.includes(v.id));

  if (favoriteVehicles.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
        <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
          <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-500 flex-shrink-0" />
          Ulubione pojazdy
        </CardTitle>
        <CardDescription className="text-xs mt-1">{favoriteVehicles.length} pojazdów w ulubionych</CardDescription>
      </CardHeader>
      <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {favoriteVehicles.map((vehicle) => (
            <Card
              key={vehicle.id}
              className="hover:shadow-md transition-shadow cursor-pointer relative group touch-manipulation"
              onClick={() => navigate(AppRoutes.VehicleDetails.replace(':id', vehicle.id))}
            >
              <CardContent className="p-3 sm:p-4">
                <div className="flex items-start justify-between mb-2 gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-xs sm:text-sm break-words leading-tight">
                      {vehicle.make} {vehicle.vehicleModel}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{vehicle.year}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 touch-manipulation"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromFavorites(vehicle.id);
                    }}
                  >
                    <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-red-500 text-red-500" />
                  </Button>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 mt-2 flex-wrap">
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                    {vehicle.licensePlate}
                  </Badge>
                  {vehicle.status && (
                    <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                      {vehicle.status}
                    </Badge>
                  )}
                </div>
                {vehicle.photos?.[0]?.url ? (
                  <div className="mt-2 w-full h-24 sm:h-32 rounded bg-muted overflow-hidden">
                    <img
                      src={vehicle.photos[0].url}
                      alt={vehicle.make}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mt-2 w-full h-24 sm:h-32 rounded bg-muted flex items-center justify-center">
                    <Car className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default FavoriteVehicles;

