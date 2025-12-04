import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { Textarea } from '@components/ui/textarea';
import { useFormContext } from 'react-hook-form';
import { DatePicker } from '@components/DatePicker/DatePicker';

const PrivateUseSection = () => {
  const form = useFormContext();

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
      <FormField
        control={form.control}
        name="financingDetails.ownerDetails"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Dane właściciela</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.startDate"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Data rozpoczęcia użyczenia</FormLabel>
            <DatePicker field={field} />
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

export default PrivateUseSection;
