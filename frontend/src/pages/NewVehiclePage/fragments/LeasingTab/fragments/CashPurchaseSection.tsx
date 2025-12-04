import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { useFormContext } from 'react-hook-form';
import { DatePicker } from '@components/DatePicker/DatePicker';
import { Textarea } from '@components/ui/textarea';

const CashPurchaseSection = () => {
  const form = useFormContext();

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
      <FormField
        control={form.control}
        name="financingDetails.purchaseDate"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Data zakupu</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.purchaseValue"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Wartość zakupu</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="zł" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.financingSource"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-12">
            <FormLabel>Źródło finansowania (np. środki własne / dotacja)</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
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

export default CashPurchaseSection;
