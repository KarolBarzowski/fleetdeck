import { TabsContent } from '@components/ui/tabs';
import { FormTab } from '../../NewVehiclePage.utils';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import LocationSection from './LocationSection';
import { Separator } from '@components/ui/separator';
import VehicleUsageSection from './VehicleUsageSection';
import DepartmentSection from './DepartmentSection';

const AssignmentTab = ({
  setActiveTab,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<FormTab>>;
}) => {
  return (
    <TabsContent value={FormTab.ASSIGNMENT} className="space-y-6">
      <CardHeader>
        <CardTitle>Lokalizacja</CardTitle>
        <CardDescription>
          Wybierz miejsce, gdzie znajduje się pojazd lub jest używany.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <LocationSection />
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Przypisanie</CardTitle>
        <CardDescription>
          Wskaż osobę przypisaną do prowadzenia pojazdu. Jeśli nie wybierzesz kierowcy, pojazd
          będzie dostępny do wynajęcia dla wszystkich.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <VehicleUsageSection />
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Dział</CardTitle>
        <CardDescription>
          Określ jednostkę organizacyjną firmy, do której należy pojazd.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <DepartmentSection />
        <div className="w-full flex justify-end gap-4">
          <Button type="button" variant="ghost" onClick={() => setActiveTab(FormTab.BASIC)}>
            <ArrowLeft />
            Podstawowe dane
          </Button>
          <Button type="button" onClick={() => setActiveTab(FormTab.LEASING)}>
            Własność
            <ArrowRight />
          </Button>
        </div>
      </CardContent>
    </TabsContent>
  );
};

export default AssignmentTab;
