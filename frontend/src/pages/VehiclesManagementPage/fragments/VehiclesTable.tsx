import React, { useMemo, useState } from 'react';
import { CardContent, CardHeader, CardTitle, CardDescription, Card } from '@components/ui/card';
import { DataTable } from '@components/DataTable/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { DataTableActions, IActions } from '@components/DataTable/DataTableActions';
import { Edit, Eye, Trash } from 'lucide-react';
import { useToggle } from 'usehooks-ts';
import { useSnackbar } from '@hooks/useSnackbar';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';
import { Badge } from '@components/ui/badge';
import {
  euroEmissionStandardLabels,
  fuelTypeLabels,
  statusLabels,
  statusStyles,
  transmissionTypeLabels,
  usageTypeLabels,
  vehicleOwnershipTypeLabels,
  vehicleTypeLabels,
} from '@utils/vehicles.utils';
import {
  FuelType,
  TransmissionType,
  UsageType,
  VehicleOwnershipType,
  VehicleStatus,
} from '@enums/vehicles';
import { IVehiclePopulated } from 'vehicles-types';
import { useDeleteVehicleByIdMutation, useGetVehiclesQuery } from '@store/services/vehiclesService';
import { LocalStorageKeys } from '@enums/localStorage';
import { useNavigate } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { Link } from 'react-router';

