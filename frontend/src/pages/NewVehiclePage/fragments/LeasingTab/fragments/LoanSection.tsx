import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { useFormContext } from 'react-hook-form';
import { DatePicker } from '@components/DatePicker/DatePicker';
import { Textarea } from '@components/ui/textarea';

const LoanSection = () => {
  const form = useFormContext();

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
      <FormField
        control={form.control}
        name="financingDetails.bankName"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Bank / kredytodawca</FormLabel>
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
        name="financingDetails.numberOfInstallments"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Liczba rat</FormLabel>
            <FormControl>
              <Input type="number" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.monthlyInstallment"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Rata miesięczna</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="zł" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="financingDetails.creditAmount"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Kwota kredytu</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="zł" {...field} />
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

export default LoanSection;
