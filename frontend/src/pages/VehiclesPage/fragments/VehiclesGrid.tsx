import React from 'react';
import { useGetAvailableVehiclesQuery } from '@store/services/vehiclesService';
import VehicleCard from './VehicleCard';
import AppLoader from '@components/Loaders/AppLoader';
import { FolderOpen } from 'lucide-react';
import { Card, CardContent } from '@components/ui/card';

const VehiclesGrid: React.FC = () => {
  const { data: vehicles = [], isLoading, error } = useGetAvailableVehiclesQuery();

  if (isLoading) {
    return <AppLoader />;
  }

  if (error) {
    return (
      <Card className="border-dashed border-2 border-muted">
        <CardContent className="flex flex-col items-center justify-center text-center p-6">
          <h3 className="text-lg font-semibold text-destructive">Wystąpił błąd</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Nie udało się załadować listy pojazdów. Spróbuj ponownie później.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (vehicles.length === 0) {
    return (
      <Card className="border-dashed border-2 border-muted">
        <CardContent className="flex flex-col items-center justify-center text-center p-6">
          <FolderOpen className="h-12 w-12 text-muted-foreground mb-6" />
          <h3 className="text-lg font-semibold">Brak dostępnych pojazdów</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Obecnie żadne pojazdy nie są dostępne do rezerwacji.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} />
      ))}
    </div>
  );
};

export default VehiclesGrid;
