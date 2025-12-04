import React, { useMemo, useState } from 'react';
import { CardContent, CardHeader, CardTitle, CardDescription, Card } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { DataTable } from '@components/DataTable/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { DataTableActions, IActions } from '@components/DataTable/DataTableActions';
import { Pencil, Trash, Plus } from 'lucide-react';
import { useToggle } from 'usehooks-ts';
import { useSnackbar } from '@hooks/useSnackbar';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';
import {
  useCreateDepartmentMutation,
  useDeleteDepartmentByIdMutation,
  useEditDepartmentMutation,
  useGetDepartmentsQuery,
} from '@store/services/departmentsService';
import { IDepartment } from 'departments-types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@components/ui/dialog';
import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import { LocalStorageKeys } from '@enums/localStorage';
import { useNavigate } from 'react-router';
import { AppRoutes } from '@enums/routes';

type DepartmentFormValues = Pick<IDepartment, 'name'>;

const defaultFormValues: DepartmentFormValues = {
  name: '',
};

const DepartmentsCard: React.FC = () => {
  const { openSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [isDeleteModalOpen, toggleDeleteModalOpen] = useToggle();
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('');

  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<IDepartment | null>(null);
  const [formValues, setFormValues] = useState<DepartmentFormValues>(defaultFormValues);

  const { data: departments = [], isLoading, error } = useGetDepartmentsQuery();

  const [createDepartment, { isLoading: isCreating }] = useCreateDepartmentMutation();
  const [editDepartment, { isLoading: isEditing }] = useEditDepartmentMutation();
  const [deleteDepartment, { isLoading: isDeleting }] = useDeleteDepartmentByIdMutation();

  const openCreateDialog = () => {
    setEditingDepartment(null);
    setFormValues(defaultFormValues);
    setEditDialogOpen(true);
  };

  const openEditDialog = (department: IDepartment) => {
    setEditingDepartment(department);
    setFormValues({ name: department.name || '' });
    setEditDialogOpen(true);
  };

  const resetDialog = () => {
    setEditDialogOpen(false);
    setEditingDepartment(null);
    setFormValues(defaultFormValues);
  };

  const onSubmit = async () => {
    const payload = { ...formValues } as DepartmentFormValues;
    const response = editingDepartment
      ? await editDepartment({ id: editingDepartment.id, ...payload })
      : await createDepartment(payload);

    openSnackbar(
      response,
      editingDepartment ? 'Departament zaktualizowany' : 'Departament utworzony',
      editingDepartment
        ? 'Nie udało się zaktualizować departamentu'
        : 'Nie udało się utworzyć departamentu'
    );
    resetDialog();
  };

  const onDeleteConfirm = async () => {
    const response = await deleteDepartment(selectedDepartmentId);
    openSnackbar(response, 'Departament został usunięty', 'Nie udało się usunąć departamentu');
    toggleDeleteModalOpen();
  };

  const columns = useMemo(() => {
    const _columns: ColumnDef<IDepartment>[] = [
      {
        accessorKey: 'name',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Nazwa" />,
        meta: { title: 'Nazwa' },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const actions: IActions[] = [];

          actions.push({
            label: 'Edytuj',
            icon: <Pencil className="h-4 w-4" />,
            onClick: () => openEditDialog(row.original),
          });

          actions.push({
            label: 'Usuń',
            icon: <Trash className="h-4 w-4" />,
            onClick: () => {
              setSelectedDepartmentId(row.original.id);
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
      },
    ];

    return _columns;
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Departamenty</CardTitle>
          <CardDescription>Lista wszystkich departamentów w Twojej organizacji.</CardDescription>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" /> Dodaj departament
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading && <p>Ładowanie departamentów...</p>}
        {error != null && !isLoading && (
          <p className="text-red-500">Błąd podczas ładowania departamentów</p>
        )}
        {!isLoading && error == null && (
          <DataTable
            columns={columns}
            data={departments}
            showColumnVisibilityToggle
            localStorageKey={LocalStorageKeys.DEPARTMENTS_COLUMN_VISIBILITY}
            onRowClick={(row) =>
              navigate(AppRoutes.DepartmentDetails.replace(':id', row.original.id))
            }
          />
        )}
      </CardContent>

      
      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingDepartment ? 'Edytuj departament' : 'Nowy departament'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nazwa</Label>
              <Input
                id="name"
                value={formValues.name}
                onChange={(e) => setFormValues((v) => ({ ...v, name: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={resetDialog}>
              Anuluj
            </Button>
            <Button
              onClick={onSubmit}
              isLoading={isCreating || isEditing}
              disabled={!formValues.name}
            >
              Zapisz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        title="Usunąć departament?"
        description="Ta akcja trwale usunie departament. Tej operacji nie można cofnąć."
        isOpen={isDeleteModalOpen}
        toggleOpen={toggleDeleteModalOpen}
        cancelText="Anuluj"
        actionText="Usuń"
        actionVariant="destructive"
        onConfirm={onDeleteConfirm}
        isLoading={isDeleting}
      />
    </Card>
  );
};

export default DepartmentsCard;
