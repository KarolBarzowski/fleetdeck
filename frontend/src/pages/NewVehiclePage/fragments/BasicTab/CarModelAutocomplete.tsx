import { Button } from '@components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@components/ui/command';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { cn } from '@lib/utils';
import { getModels } from 'car-info';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { Separator } from '@components/ui/separator';

export default function CarModelAutocomplete() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const form = useFormContext();
  const make = form.watch('make') as string;

  const predefinedModels = useMemo(() => {
    return getModels(make);
  }, [make]);

  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    setInput('');
    setOptions(predefinedModels);
  }, [make, predefinedModels, form]);

  const isDisabled = !make;

  const inputNormalized = input.trim().toLowerCase();
  const match = options.find((o) => o.toLowerCase() === inputNormalized);
  const showCreate = input.length > 0 && !match;

  const handleSelect = (vehicleModel: string | null) => {
    if (vehicleModel && !options.includes(vehicleModel)) {
      setOptions((prev) => [...prev, vehicleModel]);
    }
    form.setValue('vehicleModel', vehicleModel);
    form.trigger('vehicleModel');
    setOpen(false);
    setInput('');
  };

  const currentSelectedModelName = form.watch('vehicleModel');

  return (
    <FormField
      control={form.control}
      name="vehicleModel"
      render={({ field }) => (
        <FormItem className="col-span-12 lg:col-span-4">
          <FormLabel required>Model</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  disabled={isDisabled}
                  className={cn('justify-between', !field.value && 'text-muted-foreground')}
                >
                  {isDisabled
                    ? 'Najpierw wybierz markę'
                    : currentSelectedModelName
                    ? options.find((modelItem) => modelItem === currentSelectedModelName) ||
                      currentSelectedModelName
                    : 'Wybierz model'}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="p-0">
              <Command>
                <CommandInput
                  placeholder="Szukaj lub dodaj..."
                  className="h-9"
                  value={input}
                  onValueChange={setInput}
                />
                <CommandList>
                  <CommandGroup>
                    {showCreate && (
                      <>
                        <CommandItem value={input} onSelect={() => handleSelect(input)}>
                          Dodaj model: <strong>{input}</strong>
                        </CommandItem>
                        <Separator className="my-1" />
                      </>
                    )}
                    {options
                      .filter((modelItem) => modelItem.toLowerCase().includes(inputNormalized))
                      .map((modelItem) => (
                        <CommandItem
                          value={modelItem}
                          key={modelItem}
                          onSelect={() => handleSelect(modelItem)}
                        >
                          {modelItem}
                          <Check
                            className={cn(
                              'ml-auto',
                              modelItem === currentSelectedModelName ? 'opacity-100' : 'opacity-0'
                            )}
                          />
                        </CommandItem>
                      ))}
                  </CommandGroup>
                  <CommandEmpty>Nie znaleziono</CommandEmpty>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
