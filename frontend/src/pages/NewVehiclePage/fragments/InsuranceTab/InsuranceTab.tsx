import { TabsContent } from '@components/ui/tabs';
import { FormTab } from '../../NewVehiclePage.utils';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import InsuranceSection from './fragments/InsuranceSection';
import { Button } from '@components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const InsuranceTab = ({
  setActiveTab,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<FormTab>>;
}) => {
  return (
    <TabsContent value={FormTab.INSURANCE} className="space-y-6">
      <CardHeader>
        <CardTitle>Ubezpieczenie</CardTitle>
        <CardDescription>Wprowadź informacje o polisie ubezpieczeniowej pojazdu.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <InsuranceSection />
      </CardContent>
      <CardContent className="space-y-6">
        <div className="w-full flex justify-end gap-4">
          <Button type="button" variant="ghost" onClick={() => setActiveTab(FormTab.LEASING)}>
            <ArrowLeft />
            Własność
          </Button>
          <Button type="button" onClick={() => setActiveTab(FormTab.SERVICE)}>
            Serwis
            <ArrowRight />
          </Button>
        </div>
      </CardContent>
    </TabsContent>
  );
};

export default InsuranceTab;
