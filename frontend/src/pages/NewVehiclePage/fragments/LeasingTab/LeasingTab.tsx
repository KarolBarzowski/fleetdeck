import { TabsContent } from '@components/ui/tabs';
import { FormTab } from '../../NewVehiclePage.utils';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { useFormContext } from 'react-hook-form';
import { RadioGroup, RadioGroupItem } from '@components/ui/radio-group';
import { vehicleOwnershipTypeLabels } from '@utils/vehicles.utils';
import LeaseSection from './fragments/LeaseSection';
import { VehicleOwnershipType } from '@enums/vehicles';
import LongTermRentalSection from './fragments/LongTermRentalSection';
import CashPurchaseSection from './fragments/CashPurchaseSection';
import LoanSection from './fragments/LoanSection';
import PrivateUseSection from './fragments/PrivateUseSection';
import OtherSection from './fragments/OtherSection';
import { Separator } from '@components/ui/separator';

const LeasingTab = ({
  setActiveTab,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<FormTab>>;
}) => {
  const form = useFormContext();

  const ownershipType = form.watch('ownershipType');

  return (
    <TabsContent value={FormTab.LEASING} className="space-y-6">
      <CardHeader>
        <CardTitle>Własność</CardTitle>
        <CardDescription>Określ formę finansowania lub nabycia pojazdu.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <FormField
          control={form.control}
          name="ownershipType"
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Forma własności</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="grid grid-cols-1 md:grid-cols-2 gap-2"
                >
                  {Object.entries(vehicleOwnershipTypeLabels).map(([value, label]) => (
                    <FormItem key={value} className="flex items-center space-y-0">
                      <FormControl>
                        <RadioGroupItem value={value} />
                      </FormControl>
                      <FormLabel className="font-normal cursor-pointer">{label}</FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Szczegóły finansowania</CardTitle>
        <CardDescription>
          Wprowadź szczegóły dotyczące finansowania lub nabycia pojazdu w zależności od wybranej
          formy własności.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {ownershipType === VehicleOwnershipType.LEASE ? (
          <LeaseSection />
        ) : ownershipType === VehicleOwnershipType.LONG_TERM_RENTAL ? (
          <LongTermRentalSection />
        ) : ownershipType === VehicleOwnershipType.CASH_PURCHASE ? (
          <CashPurchaseSection />
        ) : ownershipType === VehicleOwnershipType.LOAN ? (
          <LoanSection />
        ) : ownershipType === VehicleOwnershipType.PRIVATE_USE ? (
          <PrivateUseSection />
        ) : ownershipType === VehicleOwnershipType.OTHER ? (
          <OtherSection />
        ) : null}
      </CardContent>

      <CardContent className="space-y-6">
        <div className="w-full flex justify-end gap-4">
          <Button type="button" variant="ghost" onClick={() => setActiveTab(FormTab.ASSIGNMENT)}>
            <ArrowLeft />
            Przypisanie
          </Button>
          <Button type="button" onClick={() => setActiveTab(FormTab.INSURANCE)}>
            Ubezpieczenie
            <ArrowRight />
          </Button>
        </div>
      </CardContent>
    </TabsContent>
  );
};

export default LeasingTab;
