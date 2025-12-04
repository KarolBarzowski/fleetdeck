import { useState } from 'react';
import AppLoader from '@components/Loaders/AppLoader';
import PageTitle from '@components/PageTitle';
import { Badge } from '@components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@components/ui/tabs';
import { useGetVehicleByIdQuery } from '@store/services/vehiclesService';
import { statusLabels, statusStyles } from '@utils/vehicles.utils';
import { VehicleStatus } from '@enums/vehicles';
import { useUpdateVehicleStatusMutation } from '@store/services/vehiclesService';
import { useNavigate, useParams } from 'react-router';
import DetailsCard from './fragments/DetailsCard';
import FinancingTab from './fragments/FinancingTab';
import InsuranceTab from './fragments/InsuranceTab';
import MaintenanceTab from './fragments/MaintenanceTab';
import DocumentsTab from './fragments/DocumentsTab';
import { Button } from '@components/ui/button';
import { Pencil, AlertTriangle } from 'lucide-react';
import { AppRoutes } from '@enums/routes';
import PhotosGallery from './fragments/PhotosHero';
import { useGetReservationsByVehicleIdQuery } from '@store/services/reservationsService';
import ReportIssueDialog from './fragments/ReportIssueDialog';
import { useRecentlyUsed, useFavorites } from '@hooks/useVehiclePreferences';
import { useEffect } from 'react';
import { Heart } from 'lucide-react';

const VehicleDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToRecentlyUsed } = useRecentlyUsed();
  const { toggleFavorite, isFavorite } = useFavorites();

  const { data, isLoading } = useGetVehicleByIdQuery(id!);

  useEffect(() => {
    if (id) {
      addToRecentlyUsed(id);
    }
  }, [id, addToRecentlyUsed]);
  const [updateStatus, { isLoading: isUpdating }] = useUpdateVehicleStatusMutation();
  const { data: reservations = [] } = useGetReservationsByVehicleIdQuery(id!);
  const [reportOpen, setReportOpen] = useState(false);

  if (isLoading) {
    return <AppLoader />;
  }

  if (!data) {
    return <div className="text-center">Nie znaleziono pojazdu</div>;
  }

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6 px-2 sm:px-0">
      <PageTitle
        title={`${data.make} ${data.vehicleModel} (${data.year}) [${data.licensePlate}]`}
        titleAddon={
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => id && toggleFavorite(id)}
              aria-label={id && isFavorite(id) ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
              className="h-8 sm:h-9 w-8 sm:w-9 p-0 touch-manipulation"
            >
              <Heart
                className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${id && isFavorite(id) ? 'fill-red-500 text-red-500' : ''}`}
              />
            </Button>
            <Select
              value={data.status}
              onValueChange={async (v) => {
                if (!id) return;
                try {
                  await updateStatus({ id, status: v as VehicleStatus }).unwrap();
                } catch {}
              }}
            >
              <SelectTrigger className="h-8 sm:h-9 text-xs sm:text-sm">
                <Badge className={statusStyles[data.status]}>{statusLabels[data.status]}</Badge>
              </SelectTrigger>
              <SelectContent>
                {([
                  VehicleStatus.Active,
                  VehicleStatus.Inactive,
                  VehicleStatus.Maintenance,
                  VehicleStatus.Decommissioned,
                ] as VehicleStatus[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    <Badge className={statusStyles[s]}>{statusLabels[s]}</Badge>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              variant="outline" 
              size="sm" 
              icon={<AlertTriangle />} 
              onClick={() => setReportOpen(true)}
              className="h-8 sm:h-9 text-xs sm:text-sm touch-manipulation"
            >
              <span className="hidden sm:inline">Zgłoś problem</span>
              <span className="sm:hidden">Problem</span>
            </Button>
          </div>
        }
        actions={
          <Button
            type="submit"
            isLoading={isLoading || isUpdating}
            icon={<Pencil />}
            variant={'secondary'}
            onClick={() => navigate(AppRoutes.EditVehicle.replace(':id', id!))}
            className="h-8 sm:h-9 text-xs sm:text-sm touch-manipulation"
          >
            <span className="hidden sm:inline">Edytuj</span>
            <span className="sm:hidden">Edytuj</span>
          </Button>
        }
      />

      <div className="grid grid-cols-12 gap-3 sm:gap-4 md:gap-6">
        <div className="col-span-full lg:col-span-4">
          <DetailsCard data={data} reservations={reservations} />
        </div>

        <div className="col-span-full lg:col-span-8">
          <Tabs defaultValue="financing" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-4 h-auto">
              <TabsTrigger value="financing" className="text-xs sm:text-sm py-2 sm:py-2.5">Finansowanie</TabsTrigger>
              <TabsTrigger value="insurance" className="text-xs sm:text-sm py-2 sm:py-2.5">Ubezpieczenie</TabsTrigger>
              <TabsTrigger value="maintenance" className="text-xs sm:text-sm py-2 sm:py-2.5">Serwis</TabsTrigger>
              <TabsTrigger value="documents" className="text-xs sm:text-sm py-2 sm:py-2.5">Dokumenty</TabsTrigger>
            </TabsList>

            <TabsContent value="financing" className="mt-3 sm:mt-4">
              <FinancingTab data={data} />
            </TabsContent>

            <TabsContent value="insurance" className="mt-3 sm:mt-4">
              <InsuranceTab data={data} />
            </TabsContent>

            <TabsContent value="maintenance" className="mt-3 sm:mt-4">
              <MaintenanceTab data={data} />
            </TabsContent>

            <TabsContent value="documents" className="mt-3 sm:mt-4">
              <DocumentsTab vehicleId={id!} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <ReportIssueDialog open={reportOpen} onOpenChange={setReportOpen} vehicleId={id!} />
    </div>
  );
};

export default VehicleDetailsPage;
