import AppLoader from '@components/Loaders/AppLoader';
import PageTitle from '@components/PageTitle';
import { useNavigate, useParams } from 'react-router';
import {
  useGetLocationByIdQuery,
  useEditLocationMutation,
  useDeleteLocationByIdMutation,
} from '@store/services/locationsService';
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

const LocationDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { openSnackbar } = useSnackbar();

  const { data, isLoading, error } = useGetLocationByIdQuery(id!);
  const [editLocation, { isLoading: isEditing }] = useEditLocationMutation();
  const [deleteLocation, { isLoading: isDeleting }] = useDeleteLocationByIdMutation();

  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [formValues, setFormValues] = useState({
    name: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'PL',
  });

  const openEdit = () => {
    if (!data) return;
    setFormValues({
      name: data.name || '',
      address: data.address || '',
      city: data.city || '',
      postalCode: data.postalCode || '',
      country: data.country || 'PL',
    });
    setEditDialogOpen(true);
  };

  const onSave = async () => {
    if (!id) return;
    const response = await editLocation({ id, ...formValues });
    openSnackbar(response, 'Lokalizacja zaktualizowana', 'Nie udało się zaktualizować lokalizacji');
    setEditDialogOpen(false);
  };

  const onDelete = async () => {
    if (!id) return;
    const response = await deleteLocation(id);
    openSnackbar(response, 'Lokalizacja została usunięta', 'Nie udało się usunąć lokalizacji');
    setDeleteModalOpen(false);
    navigate(AppRoutes.Locations);
  };

  if (isLoading) {
    return <AppLoader />;
  }

  if (error || !data) {
    return <div className="text-center">Nie znaleziono lokalizacji</div>;
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title={data.name}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate(AppRoutes.Locations)}>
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
              <CardTitle>Szczegóły lokalizacji</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <DetailInfo label="Nazwa" value={data.name} />
              <DetailInfo label="Adres" value={data.address || '—'} />
              <DetailInfo label="Miasto" value={data.city || '—'} />
              <DetailInfo label="Kod pocztowy" value={data.postalCode || '—'} />
              <DetailInfo label="Kraj" value={data.country || '—'} />
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edytuj lokalizację</DialogTitle>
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
            <div className="space-y-2">
              <Label htmlFor="address">Adres</Label>
              <Input
                id="address"
                value={formValues.address}
                onChange={(e) => setFormValues((v) => ({ ...v, address: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">Miasto</Label>
                <Input
                  id="city"
                  value={formValues.city}
                  onChange={(e) => setFormValues((v) => ({ ...v, city: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Kod pocztowy</Label>
                <Input
                  id="postalCode"
                  value={formValues.postalCode}
                  onChange={(e) => setFormValues((v) => ({ ...v, postalCode: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Kraj</Label>
                <Input
                  id="country"
                  value={formValues.country}
                  onChange={(e) => setFormValues((v) => ({ ...v, country: e.target.value }))}
                />
              </div>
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
        title="Usunąć lokalizację?"
        description="Ta akcja trwale usunie lokalizację i nie będzie można jej cofnąć."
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

export default LocationDetailsPage;
