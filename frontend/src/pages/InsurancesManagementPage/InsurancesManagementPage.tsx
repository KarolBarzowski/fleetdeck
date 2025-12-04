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
import { Calendar, Car, FileText, TrendingUp } from 'lucide-react';
import {
  useGetInsurancesQuery,
  useDeleteInsuranceMutation,
} from '@store/services/insurancesService';
import { useGetVehiclesQuery } from '@store/services/vehiclesService';
import { useMemo, useState } from 'react';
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
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

enum InsuranceType {
  LIABILITY = 'LIABILITY',
  FULL = 'FULL',
  CASCO = 'CASCO',
  OC = 'OC',
  AC = 'AC',
}

interface IInsurance {
  id: string;
  tenantId: string;
  vehicleId: string | VehicleInfo;
  insurer: string;
  policyNumber: string;
  insuranceType: InsuranceType;
  startDate: string;
  endDate: string;
  premiumAmount?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface VehicleInfo {
  id: string;
  make: string;
  vehicleModel: string;
  licensePlate: string;
  vin?: string;
}

const typeLabels: Record<InsuranceType, string> = {
  [InsuranceType.LIABILITY]: 'Odpowiedzialność cywilna',
  [InsuranceType.FULL]: 'Pełna',
  [InsuranceType.CASCO]: 'CASCO',
  [InsuranceType.OC]: 'OC',
  [InsuranceType.AC]: 'AC',
};

export default function InsurancesManagementPage() {
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();
  const [insuranceType, setInsuranceType] = useState<InsuranceType | 'ALL'>('ALL');
  const { data = [], isLoading } = useGetInsurancesQuery({});
  const insurances = Array.isArray(data) ? data : [];
  const { data: vehicles = [], isLoading: isLoadingVehicles } = useGetVehiclesQuery();
  const [deleteInsurance, { isLoading: isDeleting }] = useDeleteInsuranceMutation();
  const [selectedInsurance, setSelectedInsurance] = useState<IInsurance | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const allVehicleInsurances = useMemo(() => {
    const vehicleInsuranceList: IInsurance[] = [];

    vehicles.forEach((vehicle) => {
      if (vehicle.insuranceDetails) {
        const insurance = vehicle.insuranceDetails;
        if (insurance.startDate || insurance.endDate) {
          vehicleInsuranceList.push({
            id: `${vehicle.id}-insurance`,
            tenantId: vehicle.id,
            vehicleId: vehicle.id,
            insurer: insurance.insurer || '',
            policyNumber: insurance.policyNumber || '',
            insuranceType: (insurance.insuranceType as InsuranceType) || InsuranceType.OC,
            startDate: insurance.startDate
              ? insurance.startDate instanceof Date
                ? insurance.startDate.toISOString()
                : String(insurance.startDate)
              : '',
            endDate: insurance.endDate
              ? insurance.endDate instanceof Date
                ? insurance.endDate.toISOString()
                : String(insurance.endDate)
              : '',
            premiumAmount: insurance.premiumAmount,
            notes: insurance.notes,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          } as IInsurance);
        }
      }
    });

    return vehicleInsuranceList;
  }, [vehicles]);

  const combinedData = useMemo(() => {
    const allData: IInsurance[] = [...insurances, ...allVehicleInsurances];

    return allData.filter((item) => {
      const typeMatch = insuranceType === 'ALL' || item.insuranceType === insuranceType;
      return typeMatch;
    });
  }, [insurances, allVehicleInsurances, insuranceType]);

  const monthlyData = useMemo(() => {
    const twelveMonthsAgo = startOfMonth(subMonths(new Date(), 11));
    const monthlyMap = new Map<string, number>();

    for (let i = 0; i < 12; i++) {
      const date = subMonths(new Date(), 11 - i);
      const key = format(startOfMonth(date), 'MMM yyyy', { locale: pl });
      monthlyMap.set(key, 0);
    }

    combinedData
      .filter((insurance) => new Date(insurance.startDate) >= twelveMonthsAgo)
      .forEach((insurance) => {
        const key = format(startOfMonth(new Date(insurance.startDate)), 'MMM yyyy', { locale: pl });
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + (insurance.premiumAmount || 0));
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
      .filter((insurance) => new Date(insurance.startDate) >= fourQuartersAgo)
      .forEach((insurance) => {
        const quarter = Math.ceil((new Date(insurance.startDate).getMonth() + 1) / 3);
        const year = format(new Date(insurance.startDate), 'yyyy', { locale: pl });
        const key = `Q${quarter} ${year}`;
        quarterlyMap.set(key, (quarterlyMap.get(key) || 0) + (insurance.premiumAmount || 0));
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
      .filter((insurance) => new Date(insurance.startDate) >= fiveYearsAgo)
      .forEach((insurance) => {
        const key = format(startOfYear(new Date(insurance.startDate)), 'yyyy', { locale: pl });
        yearlyMap.set(key, (yearlyMap.get(key) || 0) + (insurance.premiumAmount || 0));
      });

    return Array.from(yearlyMap.entries()).map(([year, cost]) => ({ year, cost }));
  }, [combinedData]);

  const handleDelete = async () => {
    if (!selectedInsurance) return;

    try {
      await deleteInsurance(selectedInsurance.id).unwrap();
      openSuccessSnackbar('Ubezpieczenie zostało usunięte');
      setIsDeleteModalOpen(false);
      setSelectedInsurance(null);
    } catch (error) {
      openErrorSnackbar('Nie udało się usunąć ubezpieczenia');
    }
  };

  const columns = useMemo(() => {
    const _columns: ColumnDef<IInsurance>[] = [
      {
        accessorKey: 'insuranceType',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ ubezpieczenia" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span>{typeLabels[row.original.insuranceType as InsuranceType]}</span>
          </div>
        ),
        meta: { title: 'Typ ubezpieczenia' },
        enableHiding: true,
      },
      {
        accessorKey: 'insurer',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Ubezpieczyciel" />,
        cell: ({ row }) => row.original.insurer,
        meta: { title: 'Ubezpieczyciel' },
        enableHiding: true,
      },
      {
        accessorKey: 'policyNumber',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Numer polisy" />,
        cell: ({ row }) => row.original.policyNumber,
        meta: { title: 'Numer polisy' },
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
        accessorKey: 'startDate',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data rozpoczęcia" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {(() => {
                const d = row.original.startDate ? new Date(row.original.startDate) : null;
                return d && !isNaN(d.getTime()) ? format(d, 'dd MMM yyyy', { locale: pl }) : '—';
              })()}
            </span>
          </div>
        ),
        meta: { title: 'Data rozpoczęcia' },
        enableHiding: true,
      },
      {
        accessorKey: 'endDate',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data końca" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4" />
            <span>
              {(() => {
                const d = row.original.endDate ? new Date(row.original.endDate) : null;
                return d && !isNaN(d.getTime()) ? format(d, 'dd MMM yyyy', { locale: pl }) : '—';
              })()}
            </span>
          </div>
        ),
        meta: { title: 'Data końca' },
        enableHiding: true,
      },
      {
        accessorKey: 'premiumAmount',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Składka" />,
        cell: ({ row }) =>
          row.original.premiumAmount ? (
            <span>{row.original.premiumAmount.toLocaleString('pl-PL')} PLN</span>
          ) : (
            <>&mdash;</>
          ),
        meta: { title: 'Składka' },
        enableHiding: true,
      },
    ];

