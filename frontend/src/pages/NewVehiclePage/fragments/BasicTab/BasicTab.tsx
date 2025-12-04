import { TabsContent } from '@components/ui/tabs';
import { FormTab } from '../../NewVehiclePage.utils';
import { CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import CarMakeAutocomplete from './CarMakeAutocomplete';
import CarModelAutocomplete from './CarModelAutocomplete';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Input } from '@components/ui/input';
import { useFormContext } from 'react-hook-form';
import { Separator } from '@components/ui/separator';
import { useVinDecoder } from '@pages/NewVehiclePage/NewVehiclePage.hooks';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import {
  EuroEmissionStandard,
  FuelType,
  TransmissionType,
  VehicleStatus,
  VehicleType,
} from '@enums/vehicles';
import { Badge } from '@components/ui/badge';
import {
  euroEmissionStandardLabels,
  fuelTypeLabels,
  statusLabels,
  statusStyles,
  transmissionTypeLabels,
  vehicleTypeLabels,
} from '@utils/vehicles.utils';
import { ToggleGroup, ToggleGroupItem } from '@components/ui/toggle-group';
import { Button } from '@components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Textarea } from '@components/ui/textarea';
import PhotosManagerFM from './PhotosManagerFM';

const BasicTab = ({
  setActiveTab,
}: {
  setActiveTab: React.Dispatch<React.SetStateAction<FormTab>>;
}) => {
  const form = useFormContext();

  useVinDecoder();

  return (
    <TabsContent value={FormTab.BASIC} className="space-y-6">
      <CardHeader>
        <CardTitle>Podstawowe dane</CardTitle>
        <CardDescription>
          Wprowadź podstawowe informacje o pojeździe, takie jak numer VIN, status, typ pojazdu,
          marka i model.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-12 gap-4">
          <FormField
            control={form.control}
            name="vin"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-8">
                <FormLabel required>VIN</FormLabel>
                <FormControl>
                  <Input
                    placeholder=""
                    maxLength={17}
                    {...field}
                    value={field.value?.toUpperCase() || ''}
                    onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel required>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl className="w-full">
                    <SelectTrigger>
                      {field.value ? (
                        <Badge className={statusStyles[field.value as VehicleStatus] ?? ''}>
                          {statusLabels[field.value as VehicleStatus]}
                        </Badge>
                      ) : (
                        <SelectValue placeholder="Wybierz" />
                      )}
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(VehicleStatus).map((status) => (
                      <SelectItem key={status} value={status}>
                        <Badge className={statusStyles[status] ?? ''}>{statusLabels[status]}</Badge>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Separator />
        <div className="grid grid-cols-12 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel required>Typ pojazdu</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl className="w-full">
                    <SelectTrigger>
                      {field.value ? (
                        <span className="text-foreground">
                          {vehicleTypeLabels[field.value as VehicleType] || field.value}
                        </span>
                      ) : (
                        <SelectValue placeholder="Wybierz" />
                      )}
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(VehicleType).map((type) => (
                      <SelectItem key={type} value={type}>
                        {vehicleTypeLabels[type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <CarMakeAutocomplete />
          <CarModelAutocomplete />
        </div>
        <div className="grid grid-cols-12 gap-4">
          <FormField
            control={form.control}
            name="licensePlate"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel required>Numer rejestracyjny</FormLabel>
                <FormControl>
                  <Input
                    placeholder=""
                    {...field}
                    value={field.value?.toUpperCase() || ''}
                    onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="year"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel required>Rok produkcji</FormLabel>
                <FormControl>
                  <Input
                    placeholder=""
                    max={new Date().getFullYear() + 1}
                    type="number"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="seatingCapacity"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel required>Liczba miejsc</FormLabel>
                <FormControl>
                  <Input placeholder="" type="number" {...field} min={1} max={100} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Dane techniczne</CardTitle>
        <CardDescription>
          Uzupełnij dane techniczne pojazdu, które są istotne do zarządzania flotą i eksploatacją.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-12 gap-4">
          <FormField
            control={form.control}
            name="fuelType"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel>Rodzaj paliwa</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl className="w-full">
                    <SelectTrigger>
                      {field.value ? (
                        <span className="text-foreground">
                          {fuelTypeLabels[field.value as FuelType] || field.value}
                        </span>
                      ) : (
                        <SelectValue placeholder="Wybierz" />
                      )}
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(FuelType).map((type) => (
                      <SelectItem key={type} value={type}>
                        {fuelTypeLabels[type]}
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
            name="euroEmissionStandard"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel>Emisje spalin</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl className="w-full">
                    <SelectTrigger>
                      {field.value ? (
                        <span className="text-foreground">
                          {euroEmissionStandardLabels[field.value as EuroEmissionStandard] ||
                            field.value}
                        </span>
                      ) : (
                        <SelectValue placeholder="Wybierz" />
                      )}
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(EuroEmissionStandard).map((type) => (
                      <SelectItem key={type} value={type}>
                        {euroEmissionStandardLabels[type]}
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
            name="mileage"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-4">
                <FormLabel>Przebieg</FormLabel>
                <FormControl>
                  <Input placeholder="" type="number" endAdornment="km" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-12 gap-4">
          <FormField
            control={form.control}
            name="transmission"
            render={({ field }) => (
              <FormItem className="col-span-12">
                <FormLabel>Skrzynia biegów</FormLabel>
                <ToggleGroup
                  type="single"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="w-full"
                  variant="outline"
                >
                  {Object.values(TransmissionType).map((type) => (
                    <ToggleGroupItem key={type} value={type} aria-label={type} className="w-full">
                      {transmissionTypeLabels[type]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Zdjęcia</CardTitle>
        <CardDescription>
          Maksymalnie 8 zdjęć. Pierwsze to <strong>główne</strong>. Przeciągaj, aby zmieniać
          kolejność.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <PhotosManagerFM />
      </CardContent>
      <Separator />
      <CardHeader>
        <CardTitle>Dodatkowe informacje</CardTitle>
        <CardDescription>
          Wprowadź dodatkowe informacje lub uwagi dotyczące pojazdu, które mogą być istotne dla
          zarządzania flotą.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-12 gap-x-4 gap-y-6">
          <FormField
            control={form.control}
            name="notes"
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
      </CardContent>
      <CardContent className="space-y-6">
        <div className="w-full flex justify-end gap-4">
          <Button type="button" onClick={() => setActiveTab(FormTab.ASSIGNMENT)}>
            Przypisanie
            <ArrowRight />
          </Button>
        </div>
      </CardContent>
    </TabsContent>
  );
};

export default BasicTab;
