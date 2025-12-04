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
import { Separator } from '@components/ui/separator';
import { cn } from '@lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
} from '@store/services/departmentsService';
import { IDepartment } from 'departments-types';

export default function DepartmentSection() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const form = useFormContext();

  const { data: departments, isLoading, isError } = useGetDepartmentsQuery();
  const [createDepartment] = useCreateDepartmentMutation();

  const [options, setOptions] = useState<IDepartment[]>([]);

  useEffect(() => {
    if (departments) {
      setOptions(departments);
    }
  }, [departments]);

  const inputNormalized = input.trim().toLowerCase();
  const matchByName = options.find((o) => o.name.toLowerCase() === inputNormalized);
  const showCreate = input.length > 0 && !matchByName;

  const handleSelect = async (selectedDepartmentId: string | null) => {
    if (selectedDepartmentId) {
      const existingDepartment = options.find((o) => o.id === selectedDepartmentId);

      if (!existingDepartment && showCreate) {
        try {
          const newDepartment = await createDepartment({ name: input }).unwrap();
          form.setValue('departmentId', newDepartment.id);
        } catch (error) {
          console.error('Failed to create department:', error);
        }
      } else if (existingDepartment) {
        form.setValue('departmentId', existingDepartment.id);
      }
    } else {
      form.setValue('departmentId', null);
    }

    setOpen(false);
    setInput('');
  };

  const selectedDepartment = options.find((dept) => dept.id === form.watch('departmentId'));

  if (isLoading) return <div>Ładowanie działów...</div>;
  if (isError) return <div>Błąd ładowania działów.</div>;

  return (
    <div className="grid grid-cols-12 gap-4">
      <FormField
        control={form.control}
        name="departmentId"
        render={({ field }) => (
          <FormItem className="col-span-12 lg:col-span-4">
            <FormLabel>MPK (Dział)</FormLabel>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn('justify-between', !field.value && 'text-muted-foreground')}
                  >
                    {selectedDepartment ? selectedDepartment.name : 'Nie wybrano'}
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
                      <CommandItem onSelect={() => handleSelect(null)} value="Nie wybrano">
                        <span className="text-muted-foreground">Nie wybrano</span>
                      </CommandItem>
                      <Separator className="my-1" />

                      {showCreate && (
                        <>
                          <CommandItem value={input} onSelect={() => handleSelect(input)}>
                            Dodaj: <strong>{input}</strong>
                          </CommandItem>
                          <Separator className="my-1" />
                        </>
                      )}

                      <CommandEmpty>Brak wyników</CommandEmpty>
                      {options
                        .filter((department) =>
                          department.name.toLowerCase().includes(inputNormalized)
                        )
                        .map((department) => (
                          <CommandItem
                            key={department.id}
                            value={department.name}
                            onSelect={() => handleSelect(department.id)}
                          >
                            {department.name}
                            <Check
                              className={cn(
                                'ml-auto',
                                department.id === field.value ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                          </CommandItem>
                        ))}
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
  );
}
