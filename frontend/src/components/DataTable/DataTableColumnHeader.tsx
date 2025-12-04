import { Column } from '@tanstack/react-table';
import { Button } from '@components/ui/button';
import { cn } from '@lib/utils';
import { ChevronDown, ChevronsUpDown, ChevronUp, Funnel } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@components/ui/dropdown-menu';
import { Input } from '@components/ui/input';

interface DataTableColumnHeaderProps<TData, TValue> extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort() && !column.getCanFilter()) {
    return <div className={cn(className)}>{title}</div>;
  }

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="-ml-3 h-8 data-[state=open]:bg-accent group">
            <span>{title}</span>
            {column.getCanSort() &&
              (column.getIsSorted() === 'desc' ? (
                <ChevronDown className="ml-2 h-4 w-4" />
              ) : column.getIsSorted() === 'asc' ? (
                <ChevronUp className="ml-2 h-4 w-4" />
              ) : (
                <>
                  <ChevronsUpDown
                    className={cn('ml-2 h-4 w-4 transition-opacity group-hover:opacity-100', {
                      'opacity-0': !column.getIsSorted(),
                    })}
                  />
                </>
              ))}
            {column.getCanFilter() && (
              <Funnel
                className={cn('ml-2 h-4 w-4 transition-opacity opacity-100', {
                  'opacity-0': !column.getFilterValue(),
                })}
              />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {column.getCanSort() && (
            <>
              <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
                <ChevronUp className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Rosnąco
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
                <ChevronDown className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Malejąco
              </DropdownMenuItem>
            </>
          )}
          {column.getIsSorted() && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => column.clearSorting()}>
                <ChevronsUpDown className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" />
                Wyczyść sortowanie
              </DropdownMenuItem>
            </>
          )}
          {column.getCanSort() && column.getCanFilter() && <DropdownMenuSeparator />}
          {column.getCanFilter() && (
            <>
              <div className="p-2">
                <Input
                  placeholder={`Filtruj ${title.toLowerCase()}...`}
                  value={(column.getFilterValue() as string) ?? ''}
                  onChange={(event) => column.setFilterValue(event.target.value)}
                  className="h-8 text-sm"
                />
              </div>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
