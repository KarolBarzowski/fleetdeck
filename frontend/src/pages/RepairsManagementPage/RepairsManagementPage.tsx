import PageTitle from '@components/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import {
  Select as UISelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import { Badge } from '@components/ui/badge';
import { DataTable } from '@components/DataTable/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { Calendar, Car, Wrench, TrendingUp, FileText } from 'lucide-react';
import { useGetRepairsQuery, useDeleteRepairMutation } from '@store/services/repairsService';
import { useGetVehiclesQuery } from '@store/services/vehiclesService';
import { RepairStatus, RepairType, IRepair, VehicleInfo } from 'repairs-types';
import { useMemo, useState } from 'react';
import * as React from 'react';
import {
  format,
  subMonths,
  subQuarters,
  subYears,
  startOfMonth,
  startOfQuarter,
  startOfYear,
} from 'date-fns';
import { pl } from 'date-fns/locale';
import { AppRoutes } from '@enums/routes';
import { Link } from 'react-router';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';
import { useSnackbar } from '@hooks/useSnackbar';
import AppLoader from '@components/Loaders/AppLoader';
import DocumentsList from '@components/Documents/DocumentsList';
import DocumentUploadDialog from '@components/Documents/DocumentUploadDialog';
import { useListDocumentsQuery } from '@store/services/documentsService';
import { DocumentEntityType } from '@store/services/documentsService';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@components/ui/dialog';
import { Button } from '@components/ui/button';
import { Plus } from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const statusLabels: Record<RepairStatus, string> = {
  PENDING: 'Oczekuje',
  IN_PROGRESS: 'W trakcie',
  COMPLETED: 'Zakończone',
  CANCELLED: 'Anulowane',
};

const typeLabels: Record<RepairType, string> = {
  MAINTENANCE: 'Przegląd',
  REPAIR: 'Naprawa',
  ACCIDENT: 'Wypadek',
  INSPECTION: 'Kontrola',
  OTHER: 'Inne',
};

const statusBadgeVariants: Record<
  RepairStatus,
  'default' | 'destructive' | 'secondary' | 'outline' | 'success' | 'warning' | 'primary'
> = {
  PENDING: 'primary',
  IN_PROGRESS: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'destructive',
};

