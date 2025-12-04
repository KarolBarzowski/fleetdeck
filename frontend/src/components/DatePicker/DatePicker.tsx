import * as React from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';

import { Button } from '@components/ui/button';
import { Calendar } from '@components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import { FormControl } from '@components/ui/form';
import { ControllerRenderProps } from 'react-hook-form';
import { cn } from '@lib/utils';

interface DatePickerProps {
  field: ControllerRenderProps<any, any>;
}

export const DatePicker: React.FC<DatePickerProps> = ({ field }) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <FormControl>
          <Button
            variant={'outline'}
            className={cn(
              'w-full pl-3 text-left font-normal',
              !field.value && 'text-muted-foreground'
            )}
          >
            {field.value ? format(field.value, 'PPP', { locale: pl }) : <span>Wybierz datę</span>}
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={field.value || undefined}
          onSelect={field.onChange}
          initialFocus
          locale={pl}
        />
      </PopoverContent>
    </Popover>
  );
};
