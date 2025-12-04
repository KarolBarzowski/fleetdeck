import PageTitle from '@components/PageTitle';
import { Card } from '@components/ui/card';
import { Tabs } from '@components/ui/tabs';
import TabsNavigation from './fragments/TabsNavigation';
import BasicTab from './fragments/BasicTab/BasicTab';
import AssignmentTab from './fragments/AssignmentTab/AssignmentTab';
import InsuranceTab from './fragments/InsuranceTab/InsuranceTab';
import MaintenanceTab from './fragments/MaintenanceTab/MaintenanceTab';
import LeasingTab from './fragments/LeasingTab/LeasingTab';
import { Form } from '@components/ui/form';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  defaultVehicleFormValues,
  formSchema,
  FormTab,
  VehicleFormValues,
} from './NewVehiclePage.utils';
import { useEffect, useState } from 'react';
import { Button } from '@components/ui/button';
import { AlertTriangle, Save } from 'lucide-react';
import {
  useCreateVehicleMutation,
  useEditVehicleMutation,
  useGetVehicleByIdQuery,
} from '@store/services/vehiclesService';
import { useSnackbar } from '@hooks/useSnackbar';
import { useNavigate, useParams } from 'react-router-dom';
import { AppRoutes } from '@enums/routes';

const NewVehiclePage = () => {
  const { openSnackbar, openErrorSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();

  const [activeTab, setActiveTab] = useState(FormTab.BASIC);

  const isEditMode = !!id;

  const {
    data: vehicleData,
    isLoading: isVehicleLoading,
    isSuccess: isVehicleSuccess,
    isError: isVehicleError,
  } = useGetVehicleByIdQuery(id!, {
    skip: !isEditMode,
  });

  const [createVehicle, { isLoading: isCreating }] = useCreateVehicleMutation();
  const [updateVehicle, { isLoading: isUpdating }] = useEditVehicleMutation();

  const form = useForm<VehicleFormValues>({
    resolver: zodResolver(formSchema),
    mode: 'all',
    defaultValues: isEditMode ? undefined : defaultVehicleFormValues,
  });

  useEffect(() => {
    if (vehicleData) {
      const maintenanceRecordsWithDates = vehicleData.maintenanceRecords?.map((record) => ({
        ...record,
        date: record.date ? new Date(record.date) : null,
        nextMaintenanceDate: record.nextMaintenanceDate
          ? new Date(record.nextMaintenanceDate)
          : null,
      }));

      const insuranceWithDates = vehicleData.insuranceDetails
        ? {
            ...vehicleData.insuranceDetails,
            startDate: vehicleData.insuranceDetails.startDate
              ? new Date(vehicleData.insuranceDetails.startDate as any)
              : null,
            endDate: vehicleData.insuranceDetails.endDate
              ? new Date(vehicleData.insuranceDetails.endDate as any)
              : null,
          }
        : defaultVehicleFormValues.insuranceDetails;

      const formData: VehicleFormValues = {
        ...vehicleData,
        locationId: vehicleData.locationId?.id ?? defaultVehicleFormValues.locationId ?? null,
        assignedDriverId:
          vehicleData.assignedDriverId?.id ?? defaultVehicleFormValues.assignedDriverId ?? null,
        departmentId: vehicleData.departmentId?.id ?? defaultVehicleFormValues.departmentId ?? null,
        status: vehicleData.status ?? defaultVehicleFormValues.status!,
        maintenanceRecords: maintenanceRecordsWithDates ?? [],
        insuranceDetails: insuranceWithDates,
        keptPhotoIds: (vehicleData.photos ?? []).map((p: any) => p.id),
        newPhotos: undefined,
      };

      form.reset(formData);
    } else if (isEditMode && isVehicleError) {
      openErrorSnackbar('Nie udało się załadować danych pojazdu.');
      navigate(AppRoutes.VehiclesManagement);
    }
  }, [vehicleData, isEditMode, isVehicleError]);

  async function onSubmit(_data: VehicleFormValues) {
    let response;

    if (isEditMode && id) {
      response = await updateVehicle({ id, ..._data });
      openSnackbar(
        response,
        'Zapisano zmiany w pojeździe',
        'Wystąpił błąd podczas aktualizacji pojazdu'
      );
    } else {
      response = await createVehicle(_data);
      openSnackbar(response, 'Dodano pojazd', 'Wystąpił błąd podczas dodawania pojazdu');
    }

    if (!('error' in response)) {
      navigate(AppRoutes.VehiclesManagement);
    }
  }

  const isLoading = isCreating || isUpdating || isVehicleLoading;

  const pageTitle = isEditMode ? 'Edytuj pojazd' : 'Nowy pojazd';

  if (isVehicleLoading || (isEditMode && !isVehicleSuccess && !form.formState.defaultValues)) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>Ładowanie danych pojazdu...</p>
      </div>
    );
  }

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <PageTitle
            title={pageTitle}
            actions={
              <Button
                type="submit"
                isLoading={isLoading}
                icon={
                  !form.formState.isValid && form.formState.isSubmitted ? (
                    <AlertTriangle />
                  ) : (
                    <Save />
                  )
                }
                disabled={(!form.formState.isValid && form.formState.isSubmitted) || isLoading}
                variant={
                  !form.formState.isValid && form.formState.isSubmitted ? 'destructive' : 'default'
                }
              >
                {!form.formState.isValid && form.formState.isSubmitted
                  ? 'Uzupełnij wymagane pola aby zapisać'
                  : 'Zapisz'}
              </Button>
            }
          />

          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as FormTab)}
            className="flex flex-row gap-6"
          >
            <TabsNavigation />

            <Card className="h-full w-full">
              <BasicTab setActiveTab={setActiveTab} />
              <AssignmentTab setActiveTab={setActiveTab} />
              <InsuranceTab setActiveTab={setActiveTab} />
              <LeasingTab setActiveTab={setActiveTab} />
              <MaintenanceTab setActiveTab={setActiveTab} isLoading={isLoading} />
            </Card>
          </Tabs>
        </form>
      </Form>
    </div>
  );
};

export default NewVehiclePage;
