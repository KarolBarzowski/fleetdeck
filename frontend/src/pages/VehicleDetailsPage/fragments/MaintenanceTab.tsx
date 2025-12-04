import { DataTable } from '@components/DataTable/DataTable';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { formatDate } from '@utils/date.utils';
import { IVehiclePopulated } from 'vehicles-types';

interface Props {
  data: IVehiclePopulated;
}

const MaintenanceTab = ({ data }: Props) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle>Historia Serwisowa</CardTitle>
      </CardHeader>
      <CardContent>
        {data.maintenanceRecords?.length ? (
          <>
            <DataTable
              columns={[
                {
                  accessorKey: 'name',
                  header: ({ column }) => <DataTableColumnHeader column={column} title="Nazwa" />,
                  meta: { title: 'Nazwa' },
                },
                {
                  accessorKey: 'type',
                  header: ({ column }) => <DataTableColumnHeader column={column} title="Typ" />,
                  meta: { title: 'Typ' },
                },
                {
                  accessorKey: 'date',
                  header: ({ column }) => <DataTableColumnHeader column={column} title="Data" />,
                  meta: { title: 'Data' },
                  cell: ({ row }) => formatDate(row.original.date),
                },
                {
                  accessorKey: 'nextMaintenanceDate',
                  header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Kolejny Przegląd" />
                  ),
                  meta: { title: 'Kolejny Przegląd (Data)' },
                  cell: ({ row }) => formatDate(row.original.nextMaintenanceDate),
                },
                {
                  accessorKey: 'mileage',
                  header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Kolejny Przegląd" />
                  ),
                  meta: { title: 'Kolejny Przegląd (Przebieg)' },
                  cell: ({ row }) =>
                    row.original.mileage ? `${row.original.mileage.toLocaleString()} km` : '—',
                },
                {
                  accessorKey: 'cost',
                  header: ({ column }) => <DataTableColumnHeader column={column} title="Koszt" />,
                  meta: { title: 'Koszt' },
                  cell: ({ row }) =>
                    row.original.cost
                      ? row.original.cost.toLocaleString('pl-PL', {
                          style: 'currency',
                          currency: 'PLN',
                        })
                      : '—',
                },
                {
                  accessorKey: 'description',
                  header: ({ column }) => <DataTableColumnHeader column={column} title="Opis" />,
                  meta: { title: 'Opis' },
                  cell: ({ row }) => row.getValue('description') || 'Brak',
                },
              ]}
              data={data.maintenanceRecords}
            />
          </>
        ) : (
          <p className="text-muted-foreground italic">Brak zapisów serwisowych dla tego pojazdu.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default MaintenanceTab;
