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
import { RadioGroup, RadioGroupItem } from '@components/ui/radio-group';
import { cn } from '@lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useGetEmployeesQuery } from '@store/services/employeesService';
import UserAvatar from '@components/UserAvatar/UserAvatar';
import { Separator } from '@components/ui/separator';
import { getEmployeeFullName } from '@utils/employee.utils';
import { UsageType } from '@enums/vehicles';

export default function VehicleUsageSection() {
  const [open, setOpen] = useState(false);
  const form = useFormContext();

  const { data: employees = [] } = useGetEmployeesQuery();

  const usageType = form.watch('usageType');

  const handleSelect = (driverId: string | null) => {
    form.setValue('assignedDriverId', driverId);
    setOpen(false);
  };

  const selectedDriver = employees.find(
    (employee) => employee.id === form.watch('assignedDriverId')
  );

  return (
    <>
      <div className="grid grid-cols-12 gap-x-4 gap-y-6">
        <FormField
          control={form.control}
          name="usageType"
          render={({ field }) => (
            <FormItem className="col-span-12">
              <FormLabel required>Sposób użytkowania pojazdu</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="flex flex-col"
                >
                  <FormItem className="flex items-center">
                    <FormControl>
                      <RadioGroupItem value={UsageType.SHARED} />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Kluczykowy (dostępny dla wszystkich)
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center">
                    <FormControl>
                      <RadioGroupItem value={UsageType.ASSIGNED} />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Przypisany do pracownika
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center">
                    <FormControl>
                      <RadioGroupItem value={UsageType.PRIVATE} />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Użytek prywatny (np. właściciela, użyczenie)
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {(usageType === UsageType.ASSIGNED || usageType === UsageType.PRIVATE) && (
          <FormField
            control={form.control}
            name="assignedDriverId"
            render={({ field }) => (
              <FormItem className="col-span-12 lg:col-span-6">
                <FormLabel required>Przypisz do</FormLabel>
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn('justify-between', !field.value && 'text-muted-foreground')}
                      >
                        {selectedDriver
                          ? getEmployeeFullName(selectedDriver)
                          : 'Wybierz pracownika...'}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                    <Command>
                      <CommandInput placeholder="Szukaj pracownika..." />
                      <CommandList>
                        <CommandGroup>
                          <CommandItem
                            onSelect={() => handleSelect(null)}
                            className="flex flex-row items-start gap-0.5"
                            value="nie przypisano"
                          >
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                              <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="text-muted-foreground">Nie przypisano</span>
                              </div>
                            </div>
                          </CommandItem>
                          <Separator className="my-1" />
                          {employees.map((employee) => {
                            const fullName = getEmployeeFullName(employee);
                            const email = employee.emails?.[0]?.value || '';
                            const searchableValue = `${fullName} ${email}`.toLowerCase();

                            return (
                              <CommandItem
                                value={searchableValue}
                                key={employee.id}
                                onSelect={() => handleSelect(employee.id)}
                                className="flex flex-row items-start gap-0.5"
                              >
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                  <UserAvatar user={employee} />
                                  <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{fullName}</span>
                                    <span className="truncate text-xs">{email}</span>
                                  </div>
                                </div>
                                <Check
                                  className={cn(
                                    'ml-auto self-center',
                                    employee.id === field.value ? 'opacity-100' : 'opacity-0'
                                  )}
                                />
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>
    </>
  );
}
