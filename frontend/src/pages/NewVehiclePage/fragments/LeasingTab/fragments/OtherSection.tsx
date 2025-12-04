import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Textarea } from '@components/ui/textarea';
import { useFormContext } from 'react-hook-form';

const OtherSection = () => {
  const form = useFormContext();

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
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

export default OtherSection;
