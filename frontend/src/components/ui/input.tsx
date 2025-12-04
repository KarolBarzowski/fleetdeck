import * as React from 'react';
import { cn } from '@lib/utils';

interface InputProps extends React.ComponentProps<'input'> {
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
}

function Input({
  className,
  type,
  startAdornment,
  endAdornment,
  onChange,
  value,
  ...props
}: InputProps) {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;

    if (type === 'number') {
      const numericValue = inputValue === '' ? undefined : parseFloat(inputValue);

      if (onChange) {
        onChange({
          ...event,
          target: {
            ...event.target,
            value: numericValue as any,
          },
        });
      }
    } else {
      onChange?.(event);
    }
  };

  return (
    <div className="relative w-full">
      {startAdornment && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">
          {startAdornment}
        </span>
      )}
      <input
        type={type}
        data-slot="input"
        className={cn(
          'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
          'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
          startAdornment && 'pl-9',
          endAdornment && 'pr-9',
          className
        )}
        onChange={handleChange}
        value={value === undefined || value === null ? '' : value}
        {...props}
      />
      {endAdornment && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
          {endAdornment}
        </span>
      )}
    </div>
  );
}

export { Input };