const VehiclesTable: React.FC = () => {
  const { openSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [isDeleteModalOpen, toggleDeleteModalOpen] = useToggle();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');

  const { data: vehicles = [], isLoading, error } = useGetVehiclesQuery();

  const [deleteVehicle, { isLoading: isDeleting }] = useDeleteVehicleByIdMutation();

  const onDeleteConfirm = async () => {
    const response = await deleteVehicle(selectedVehicleId);
    openSnackbar(response, 'Pojazd został usunięty', 'Nie udało się usunąć pojazdu');
    toggleDeleteModalOpen();
  };

  const columns = useMemo(() => {
    const _columns: ColumnDef<IVehiclePopulated>[] = [
      {
        accessorKey: 'make',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Marka" />,
        meta: { title: 'Marka' },
        enableHiding: true,
      },
      {
        accessorKey: 'vehicleModel',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Model" />,
        meta: { title: 'Model' },
        enableHiding: true,
      },
      {
        accessorKey: 'licensePlate',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Numer rejestracyjny" />
        ),
        meta: { title: 'Numer rejestracyjny' },
        enableHiding: true,
      },
      {
        accessorKey: 'vin',
        header: ({ column }) => <DataTableColumnHeader column={column} title="VIN" />,
        meta: { title: 'VIN' },
        enableHiding: true,
      },
      {
        accessorKey: 'type',
        accessorFn: (row) => vehicleTypeLabels[row.type],
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ pojazdu" />,
        cell: ({ row }) => vehicleTypeLabels[row.original.type],
        meta: { title: 'Typ pojazdu' },
        enableHiding: true,
      },
      {
        accessorKey: 'year',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Rok produkcji" />,
        meta: { title: 'Rok produkcji' },
        enableHiding: true,
      },
      {
        accessorKey: 'mileage',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Przebieg (km)" />,
        cell: ({ row }) =>
          row.original.mileage ? `${row.original.mileage.toLocaleString()} km` : <>&mdash;</>,
        meta: { title: 'Przebieg' },
        enableHiding: true,
      },
      {
        accessorKey: 'status',
        accessorFn: (row) => statusLabels[row.status as VehicleStatus],
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => (
          <Badge className={statusStyles[row.original.status as VehicleStatus] ?? ''}>
            {statusLabels[row.original.status as VehicleStatus]}
          </Badge>
        ),
        meta: { title: 'Status' },
        enableHiding: true,
      },
      {
        accessorKey: 'locationId',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Lokalizacja" />,
        cell: ({ row }) => row.original.locationId?.name || <>&mdash;</>,
        meta: { title: 'Lokalizacja' },
        enableHiding: true,
      },
      {
        accessorKey: 'assignedDriverId',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Przypisany Kierowca" />
        ),
        cell: ({ row }) => {
          const driver = row.original.assignedDriverId;
          return driver ? (
            <Link
              to={AppRoutes.EmployeeDetails.replace(':id', driver.id)}
              className="underline"
              onClick={(e) => e.stopPropagation()}
            >
              {driver.firstName} {driver.lastName}
            </Link>
          ) : (
            <>&mdash;</>
          );
        },
        meta: { title: 'Przypisany Kierowca' },
        enableHiding: true,
      },
      {
        accessorKey: 'departmentId',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Dział" />,
        cell: ({ row }) => row.original.departmentId?.name || <>&mdash;</>,
        meta: { title: 'Dział' },
        enableHiding: true,
      },
      {
        accessorKey: 'fuelType',
        accessorFn: (row) => (row.fuelType ? fuelTypeLabels[row.fuelType as FuelType] : ''),
        header: ({ column }) => <DataTableColumnHeader column={column} title="Rodzaj paliwa" />,
        cell: ({ row }) =>
          row.original.fuelType ? fuelTypeLabels[row.original.fuelType as FuelType] : <>&mdash;</>,
        meta: { title: 'Rodzaj paliwa' },
        enableHiding: true,
      },
      {
        accessorKey: 'transmission',
        accessorFn: (row) =>
          row.transmission ? transmissionTypeLabels[row.transmission as TransmissionType] : '',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Skrzynia biegów" />,
        cell: ({ row }) =>
          row.original.transmission ? (
            transmissionTypeLabels[row.original.transmission as TransmissionType]
          ) : (
            <>&mdash;</>
          ),
        meta: { title: 'Skrzynia biegów' },
        enableHiding: true,
      },
      {
        accessorKey: 'seatingCapacity',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Liczba miejsc" />,
        cell: ({ row }) => row.original.seatingCapacity || <>&mdash;</>,
        meta: { title: 'Liczba miejsc' },
        enableHiding: true,
      },
      {
        accessorKey: 'euroEmissionStandard',
        accessorFn: (row) =>
          row.euroEmissionStandard ? euroEmissionStandardLabels[row.euroEmissionStandard] : '',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Norma Euro" />,
        cell: ({ row }) =>
          row.original.euroEmissionStandard ? (
            euroEmissionStandardLabels[row.original.euroEmissionStandard]
          ) : (
            <>&mdash;</>
          ),
        meta: { title: 'Norma Euro' },
        enableHiding: true,
      },
      {
        accessorKey: 'ownershipType',
        accessorFn: (row) => vehicleOwnershipTypeLabels[row.ownershipType as VehicleOwnershipType],
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ własności" />,
        cell: ({ row }) =>
          vehicleOwnershipTypeLabels[row.original.ownershipType as VehicleOwnershipType],
        meta: { title: 'Typ własności' },
        enableHiding: true,
      },
      {
        accessorKey: 'usageType',
        accessorFn: (row) => (row.usageType ? usageTypeLabels[row.usageType as UsageType] : ''),
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ użytkowania" />,
        cell: ({ row }) =>
          row.original.usageType ? (
            usageTypeLabels[row.original.usageType as UsageType]
          ) : (
            <>&mdash;</>
          ),
        meta: { title: 'Typ użytkowania' },
        enableHiding: true,
      },
      {
        id: 'financingSummary',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Finansowanie" />,
        cell: ({ row }) => {
          const financing = row.original.financingDetails;
          if (!financing) return <>&mdash;</>;

          if ('leasingCompanyName' in financing && financing.leasingCompanyName)
            return `Leasing (${financing.leasingCompanyName})`;
          if ('bankName' in financing && financing.bankName)
            return `Kredyt (${financing.bankName})`;
          if ('purchaseDate' in financing && financing.purchaseDate) return 'Zakup gotówkowy';
          if ('rentalCompany' in financing && financing.rentalCompany)
            return `Wynajem (${financing.rentalCompany})`;
          if ('ownerDetails' in financing && financing.ownerDetails) return 'Użytek prywatny';
          return 'Inne';
        },
        meta: { title: 'Finansowanie' },
        enableHiding: true,
      },
      {
        id: 'insuranceSummary',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Ubezpieczenie" />,
        cell: ({ row }) => {
          const insurance = row.original.insuranceDetails;
          if (!insurance) return <>&mdash;</>;
          return `${insurance.insurer || 'Nieznany'} (Polisa: ${insurance.policyNumber || 'Brak'})`;
        },
        meta: { title: 'Ubezpieczenie' },
        enableHiding: true,
      },
      {
        id: 'notesSummary',
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Notatki (Finansowanie/Ubezpieczenie)" />
        ),
        cell: ({ row }) => {
          const financingNotes = (row.original.financingDetails as any)?.notes || '';
          const insuranceNotes = row.original.insuranceDetails?.notes || '';
          const allNotes = [financingNotes, insuranceNotes].filter(Boolean).join('; ');
          return allNotes || <>&mdash;</>;
        },
        meta: { title: 'Notatki (Finansowanie/Ubezpieczenie)' },
        enableHiding: true,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const actions: IActions[] = [];

          actions.push({
            label: 'Pokaż',
            icon: <Eye className="h-4 w-4" />,
            onClick: () => {
              navigate(AppRoutes.VehicleDetails.replace(':id', row.original.id));
            },
          });

          actions.push({
            label: 'Edytuj',
            icon: <Edit className="h-4 w-4" />,
            onClick: () => {
              navigate(AppRoutes.EditVehicle.replace(':id', row.original.id));
            },
          });

          actions.push({
            label: 'Usuń',
            icon: <Trash className="h-4 w-4" />,
            onClick: () => {
              setSelectedVehicleId(row.original.id);
              toggleDeleteModalOpen();
            },
            variant: 'destructive',
          });

          return <DataTableActions actions={actions} />;
        },
        meta: {
          align: 'right',
          title: 'Akcje',
        },
        enableHiding: false,
      },
    ];

    return _columns;
  }, []);

  if (isLoading) {
    return (
      <CardContent className="flex justify-center items-center h-48">
        <p>Ładowanie pojazdów...</p>
      </CardContent>
    );
  }

  if (error) {
    return (
      <CardContent className="text-red-500">
        <p>Błąd podczas ładowania pojazdów</p>
      </CardContent>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Zarządzaj pojazdami</CardTitle>
        <CardDescription>Lista wszystkich pojazdów w Twojej organizacji.</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={vehicles}
          showColumnVisibilityToggle
          localStorageKey={LocalStorageKeys.VEHICLES_COLUMN_VISIBILITY}
          initialColumnPinning={{
            right: ['actions'],
          }}
          onRowClick={(row) => {
            navigate(AppRoutes.VehicleDetails.replace(':id', row.original.id));
          }}
        />
      </CardContent>

      <ConfirmationModal
        title="Usunąć pojazd?"
        description="Ta akcja trwale usunie pojazd i wszystkie powiązane z nim dane. Tej operacji nie można cofnąć."
        isOpen={isDeleteModalOpen}
        toggleOpen={toggleDeleteModalOpen}
        cancelText="Anuluj"
        actionText="Usuń pojazd"
        actionVariant="destructive"
        onConfirm={onDeleteConfirm}
        isLoading={isDeleting}
      />
    </Card>
  );
};

export default VehiclesTable;