    return _columns;
  }, []);

  if (isLoading || isLoadingVehicles) {
    return (
      <div className="space-y-6">
        <PageTitle title="Ubezpieczenia" />
        <AppLoader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Ubezpieczenia" />

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Składki miesięczne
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
              Składki kwartalne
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
              Składki roczne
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
              <CardTitle>Zarządzaj ubezpieczeniami</CardTitle>
              <CardDescription>Lista wszystkich ubezpieczeń pojazdów.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <UISelect value={insuranceType} onValueChange={(v) => setInsuranceType(v as any)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Typ ubezpieczenia" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Wszystkie</SelectItem>
                  {(Object.keys(typeLabels) as InsuranceType[]).map((type) => (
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
          {combinedData.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Brak ubezpieczeń</div>
          ) : (
            <DataTable columns={columns} data={combinedData} showColumnVisibilityToggle />
          )}
        </CardContent>
      </Card>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        toggleOpen={() => {
          setIsDeleteModalOpen(false);
          setSelectedInsurance(null);
        }}
        onConfirm={handleDelete}
        title="Usuń ubezpieczenie"
        description={`Czy na pewno chcesz usunąć ubezpieczenie o numerze polisy ${selectedInsurance?.policyNumber}?`}
        actionText="Usuń"
        cancelText="Anuluj"
        actionVariant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
