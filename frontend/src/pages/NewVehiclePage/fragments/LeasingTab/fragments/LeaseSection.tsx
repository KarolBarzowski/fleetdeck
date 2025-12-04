import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { useFormContext } from 'react-hook-form';
import { DatePicker } from '@components/DatePicker/DatePicker';
import { Textarea } from '@components/ui/textarea';

const LeaseSection = () => {
  const form = useFormContext();

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
      <FormField
        control={form.control}
        name="financingDetails.leasingCompanyName"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Nazwa leasingodawcy</FormLabel>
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
        name="financingDetails.startDate"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Data rozpoczęcia</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.endDate"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Data zakończenia</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.buyoutValue"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-4">
            <FormLabel>Wartość wykupu</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="zł" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.monthlyInstallment"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-4">
            <FormLabel>Miesięczna rata</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="zł" {...field} />
            </FormControl>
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

export default LeaseSection;
