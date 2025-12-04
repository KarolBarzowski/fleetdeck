import PageTitle from '@components/PageTitle';
import { Button } from '@components/ui/button';
import { AppRoutes } from '@enums/routes';
import { Plus, Download } from 'lucide-react';
import { useNavigate } from 'react-router';
import VehiclesTable from './fragments/VehiclesTable';
import { useGetVehiclesQuery } from '@store/services/vehiclesService';
import { exportVehiclesToCSV } from './utils/exportVehiclesToCSV';

const VehiclesManagementPage = () => {
  const navigate = useNavigate();
  const { data: vehicles = [] } = useGetVehiclesQuery();

  const handleExportCSV = () => {
    exportVehiclesToCSV(vehicles);
  };

  return (
    <div className="space-y-6">
      <PageTitle
        title="Zarządzanie flotą"
        actions={
          <div className="flex items-center gap-2">
            <Button onClick={handleExportCSV} variant="outline" icon={<Download />}>
              Eksportuj do CSV
            </Button>
            <Button onClick={() => navigate(AppRoutes.NewVehicle)} icon={<Plus />}>
              Nowy pojazd
            </Button>
          </div>
        }
      />
      <VehiclesTable />
    </div>
  );
};

export default VehiclesManagementPage;