export default function RepairsManagementPage() {
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();
  const [status, setStatus] = useState<RepairStatus | 'ALL'>('ALL');
  const [repairType, setRepairType] = useState<RepairType | 'ALL'>('ALL');
  const { data = [], isLoading } = useGetRepairsQuery({});
  const repairs = Array.isArray(data) ? data : [];
  const { data: vehicles = [], isLoading: isLoadingVehicles } = useGetVehiclesQuery();
  const [deleteRepair, { isLoading: isDeleting }] = useDeleteRepairMutation();
  const [selectedRepair, setSelectedRepair] = useState<IRepair | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [documentsRepairId, setDocumentsRepairId] = useState<string | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const allMaintenanceData = useMemo(() => {
    const maintenanceList: IRepair[] = [];

    vehicles.forEach((vehicle) => {
      vehicle.maintenanceRecords?.forEach((maintenance) => {
        if (maintenance.date) {
          maintenanceList.push({
            id: `${vehicle.id}-${maintenance.name}-${maintenance.date}`,
            tenantId: vehicle.id,
            vehicleId: {
              id: vehicle.id,
              make: vehicle.make,
              vehicleModel: vehicle.vehicleModel,
              licensePlate: vehicle.licensePlate,
              vin: vehicle.vin,
            },
            title: maintenance.name,
            description: maintenance.description || '',
            type: 'MAINTENANCE' as RepairType,
            status: 'COMPLETED' as RepairStatus,
            cost: maintenance.cost,
            repairDate:
              maintenance.date instanceof Date
                ? maintenance.date.toISOString()
                : String(maintenance.date),
            mileage: maintenance.mileage,
            notes: maintenance.description,
            createdAt:
              maintenance.date instanceof Date
                ? maintenance.date.toISOString()
                : String(maintenance.date),
            updatedAt:
              maintenance.date instanceof Date
                ? maintenance.date.toISOString()
                : String(maintenance.date),
          } as IRepair);
        }
      });
    });

    return maintenanceList;
  }, [vehicles]);

  const combinedData = useMemo(() => {
    const allData: IRepair[] = [...repairs, ...allMaintenanceData];

    return allData.filter((item) => {
      const statusMatch = status === 'ALL' || item.status === status;
      const typeMatch = repairType === 'ALL' || item.type === repairType;
      return statusMatch && typeMatch;
    });
  }, [repairs, allMaintenanceData, status, repairType]);

  const filteredRepairs = useMemo(() => {
    return combinedData;
  }, [combinedData]);

  const handleDelete = async () => {
    if (!selectedRepair) return;

    try {
      await deleteRepair(selectedRepair.id).unwrap();
      openSuccessSnackbar('Serwis został usunięty');
      setIsDeleteModalOpen(false);
      setSelectedRepair(null);
    } catch (error) {
      openErrorSnackbar('Nie udało się usunąć serwisu');
    }
  };

  const monthlyData = useMemo(() => {
    const twelveMonthsAgo = startOfMonth(subMonths(new Date(), 11));
    const monthlyMap = new Map<string, number>();

    for (let i = 0; i < 12; i++) {
      const date = subMonths(new Date(), 11 - i);
      const key = format(startOfMonth(date), 'MMM yyyy', { locale: pl });
      monthlyMap.set(key, 0);
    }

    combinedData
      .filter((repair) => new Date(repair.repairDate!) >= twelveMonthsAgo)
      .forEach((repair) => {
        const key = format(startOfMonth(new Date(repair.repairDate!)), 'MMM yyyy', { locale: pl });
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + (repair.cost || 0));
      });

    return Array.from(monthlyMap.entries()).map(([month, cost]) => ({ month, cost }));
  }, [combinedData]);

  const quarterlyData = useMemo(() => {
    const fourQuartersAgo = startOfQuarter(subQuarters(new Date(), 3));
    const quarterlyMap = new Map<string, number>();

    for (let i = 0; i < 4; i++) {
      const date = subQuarters(new Date(), 3 - i);
      const quarter = Math.ceil(format(startOfQuarter(date), 'M', { locale: pl }) as any) / 3;
      const year = format(startOfQuarter(date), 'yyyy', { locale: pl });
      const key = `Q${Math.ceil(quarter)} ${year}`;
      quarterlyMap.set(key, 0);
    }

    combinedData
      .filter((repair) => new Date(repair.repairDate!) >= fourQuartersAgo)
      .forEach((repair) => {
        const quarter = Math.ceil((new Date(repair.repairDate!).getMonth() + 1) / 3);
        const year = format(new Date(repair.repairDate!), 'yyyy', { locale: pl });
        const key = `Q${quarter} ${year}`;
        quarterlyMap.set(key, (quarterlyMap.get(key) || 0) + (repair.cost || 0));
      });

    return Array.from(quarterlyMap.entries()).map(([quarter, cost]) => ({ quarter, cost }));
  }, [combinedData]);

  const yearlyData = useMemo(() => {
    const fiveYearsAgo = startOfYear(subYears(new Date(), 4));
    const yearlyMap = new Map<string, number>();

    for (let i = 0; i < 5; i++) {
      const date = subYears(new Date(), 4 - i);
      const key = format(startOfYear(date), 'yyyy', { locale: pl });
      yearlyMap.set(key, 0);
    }

    combinedData
      .filter((repair) => new Date(repair.repairDate!) >= fiveYearsAgo)
      .forEach((repair) => {
        const key = format(startOfYear(new Date(repair.repairDate!)), 'yyyy', { locale: pl });
        yearlyMap.set(key, (yearlyMap.get(key) || 0) + (repair.cost || 0));
      });

    return Array.from(yearlyMap.entries()).map(([year, cost]) => ({ year, cost }));
  }, [combinedData]);

  const columns = useMemo(() => {
    const _columns: ColumnDef<IRepair>[] = [
      {
        accessorKey: 'title',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Tytuł" />,
        cell: ({ row }) => <div className="font-medium">{row.original.title}</div>,
        meta: { title: 'Tytuł' },
        enableHiding: true,
      },
      {
        accessorKey: 'type',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-muted-foreground" />
            <span>{typeLabels[row.original.type as RepairType]}</span>
          </div>
        ),
        meta: { title: 'Typ' },
        enableHiding: true,
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => (
          <Badge variant={statusBadgeVariants[row.original.status as RepairStatus]}>
            {statusLabels[row.original.status as RepairStatus]}
          </Badge>
        ),
        meta: { title: 'Status' },
        enableHiding: true,
      },
      {
        id: 'vehicle',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Pojazd" />,
        cell: ({ row }) => {
          const vehicle =
            typeof row.original.vehicleId === 'object' ? row.original.vehicleId : null;

          return vehicle ? (
            <div className="flex items-center gap-2">
              <Car className="h-4 w-4 text-muted-foreground" />
              <Link
                to={AppRoutes.VehicleDetails.replace(':id', (vehicle as any)._id)}
                className="hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {vehicle.make} {vehicle.vehicleModel} [{vehicle.licensePlate}]
              </Link>
            </div>
          ) : (
            <>&mdash;</>
          );
        },
        meta: { title: 'Pojazd' },
        enableHiding: true,
      },
      {
        accessorKey: 'repairDate',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data serwisu" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(row.original.repairDate), 'dd MMM yyyy', { locale: pl })}</span>
          </div>
        ),
        meta: { title: 'Data serwisu' },
        enableHiding: true,
      },
      {
        accessorKey: 'cost',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Koszt" />,
        cell: ({ row }) =>
          row.original.cost ? (
            <span>{row.original.cost.toLocaleString('pl-PL')} PLN</span>
          ) : (
            <>&mdash;</>
          ),
        meta: { title: 'Koszt' },
        enableHiding: true,
      },
      {
        id: 'documents',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Dokumenty" />,
        cell: ({ row }) => {
          const repairId = row.original.id;

          return (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDocumentsRepairId(repairId)}
              className="h-8 w-auto px-2 touch-manipulation"
            >
              <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
              <span className="text-xs sm:text-sm">Zobacz</span>
            </Button>
          );
        },
        meta: { title: 'Dokumenty' },
        enableHiding: true,
      },
    ];

    return _columns;
  }, []);

  if (isLoading || isLoadingVehicles) {
    return (
      <div className="space-y-6">
        <PageTitle title="Serwis" />
        <AppLoader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Naprawy" />

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Koszty miesięczne
            </CardTitle>
            <CardDescription>Ostatnie 12 miesięcy</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(value: any) => `${Number(value).toLocaleString('pl-PL')} PLN`}
                />
                <Bar dataKey="cost" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Koszty kwartalne
            </CardTitle>
            <CardDescription>Ostatnie 4 kwartały</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={quarterlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="quarter" />
                <YAxis />
                <Tooltip
                  formatter={(value: any) => `${Number(value).toLocaleString('pl-PL')} PLN`}
                />
                <Bar dataKey="cost" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Koszty roczne
            </CardTitle>
            <CardDescription>Ostatnie 5 lat</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={yearlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip
                  formatter={(value: any) => `${Number(value).toLocaleString('pl-PL')} PLN`}
                />
                <Line type="monotone" dataKey="cost" stroke="#ffc658" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Zarządzaj serwisem</CardTitle>
              <CardDescription>Lista wszystkich serwisów pojazdów.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <UISelect value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Wszystkie</SelectItem>
                  {(Object.keys(statusLabels) as RepairStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusLabels[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </UISelect>
              <UISelect value={repairType} onValueChange={(v) => setRepairType(v as any)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Typ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Wszystkie</SelectItem>
                  {(Object.keys(typeLabels) as RepairType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {typeLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </UISelect>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredRepairs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Brak serwisów</div>
          ) : (
            <DataTable columns={columns} data={filteredRepairs} showColumnVisibilityToggle />
          )}
        </CardContent>
      </Card>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        toggleOpen={() => {
          setIsDeleteModalOpen(false);
          setSelectedRepair(null);
        }}
        onConfirm={handleDelete}
        title="Usuń serwis"
        description={`Czy na pewno chcesz usunąć serwis "${selectedRepair?.title}"?`}
        actionText="Usuń"
        cancelText="Anuluj"
        actionVariant="destructive"
        isLoading={isDeleting}
      />

      
      <Dialog
        open={!!documentsRepairId}
        onOpenChange={(open) => !open && setDocumentsRepairId(null)}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-2xl md:max-w-4xl max-h-[90vh] overflow-y-auto px-2 sm:px-6">
          <DialogHeader className="px-2 sm:px-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <DialogTitle className="text-sm sm:text-base md:text-lg break-words">
                Dokumenty naprawy
              </DialogTitle>
              <Button
                onClick={() => setUploadDialogOpen(true)}
                size="sm"
                className="h-8 sm:h-9 text-xs sm:text-sm touch-manipulation flex-shrink-0"
                icon={<Plus />}
              >
                <span className="hidden sm:inline">Dodaj dokument</span>
                <span className="sm:hidden">Dodaj</span>
              </Button>
            </div>
          </DialogHeader>
          {documentsRepairId && (
            <RepairDocumentsSection
              repairId={documentsRepairId}
              onRefresh={() => {
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      
      {documentsRepairId && (
        <DocumentUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          entityType={DocumentEntityType.REPAIR}
          entityId={documentsRepairId}
          onSuccess={() => {
          }}
        />
      )}
    </div>
  );
}

function RepairDocumentsSection({ repairId }: { repairId: string; onRefresh?: () => void }) {
  const { data: documentsResponse, refetch } = useListDocumentsQuery({
    entityType: DocumentEntityType.REPAIR,
    entityId: repairId,
  });

  const documents = documentsResponse?.data || [];

  return (
    <DocumentsList
      documents={documents}
      entityType={DocumentEntityType.REPAIR}
      entityId={repairId}
      onRefresh={() => refetch()}
    />
  );
}
