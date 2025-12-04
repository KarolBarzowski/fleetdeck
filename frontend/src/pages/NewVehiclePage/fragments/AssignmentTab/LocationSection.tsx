import { Button } from '@components/ui/button';
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@components/ui/command';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { cn } from '@lib/utils';
import { useGetLocationsQuery } from '@store/services/locationsService';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useToggle } from 'usehooks-ts';
import LocationFormModal from './LocationFormModal';
import { Separator } from '@components/ui/separator';
import { ILocation } from 'locations-types';

export default function LocationSection() {
  const [open, setOpen] = useState(false);
  const [isCreateModalOpen, toggleIsCreateModalOpen] = useToggle(false);

  const form = useFormContext();
  const { data: locations = [] } = useGetLocationsQuery();

  const handleSelect = (locationId: string | null) => {
    form.setValue('locationId', locationId);
    setOpen(false);
  };

  const handleCreate = () => {
    toggleIsCreateModalOpen();
  };

  const selectedLocation = locations.find((location) => location.id === form.watch('locationId'));

  return (
    <>
      <div className="grid grid-cols-12 gap-4">
        <FormField
          control={form.control}
          name="locationId"
          render={({ field }) => (
            <FormItem className="col-span-12 lg:col-span-4">
              <FormLabel>Lokalizacja</FormLabel>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      className={cn('justify-between', !field.value && 'text-muted-foreground')}
                    >
                      {selectedLocation ? selectedLocation.name : 'Nie wybrano'}
                      <ChevronsUpDown className="opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="p-0">
                  <Command>
                    <CommandInput placeholder="Szukaj..." className="h-9" />
                    <CommandList>
                      <CommandGroup>
                        <CommandItem
                          onSelect={() => handleSelect(null)}
                          className="flex flex-row items-start text-muted-foreground"
                          value="nie wybrano"
                        >
                          Nie wybrano
                        </CommandItem>
                        <Separator className="my-1" />
                        {locations.map((location: ILocation) => {
                          const searchableValue = `${location.name} ${location.address || ''} ${
                            location.postalCode || ''
                          } ${location.city || ''}`.toLowerCase();

                          return (
                            <CommandItem
                              value={searchableValue}
                              key={location.id}
                              onSelect={() => handleSelect(location.id)}
                              className="flex flex-row items-start gap-0.5"
                            >
                              <div className="flex flex-col">
                                <span className="font-medium">{location.name}</span>
                                {(location.postalCode || location.city || location.address) && (
                                  <span className="text-xs text-muted-foreground">
                                    {location.address && location.address}
                                    {location.postalCode || location.city ? ', ' : ''}
                                    {[location.postalCode, location.city].filter(Boolean).join(' ')}
                                  </span>
                                )}
                              </div>
                              <Check
                                className={cn(
                                  'ml-auto self-center',
                                  location.id === field.value ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                            </CommandItem>
                          );
                        })}
                        <Separator className="my-1" />
                        <CommandItem onSelect={handleCreate} value="dodaj lokalizację">
                          <Plus className="mr-2 h-4 w-4" />
                          Dodaj lokalizację
                        </CommandItem>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <LocationFormModal
        isOpen={isCreateModalOpen}
        toggleOpen={toggleIsCreateModalOpen}
        handleSelect={handleSelect}
      />
    </>
  );
}
