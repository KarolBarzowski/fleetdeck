import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Separator } from '@components/ui/separator';
import { IVehiclePopulated } from 'vehicles-types';
import DetailInfo from '../../../components/DetailInfo/DetailInfo';
import {
  euroEmissionStandardLabels,
  fuelTypeLabels,
  transmissionTypeLabels,
  usageTypeLabels,
  vehicleTypeLabels,
} from '@utils/vehicles.utils';
import UserAvatar from '@components/UserAvatar/UserAvatar';
import { Button } from '@components/ui/button';
import { useNavigate } from 'react-router';
import { AppRoutes } from '@enums/routes';
import PhotosHero from './PhotosHero';
import BusyCalendar from './BusyCalendar';
import { IReservation } from 'reservations-types';

interface IDetailsCarProps {
  data: IVehiclePopulated;
  reservations: IReservation[];
}

const DetailsCard: React.FC<IDetailsCarProps> = ({ data, reservations }) => {
  const navigate = useNavigate();

  const titleAlt = `${data.make} ${data.vehicleModel} [${data.licensePlate}]`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Podstawowe Informacje</CardTitle>
        <CardDescription>Kluczowe informacje o pojeździe</CardDescription>
      </CardHeader>
      <CardContent>
        <div>
          <div className="space-y-1">
            <PhotosHero photos={data.photos ?? []} titleAlt={titleAlt} />
            <DetailInfo label="Marka" value={data.make} />
            <DetailInfo label="Model" value={data.vehicleModel} />
            <DetailInfo label="Rok Produkcji" value={data.year} />
            <DetailInfo label="Numer Rejestracyjny" value={data.licensePlate} />
            <DetailInfo label="Numer VIN" value={data.vin} />
            <DetailInfo
              label="Przebieg"
              value={data.mileage ? `${data.mileage.toLocaleString()} km` : <>&mdash;</>}
            />
          </div>
        </div>
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Dane Techniczne</CardTitle>
      </CardHeader>
      <CardContent>
        <div>
          <div className="space-y-1">
            <DetailInfo label="Typ pojazdu" value={vehicleTypeLabels[data.type]} />
            <DetailInfo
              label="Rodzaj paliwa"
              value={data.fuelType ? fuelTypeLabels[data.fuelType] : <>&mdash;</>}
            />
            <DetailInfo
              label="Norma Euro"
              value={
                data.euroEmissionStandard ? (
                  euroEmissionStandardLabels[data.euroEmissionStandard]
                ) : (
                  <>&mdash;</>
                )
              }
            />
            <DetailInfo
              label="Skrzynia biegów"
              value={data.transmission ? transmissionTypeLabels[data.transmission] : <>&mdash;</>}
            />
            <DetailInfo label="Liczba miejsc" value={data.seatingCapacity} />
          </div>
        </div>
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Przypisanie & Lokalizacja</CardTitle>
      </CardHeader>
      <CardContent>
        <div>
          <div className="space-y-1">
            <DetailInfo label="Typ użytkowania" value={usageTypeLabels[data.usageType]} />
            {data.assignedDriverId && (
              <Button
                variant="outline"
                className="flex items-center gap-2 px-2 py-1.5 text-left text-sm h-auto w-full mt-1"
                onClick={() =>
                  navigate(AppRoutes.EmployeeDetails.replace(':id', data.assignedDriverId!.id))
                }
              >
                <UserAvatar user={data.assignedDriverId} />
                <div className="grid flex-1 text-left text-sm">
                  <span className="truncate font-medium">
                    {data.assignedDriverId.firstName} {data.assignedDriverId.lastName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {data.assignedDriverId.emails[0].value || ''}
                  </span>
                </div>
              </Button>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Lokalizacja</p>
              {data.locationId ? (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 px-2 py-1.5 text-left text-sm h-auto w-full mt-1"
                  onClick={() =>
                    navigate(AppRoutes.LocationDetails.replace(':id', data.locationId!.id))
                  }
                >
                  <div className="grid flex-1 text-left text-sm">
                    <span className="truncate font-medium">{data.locationId.name}</span>
                    {(data.locationId.postalCode ||
                      data.locationId.city ||
                      data.locationId.address) && (
                      <span className="text-xs text-muted-foreground">
                        {data.locationId.address && data.locationId.address}
                        {data.locationId.postalCode || data.locationId.city ? ', ' : ''}
                        {[data.locationId.postalCode, data.locationId.city]
                          .filter(Boolean)
                          .join(' ')}
                      </span>
                    )}
                  </div>
                </Button>
              ) : (
                <p className="text-sm">Brak</p>
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Departament</p>
              {data.departmentId ? (
                <Button
                  variant="outline"
                  className="flex items-center gap-2 px-2 py-1.5 text-left text-sm h-auto w-full mt-1"
                  onClick={() =>
                    navigate(AppRoutes.LocationDetails.replace(':id', data.departmentId!.id))
                  }
                >
                  <div className="grid flex-1 text-left text-sm">
                    <span className="truncate font-medium">{data.departmentId.name}</span>
                  </div>
                </Button>
              ) : (
                <p className="text-sm">Brak</p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      <BusyCalendar reservations={reservations} />
    </Card>
  );
};

export default DetailsCard;
