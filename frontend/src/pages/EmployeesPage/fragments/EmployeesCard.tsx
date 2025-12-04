import React, { useMemo, useState } from 'react';
import { CardContent, CardHeader, CardTitle, CardDescription, Card } from '@components/ui/card';
import { DataTable } from '@components/DataTable/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { DataTableActions, IActions } from '@components/DataTable/DataTableActions';
import { Trash, Pencil } from 'lucide-react';
import { useToggle } from 'usehooks-ts';
import { useSnackbar } from '@hooks/useSnackbar';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';
import {
  useDeleteEmployeeByIdMutation,
  useGetEmployeesQuery,
} from '@store/services/employeesService';
import { IEmployee } from 'employees-types';
import { getRoleLabel } from '@utils/roles.utils';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import EmployeeAdminEditDialog from '@components/EmployeeAdminEditDialog/EmployeeAdminEditDialog';

const EmployeesCard: React.FC = () => {
  const { openSnackbar } = useSnackbar();

  const [isDeleteModalOpen, toggleDeleteModalOpen] = useToggle();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [editingEmployee, setEditingEmployee] = useState<IEmployee | null>(null);

  const { data: employees = [] } = useGetEmployeesQuery();

  const [deleteEmployee, { isLoading: isDeleteLoading }] = useDeleteEmployeeByIdMutation();

  const onEmployeeDelete = async () => {
    const response = await deleteEmployee(selectedEmployeeId);

    openSnackbar(response, 'Użytkownik został usunięty', 'Nie udało się usunąć użytkownika');
    toggleDeleteModalOpen();
  };

  const columns = useMemo(() => {
    const _columns: ColumnDef<IEmployee>[] = [
      {
        id: 'fullName',
        accessorFn: (row) => `${row.firstName} ${row.lastName}`,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Imię i nazwisko" />,
        cell: ({ row }) => (
          <Link
            to={AppRoutes.EmployeeDetails.replace(':id', row.original.id)}
            className="underline"
            onClick={(e) => e.stopPropagation()}
          >
            {row.original.firstName} {row.original.lastName}
          </Link>
        ),
      },
      {
        accessorKey: 'emails',
        accessorFn: (row) => row.emails?.[0]?.value || null,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
        cell: ({ row }) => row.original.emails?.[0]?.value || <>&mdash;</>,
      },
      {
        accessorKey: 'phoneNumbers',
        accessorFn: (row) => row.phoneNumbers?.[0]?.value || null,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Telefon" />,
        cell: ({ row }) => row.original.phoneNumbers?.[0]?.value || <>&mdash;</>,
      },
      {
        accessorKey: 'roles',
        accessorFn: (row) => row.roles?.join(', ') || null,
        header: ({ column }) => <DataTableColumnHeader column={column} title="Role" />,
        cell: ({ row }) =>
          row.original.roles.map((r) => getRoleLabel(r))?.join(', ') || <>&mdash;</>,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const actions: IActions[] = [];

          actions.push({
            label: 'Edytuj',
            icon: <Pencil />,
            onClick: () => {
              setEditingEmployee(row.original);
            },
          });

          actions.push({
            label: 'Usuń',
            icon: <Trash />,
            onClick: () => {
              setSelectedEmployeeId(row.original.userId);
              toggleDeleteModalOpen();
            },
            variant: 'destructive',
          });

          return <DataTableActions actions={actions} />;
        },
        meta: {
          align: 'right',
        },
      },
    ];

    return _columns;
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Użytkownicy w organizacji</CardTitle>
        <CardDescription>
          Lista wszystkich użytkowników należących do Twojej organizacji.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={employees} />
      </CardContent>
      <ConfirmationModal
        title="Usunąć użytkownika?"
        description="Ta akcja trwale usunie użytkownika z organizacji i nie będzie można jej cofnąć."
        isOpen={isDeleteModalOpen}
        toggleOpen={toggleDeleteModalOpen}
        cancelText="Anuluj"
        actionText="Usuń"
        actionVariant="destructive"
        onConfirm={onEmployeeDelete}
        isLoading={isDeleteLoading}
      />
      {editingEmployee && (
        <EmployeeAdminEditDialog
          employee={editingEmployee}
          open={!!editingEmployee}
          onOpenChange={(open) => !open && setEditingEmployee(null)}
        />
      )}
    </Card>
  );
};

export default EmployeesCard;
