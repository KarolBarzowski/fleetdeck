import { TabsContent } from '@components/ui/tabs';
import { FormTab } from '../../NewVehiclePage.utils';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import ServiceAndMaintenanceSection from './fragments/ServiceAndMaintenanceSection';
import { Button } from '@components/ui/button';
import { AlertTriangle, ArrowLeft, Save } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

const MaintenanceTab = ({
  setActiveTab,
  isLoading,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<FormTab>>;
  isLoading: boolean;
}) => {
  const form = useFormContext();

  return (
    <TabsContent value={FormTab.SERVICE} className="space-y-6">
      <CardHeader>
        <CardTitle>Serwis i konserwacja</CardTitle>
        <CardDescription>
          Podaj daty przeglądów technicznych i inne szczegóły dotyczące serwisowania.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <ServiceAndMaintenanceSection />
      </CardContent>
      <CardContent className="space-y-6">
        <div className="w-full flex justify-end gap-4">
          <Button type="button" variant="ghost" onClick={() => setActiveTab(FormTab.INSURANCE)}>
            <ArrowLeft />
            Ubezpieczenie
          </Button>
          <Button
            isLoading={isLoading}
            type="submit"
            icon={
              !form.formState.isValid && form.formState.isSubmitted ? <AlertTriangle /> : <Save />
            }
            disabled={!form.formState.isValid && form.formState.isSubmitted}
            variant={
              !form.formState.isValid && form.formState.isSubmitted ? 'destructive' : 'default'
            }
          >
            {!form.formState.isValid && form.formState.isSubmitted
              ? 'Uzupełnij wymagane pola aby zapisać'
              : 'Zapisz'}
          </Button>
        </div>
      </CardContent>
    </TabsContent>
  );
};

export default MaintenanceTab;
