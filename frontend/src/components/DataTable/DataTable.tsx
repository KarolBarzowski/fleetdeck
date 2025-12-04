import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
  ColumnPinningState,
  Row,
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@components/ui/table';
import { useEffect, useState } from 'react';
import { DataTablePagination } from './DataTablePagination';
import { Input } from '@components/ui/input';
import { cn } from '@lib/utils';
import { DataTableColumnToggle } from './DataTableColumnToggle';
import { LocalStorageKeys } from '@enums/localStorage';
import { Card, CardContent } from '@components/ui/card';
import { FolderOpen } from 'lucide-react';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  showColumnVisibilityToggle?: boolean;
  showGlobalFilter?: boolean;
  localStorageKey?: LocalStorageKeys;
  initialColumnPinning?: ColumnPinningState;
  onRowClick?: (rowData: Row<TData>) => void;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  showColumnVisibilityToggle = false,
  showGlobalFilter = true,
  localStorageKey,
  initialColumnPinning = {},
  onRowClick,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(() => {
    if (localStorageKey) {
      try {
        const storedVisibility = localStorage.getItem(localStorageKey);
        return storedVisibility ? JSON.parse(storedVisibility) : {};
      } catch (_e) {
        return {};
      }
    }
    return {};
  });
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(initialColumnPinning);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      columnVisibility,
      columnPinning,
    },
  });

  useEffect(() => {
    if (localStorageKey) {
      localStorage.setItem(localStorageKey, JSON.stringify(table.getState().columnVisibility));
    }
  }, [columnVisibility, localStorageKey, table]);

  const showPagination = table.getCoreRowModel().rows.length > 10;

  const showHeader =
    (showGlobalFilter && table.getCoreRowModel().rows.length > 1) || showColumnVisibilityToggle;

  const hasActiveFilters = globalFilter !== '' || columnFilters.length > 0;

  if (!hasActiveFilters && table.getCoreRowModel().rows.length === 0) {
    return (
      <Card className="border-dashed border-2 border-muted">
        <CardContent className="flex flex-col items-center justify-center text-center">
          <FolderOpen className="h-12 w-12 text-muted-foreground mb-6" />
          <h3 className="text-lg font-semibold">Brak danych do wyświetlenia</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Wygląda na to, że nie dodano jeszcze żadnych rekordów. Gdy pojawią się dane, zobaczysz
            je tutaj.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex items-center justify-between">
          {showGlobalFilter && table.getCoreRowModel().rows.length > 1 && (
            <Input
              placeholder="Szukaj..."
              value={globalFilter ?? ''}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="max-w-sm"
            />
          )}

          {showColumnVisibilityToggle && (
            <div className={`${showGlobalFilter ? 'ml-auto' : ''}`}>
              <DataTableColumnToggle table={table} />
            </div>
          )}
        </div>
      )}

      <div className="rounded-md border overflow-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const isPinnedLeft = header.column.getIsPinned() === 'left';
                  const isPinnedRight = header.column.getIsPinned() === 'right';

                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        (header.column.columnDef.meta as any)?.align === 'right'
                          ? 'text-right'
                          : '',
                        (isPinnedLeft || isPinnedRight) && 'sticky bg-card z-10',
                        isPinnedLeft && 'left-0',
                        isPinnedRight && 'right-0',
                        isPinnedLeft &&
                          'after:absolute after:right-0 after:top-0 after:h-full after:w-[1px] after:bg-border after:content-[""]',
                        isPinnedRight &&
                          'after:absolute after:left-0 after:top-0 after:h-full after:w-[1px] after:bg-border after:content-[""]'
                      )}
                      style={{
                        width: header.column.getSize(),
                        left: isPinnedLeft ? `${header.column.getStart('left')}px` : undefined,
                        right: isPinnedRight
                          ? `${header.column.getAfter('right') - 1}px`
                          : undefined,
                      }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  onClick={() => onRowClick?.(row)}
                  className={cn(onRowClick && 'cursor-pointer')}
                >
                  {row.getVisibleCells().map((cell) => {
                    const isPinnedLeft = cell.column.getIsPinned() === 'left';
                    const isPinnedRight = cell.column.getIsPinned() === 'right';

                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          (cell.column.columnDef.meta as any)?.align === 'right'
                            ? 'text-right'
                            : '',
                          (isPinnedLeft || isPinnedRight) && 'sticky bg-card z-10',
                          isPinnedLeft && 'left-0',
                          isPinnedRight && 'right-0',
                          isPinnedLeft &&
                            'after:absolute after:right-0 after:top-0 after:h-full after:w-[1px] after:bg-border after:content-[""]',
                          isPinnedRight &&
                            'after:absolute after:left-0 after:top-0 after:h-full after:w-[1px] after:bg-border after:content-[""]'
                        )}
                        style={{
                          left: isPinnedLeft ? `${cell.column.getStart('left')}px` : undefined,
                          right: isPinnedRight
                            ? `${cell.column.getAfter('right') - 1}px`
                            : undefined,
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Brak wyników
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {showPagination && <DataTablePagination table={table} />}
    </div>
  );
}
