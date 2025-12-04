import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { Clock } from 'lucide-react';
import { useRecentlyUsed } from '@hooks/useVehiclePreferences';
import { useGetVehiclesQuery } from '@store/services/vehiclesService';
import { useNavigate } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { Car } from 'lucide-react';

const RecentlyUsedVehicles = () => {
  const { recentlyUsed } = useRecentlyUsed();
  const { data: vehicles = [] } = useGetVehiclesQuery();
  const navigate = useNavigate();

  const recentlyUsedVehicles = recentlyUsed
    .map((id) => vehicles.find((v) => v.id === id))
    .filter((v): v is NonNullable<typeof v> => v !== undefined)
    .slice(0, 4);

  if (recentlyUsedVehicles.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="bg-muted/30 pb-2 sm:pb-3 pt-2 sm:pt-3 px-3 sm:px-6">
        <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
          <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-500 flex-shrink-0" />
          Ostatnio używane
        </CardTitle>
        <CardDescription className="text-xs mt-1">Pojazdy, z których ostatnio korzystałeś</CardDescription>
      </CardHeader>
      <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {recentlyUsedVehicles.map((vehicle) => (
            <Card
              key={vehicle.id}
              className="hover:shadow-md transition-shadow cursor-pointer touch-manipulation"
              onClick={() => navigate(AppRoutes.VehicleDetails.replace(':id', vehicle.id))}
            >
              <CardContent className="p-3 sm:p-4">
                <div className="mb-2">
                  <h3 className="font-semibold text-xs sm:text-sm break-words leading-tight">
                    {vehicle.make} {vehicle.vehicleModel}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{vehicle.year}</p>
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

export default RecentlyUsedVehicles;

