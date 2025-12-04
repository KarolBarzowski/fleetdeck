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
import { getMakes } from 'car-info';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useFormContext } from 'react-hook-form';
import { Separator } from '@components/ui/separator';

export default function CarMakeAutocomplete() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');

  const form = useFormContext();

  const predefinedMakes = useMemo(() => getMakes(), []);

  const [options, setOptions] = useState<string[]>(predefinedMakes);

  const inputNormalized = input.trim().toLowerCase();
  const match = options.find((o) => o.toLowerCase() === inputNormalized);
  const showCreate = input.length > 0 && !match;

  const handleSelect = (make: string | null) => {
    if (make && !options.includes(make)) {
      setOptions((prev) => [...prev, make]);
    }
    form.setValue('make', make);
    form.trigger('make');
    setOpen(false);
    setInput('');
  };

  const currentSelectedMakeName = form.watch('make');

  return (
    <FormField
      control={form.control}
      name="make"
      render={({ field }) => (
        <FormItem className="col-span-12 lg:col-span-4">
          <FormLabel required>Marka</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn('justify-between', !field.value && 'text-muted-foreground')}
                >
                  {currentSelectedMakeName
                    ? options.find((makeItem) => makeItem === currentSelectedMakeName) ||
                      currentSelectedMakeName
                    : 'Wybierz markę'}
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
                          Dodaj markę: <strong>{input}</strong>
                        </CommandItem>
                        <Separator className="my-1" />
                      </>
                    )}
                    {options
                      .filter((makeItem) => makeItem.toLowerCase().includes(inputNormalized))
                      .map((makeItem) => (
                        <CommandItem
                          value={makeItem}
                          key={makeItem}
                          onSelect={() => handleSelect(makeItem)}
                        >
                          {makeItem}
                          <Check
                            className={cn(
                              'ml-auto',
                              makeItem === currentSelectedMakeName ? 'opacity-100' : 'opacity-0'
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
