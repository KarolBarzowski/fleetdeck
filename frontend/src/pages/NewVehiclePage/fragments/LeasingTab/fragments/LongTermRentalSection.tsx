import { DatePicker } from '@components/DatePicker/DatePicker';
import { Checkbox } from '@components/ui/checkbox';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { Textarea } from '@components/ui/textarea';
import { useFormContext } from 'react-hook-form';

const LongTermRentalSection = () => {
  const form = useFormContext();

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
      <FormField
        control={form.control}
        name="financingDetails.rentalCompany"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Firma wynajmująca</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.contractNumber"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Numer umowy</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.rentalPeriodStart"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-4">
            <FormLabel>Okres najmu (od)</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.rentalPeriodEnd"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-4">
            <FormLabel>Okres najmu (do)</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.mileageLimit"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-4">
            <FormLabel>Limit kilometrów</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="km" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.serviceCostsIncluded"
        render={({ field }) => (
          <FormItem className="col-span-12 flex flex-row items-center rounded-md border p-4 shadow">
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
            </FormControl>
            <div className="leading-none">
              <FormLabel>Koszty serwisowe w cenie?</FormLabel>
            </div>
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.notes"
        render={({ field }) => (
          <FormItem className="col-span-12">
            <FormLabel>Uwagi</FormLabel>
            <FormControl>
              <Textarea {...field} rows={4} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default LongTermRentalSection;
