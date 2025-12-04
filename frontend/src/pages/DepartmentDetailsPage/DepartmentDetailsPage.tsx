import AppLoader from '@components/Loaders/AppLoader';
import PageTitle from '@components/PageTitle';
import { useNavigate, useParams } from 'react-router';
import {
  useGetDepartmentByIdQuery,
  useEditDepartmentMutation,
  useDeleteDepartmentByIdMutation,
} from '@store/services/departmentsService';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import DetailInfo from '@components/DetailInfo/DetailInfo';
import { Button } from '@components/ui/button';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@components/ui/dialog';
import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';
import { useSnackbar } from '@hooks/useSnackbar';
import { AppRoutes } from '@enums/routes';

const DepartmentDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const { data, isLoading, error } = useGetDepartmentByIdQuery(id!);
  const [editDepartment, { isLoading: isEditing }] = useEditDepartmentMutation();
  const [deleteDepartment, { isLoading: isDeleting }] = useDeleteDepartmentByIdMutation();

  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    name: '',
  });

  const openEdit = () => {
    if (!data) return;
    setFormValues({
      name: data.name || '',
    });
    setEditDialogOpen(true);
  };

  const onSave = async () => {
    if (!id) return;
    const response = await editDepartment({ id, ...formValues });
    openSnackbar(
      response,
      'Departament zaktualizowany',
      'Nie udało się zaktualizować departamentu'
    );
    setEditDialogOpen(false);
  };

  const onDelete = async () => {
    if (!id) return;
    const response = await deleteDepartment(id);
    openSnackbar(response, 'Departament został usunięty', 'Nie udało się usunąć departamentu');
    setDeleteModalOpen(false);
    navigate(AppRoutes.Departments);
  };

  if (isLoading) {
    return <AppLoader />;
  }

  if (error || !data) {
    return <div className="text-center">Nie znaleziono departamentu</div>;
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title={data.name}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate(AppRoutes.Departments)}>
              Wróć
            </Button>
            <Button onClick={openEdit}>Edytuj</Button>
            <Button variant="destructive" onClick={() => setDeleteModalOpen(true)}>
              Usuń
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-full lg:col-span-6">
          <Card>
            <CardHeader>
              <CardTitle>Szczegóły departamentu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <DetailInfo label="Nazwa" value={data.name} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edytuj departament</DialogTitle>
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
            <Button variant="secondary" onClick={() => setEditDialogOpen(false)}>
              Anuluj
            </Button>
            <Button onClick={onSave} isLoading={isEditing} disabled={!formValues.name}>
              Zapisz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        title="Usunąć departament?"
        description="Ta akcja trwale usunie departament i nie będzie można jej cofnąć."
        isOpen={isDeleteModalOpen}
        toggleOpen={() => setDeleteModalOpen((o) => !o)}
        cancelText="Anuluj"
        actionText="Usuń"
        actionVariant="destructive"
        onConfirm={onDelete}
        isLoading={isDeleting}
      />
    </div>
  );
};

export default DepartmentDetailsPage;
