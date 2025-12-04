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
  useCreateLocationMutation,
  useDeleteLocationByIdMutation,
  useEditLocationMutation,
  useGetLocationsQuery,
} from '@store/services/locationsService';
import { ILocation } from 'locations-types';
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

type LocationFormValues = Pick<ILocation, 'name' | 'address' | 'city' | 'postalCode' | 'country'>;

const defaultFormValues: LocationFormValues = {
  name: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'PL',
};

const LocationsCard: React.FC = () => {
  const { openSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [isDeleteModalOpen, toggleDeleteModalOpen] = useToggle();
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');

  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<ILocation | null>(null);
  const [formValues, setFormValues] = useState<LocationFormValues>(defaultFormValues);

  const { data: locations = [], isLoading, error } = useGetLocationsQuery();

  const [createLocation, { isLoading: isCreating }] = useCreateLocationMutation();
  const [editLocation, { isLoading: isEditing }] = useEditLocationMutation();
  const [deleteLocation, { isLoading: isDeleting }] = useDeleteLocationByIdMutation();

  const openCreateDialog = () => {
    setEditingLocation(null);
    setFormValues(defaultFormValues);
    setEditDialogOpen(true);
  };

  const openEditDialog = (location: ILocation) => {
    setEditingLocation(location);
    setFormValues({
      name: location.name || '',
      address: location.address || '',
      city: location.city || '',
      postalCode: location.postalCode || '',
      country: location.country || 'PL',
    });
    setEditDialogOpen(true);
  };

  const resetDialog = () => {
    setEditDialogOpen(false);
    setEditingLocation(null);
    setFormValues(defaultFormValues);
  };

  const onSubmit = async () => {
    const payload = { ...formValues } as LocationFormValues;
    const response = editingLocation
      ? await editLocation({ id: editingLocation.id, ...payload })
      : await createLocation(payload);

    openSnackbar(
      response,
      editingLocation ? 'Lokalizacja zaktualizowana' : 'Lokalizacja utworzona',
      editingLocation
        ? 'Nie udało się zaktualizować lokalizacji'
        : 'Nie udało się utworzyć lokalizacji'
    );
    resetDialog();
  };

  const onDeleteConfirm = async () => {
    const response = await deleteLocation(selectedLocationId);
    openSnackbar(response, 'Lokalizacja została usunięta', 'Nie udało się usunąć lokalizacji');
    toggleDeleteModalOpen();
  };

  const columns = useMemo(() => {
    const _columns: ColumnDef<ILocation>[] = [
      {
        accessorKey: 'name',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Nazwa" />,
        meta: { title: 'Nazwa' },
      },
      {
        accessorKey: 'address',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Adres" />,
        cell: ({ row }) => row.original.address || <>&mdash;</>,
        meta: { title: 'Adres' },
      },
      {
        accessorKey: 'city',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Miasto" />,
        cell: ({ row }) => row.original.city || <>&mdash;</>,
        meta: { title: 'Miasto' },
      },
      {
        accessorKey: 'postalCode',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Kod pocztowy" />,
        cell: ({ row }) => row.original.postalCode || <>&mdash;</>,
        meta: { title: 'Kod pocztowy' },
      },
      {
        accessorKey: 'country',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Kraj" />,
        cell: ({ row }) => row.original.country || <>&mdash;</>,
        meta: { title: 'Kraj' },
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
              setSelectedLocationId(row.original.id);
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
          <CardTitle>Lokalizacje</CardTitle>
          <CardDescription>Lista wszystkich lokalizacji w Twojej organizacji.</CardDescription>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" /> Dodaj lokalizację
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading && <p>Ładowanie lokalizacji...</p>}
        {error != null && !isLoading && (
          <p className="text-red-500">Błąd podczas ładowania lokalizacji</p>
        )}
        {!isLoading && error == null && (
          <DataTable
            columns={columns}
            data={locations}
            showColumnVisibilityToggle
            localStorageKey={LocalStorageKeys.LOCATIONS_COLUMN_VISIBILITY}
            onRowClick={(row) =>
              navigate(AppRoutes.LocationDetails.replace(':id', row.original.id))
            }
          />
        )}
      </CardContent>

      
      <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingLocation ? 'Edytuj lokalizację' : 'Nowa lokalizacja'}</DialogTitle>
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
        title="Usunąć lokalizację?"
        description="Ta akcja trwale usunie lokalizację. Tej operacji nie można cofnąć."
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

export default LocationsCard;
