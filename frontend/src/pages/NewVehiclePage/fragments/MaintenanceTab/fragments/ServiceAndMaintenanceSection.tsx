import { useFormContext, useFieldArray } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { Textarea } from '@components/ui/textarea';
import { DatePicker } from '@components/DatePicker/DatePicker';
import { Button } from '@components/ui/button';
import { Separator } from '@components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import { Trash2, PlusCircle } from 'lucide-react';
import { maintenanceRecordTypeLabels } from '@utils/vehicles.utils';
import { MaintenanceType } from '@enums/vehicles';

const MaintenanceRecordForm = ({
  index,
  fieldNamePrefix,
}: {
  index: number;
  fieldNamePrefix: string;
}) => {
  const form = useFormContext();

  return (
    <>
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.name`}
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel required>Nazwa</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.type`}
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel required>Typ konserwacji</FormLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <FormControl className="w-full">
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz typ..." />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {Object.values(MaintenanceType).map((type) => (
                  <SelectItem key={type} value={type}>
                    {maintenanceRecordTypeLabels[type]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.date`}
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Data wykonania</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.mileage`}
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Przebieg (km)</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="km" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.cost`}
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Koszt (zł)</FormLabel>
            <FormControl>
              <Input type="number" endAdornment="zł" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.nextMaintenanceDate`}
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-6">
            <FormLabel>Planowana data kolejnej konserwacji</FormLabel>
            <DatePicker field={field} />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={`${fieldNamePrefix}.${index}.description`}
        render={({ field }) => (
          <FormItem className="col-span-12">
            <FormLabel>Opis / Uwagi</FormLabel>
            <FormControl>
              <Textarea {...field} rows={3} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

const ServiceAndMaintenanceSection = () => {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'maintenanceRecords',
  });

  return (
    <div className="grid grid-cols-12 gap-x-4 gap-y-6">
      {fields.map((field, index) => (
        <div key={field.id} className="col-span-12">
          <div className="grid grid-cols-12 gap-x-4 gap-y-6 p-4 border rounded-md shadow-sm bg-background/50">
            <MaintenanceRecordForm index={index} fieldNamePrefix="maintenanceRecords" />
            <Button
              type="button"
              variant="destructive"
              onClick={() => remove(index)}
              title="Usuń wpis serwisowy"
              className="w-full col-span-12 lg:col-span-2"
            >
              <Trash2 />
              Usuń wpis
            </Button>
          </div>
          {index < fields.length - 1 && <Separator className="mt-6" />}
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => append({})}
        className="col-span-12 lg:col-span-4"
      >
        <PlusCircle className="h-4 w-4" />
        Dodaj wpis serwisowy
      </Button>
    </div>
  );
};

export default ServiceAndMaintenanceSection;
