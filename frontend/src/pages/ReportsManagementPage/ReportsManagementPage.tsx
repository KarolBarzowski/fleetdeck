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
import { Calendar, Car, Wrench, User, Image as ImageIcon, Eye, TrendingUp } from 'lucide-react';
import {
  useListReportsQuery,
  useUpdateReportStatusMutation,
  ReportStatus,
  ReportType,
  ReportDTO,
} from '@store/services/reportsService';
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
import { useNavigate } from 'react-router';
import { Link } from 'react-router';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
} from '@components/ui/dialog';
import { Label } from '@components/ui/label';
import { Button } from '@components/ui/button';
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
import AppLoader from '@components/Loaders/AppLoader';

interface ReportPhoto {
  id: string;
  key: string;
  url: string;
  thumbKey?: string;
  thumbUrl?: string;
  order: number;
}

const statusLabels: Record<ReportStatus, string> = {
  OPEN: 'Otwarte',
  IN_PROGRESS: 'W toku',
  RESOLVED: 'Rozwiązane',
  REJECTED: 'Odrzucone',
};

const typeLabels: Record<ReportType, string> = {
  DAMAGE: 'Uszkodzenie pojazdu',
  TECHNICAL: 'Problem techniczny',
  ACCIDENT: 'Wypadek',
  SERVICE: 'Konieczność serwisu',
};

const statusBadgeVariants: Record<
  ReportStatus,
  'default' | 'destructive' | 'secondary' | 'outline' | 'success' | 'warning' | 'primary'
> = {
  OPEN: 'primary',
  IN_PROGRESS: 'warning',
  RESOLVED: 'success',
  REJECTED: 'destructive',
};

export default function ReportsManagementPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<ReportStatus | 'ALL'>('ALL');
  const { data: reports = [], isLoading } = useListReportsQuery();
  const [updateStatus] = useUpdateReportStatusMutation();
  const [viewPhotosOpen, setViewPhotosOpen] = useState(false);
  const [selectedReportPhotos, setSelectedReportPhotos] = useState<ReportPhoto[]>([]);
  const [selectedReport, setSelectedReport] = useState<ReportDTO | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      return status === 'ALL' || report.status === status;
    });
  }, [reports, status]);

  const monthlyData = useMemo(() => {
    const twelveMonthsAgo = startOfMonth(subMonths(new Date(), 11));
    const monthlyMap = new Map<string, number>();

    for (let i = 0; i < 12; i++) {
      const date = subMonths(new Date(), 11 - i);
      const key = format(startOfMonth(date), 'MMM yyyy', { locale: pl });
      monthlyMap.set(key, 0);
    }

    reports
      .filter((report) => new Date(report.createdAt) >= twelveMonthsAgo)
      .forEach((report) => {
        const key = format(startOfMonth(new Date(report.createdAt)), 'MMM yyyy', { locale: pl });
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
      });

    return Array.from(monthlyMap.entries()).map(([month, count]) => ({ month, count }));
  }, [reports]);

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

    reports
      .filter((report) => new Date(report.createdAt) >= fourQuartersAgo)
      .forEach((report) => {
        const quarter = Math.ceil((new Date(report.createdAt).getMonth() + 1) / 3);
        const year = format(new Date(report.createdAt), 'yyyy', { locale: pl });
        const key = `Q${quarter} ${year}`;
        quarterlyMap.set(key, (quarterlyMap.get(key) || 0) + 1);
      });

    return Array.from(quarterlyMap.entries()).map(([quarter, count]) => ({ quarter, count }));
  }, [reports]);

  const yearlyData = useMemo(() => {
    const fiveYearsAgo = startOfYear(subYears(new Date(), 4));
    const yearlyMap = new Map<string, number>();

    for (let i = 0; i < 5; i++) {
      const date = subYears(new Date(), 4 - i);
      const key = format(startOfYear(date), 'yyyy', { locale: pl });
      yearlyMap.set(key, 0);
    }

    reports
      .filter((report) => new Date(report.createdAt) >= fiveYearsAgo)
      .forEach((report) => {
        const key = format(startOfYear(new Date(report.createdAt)), 'yyyy', { locale: pl });
        yearlyMap.set(key, (yearlyMap.get(key) || 0) + 1);
      });

    return Array.from(yearlyMap.entries()).map(([year, count]) => ({ year, count }));
  }, [reports]);

  const columns = useMemo(() => {
    const _columns: ColumnDef<ReportDTO>[] = [
      {
        id: 'index',
        header: '#',
        cell: ({ row }) => <div className="font-mono text-sm font-medium">#{row.index + 1}</div>,
        meta: { title: '#' },
        enableHiding: false,
      },
      {
        accessorKey: 'type',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ zgłoszenia" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-muted-foreground" />
            <span>{typeLabels[row.original.type]}</span>
          </div>
        ),
        meta: { title: 'Typ zgłoszenia' },
        enableHiding: true,
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => (
          <UISelect
            value={row.original.status}
            onValueChange={(value) =>
              updateStatus({ id: row.original.id, status: value as ReportStatus })
            }
          >
            <SelectTrigger className="w-[140px] h-8">
              <SelectValue>
                <Badge variant={statusBadgeVariants[row.original.status]}>
                  {statusLabels[row.original.status]}
                </Badge>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'] as ReportStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  <Badge variant={statusBadgeVariants[s]} className="mr-2">
                    {statusLabels[s]}
                  </Badge>
                </SelectItem>
              ))}
            </SelectContent>
          </UISelect>
        ),
        meta: { title: 'Status' },
        enableHiding: true,
      },
      {
        id: 'vehicle',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Pojazd" />,
        cell: ({ row }) => {
          const vehicle = row.original.vehicleId;
          return vehicle ? (
            <div className="flex items-center gap-2">
              <Car className="h-4 w-4 text-muted-foreground" />
              <Link
                to={AppRoutes.VehicleDetails.replace(':id', vehicle.id)}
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
        id: 'reporter',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Zgłoszony przez" />,
        cell: ({ row }) => {
          const reporter = row.original.createdBy;
          return typeof reporter === 'object' && reporter ? (
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span>
                {reporter.firstName} {reporter.lastName}
              </span>
            </div>
          ) : (
            <>&mdash;</>
          );
        },
        meta: { title: 'Zgłoszony przez' },
        enableHiding: true,
      },
      {
        id: 'description',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Opis" />,
        cell: ({ row }) => (
          <div className="max-w-md truncate text-muted-foreground">{row.original.description}</div>
        ),
        meta: { title: 'Opis' },
        enableHiding: true,
      },
      {
        id: 'photos',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Zdjęcia" />,
        cell: ({ row }) => {
          const photos = row.original.photos;
          if (!photos || photos.length === 0) {
            return <span className="text-muted-foreground text-sm">Brak</span>;
          }
          return (
            <button
              onClick={() => {
                setSelectedReportPhotos(photos);
                setViewPhotosOpen(true);
              }}
              className="flex items-center gap-1 hover:opacity-70 transition-opacity"
            >
              <ImageIcon className="h-4 w-4 text-primary" />
              <span className="text-sm text-primary underline">{photos.length}</span>
            </button>
          );
        },
        meta: { title: 'Zdjęcia' },
        enableHiding: true,
      },
      {
        accessorKey: 'createdAt',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data zgłoszenia" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {format(new Date(row.original.createdAt), 'dd MMM yyyy HH:mm', { locale: pl })}
            </span>
          </div>
        ),
        meta: { title: 'Data zgłoszenia' },
        enableHiding: true,
      },
    ];

    return _columns;
  }, [updateStatus]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageTitle title="Zgłoszenia" />
        <AppLoader />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Zgłoszenia" />

      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Liczba zgłoszeń miesięcznie
            </CardTitle>
            <CardDescription>Ostatnie 12 miesięcy</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: any) => `${Number(value)} zgłoszeń`} />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Liczba zgłoszeń kwartalnie
            </CardTitle>
            <CardDescription>Ostatnie 4 kwartały</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={quarterlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="quarter" />
                <YAxis />
                <Tooltip formatter={(value: any) => `${Number(value)} zgłoszeń`} />
                <Bar dataKey="count" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Liczba zgłoszeń rocznie
            </CardTitle>
            <CardDescription>Ostatnie 5 lat</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={yearlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip formatter={(value: any) => `${Number(value)} zgłoszeń`} />
                <Line type="monotone" dataKey="count" stroke="#ffc658" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Zarządzaj zgłoszeniami</CardTitle>
              <CardDescription>Lista wszystkich zgłoszeń dotyczących pojazdów.</CardDescription>
            </div>
            <UISelect value={status} onValueChange={(v) => setStatus(v as any)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Wszystkie</SelectItem>
                {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'] as ReportStatus[]).map((s) => (
                  <SelectItem key={s} value={s}>
                    {statusLabels[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </UISelect>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <p>Ładowanie zgłoszeń...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Brak zgłoszeń</div>
          ) : (
            <DataTable
              columns={columns}
              data={filteredReports}
              showColumnVisibilityToggle
              onRowClick={(row) => setSelectedReport(row.original)}
            />
          )}
        </CardContent>
      </Card>

      
      <Dialog open={viewPhotosOpen} onOpenChange={setViewPhotosOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Zdjęcia zgłoszenia</DialogTitle>
            <DialogDescription>Wyświetl zdjęcia dołączone do zgłoszenia</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
            {selectedReportPhotos.map((photo) => (
              <div key={photo.id} className="relative group">
                <img
                  src={photo.thumbUrl || photo.url}
                  alt="Zdjęcie zgłoszenia"
                  className="w-full h-48 object-cover rounded-lg border cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => window.open(photo.url, '_blank')}
                />
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      
      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Szczegóły zgłoszenia</DialogTitle>
            <DialogDescription>Pełne informacje o zgłoszeniu</DialogDescription>
          </DialogHeader>

          {selectedReport && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Typ zgłoszenia</Label>
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-muted-foreground" />
                    <span>{typeLabels[selectedReport.type]}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Status</Label>
                  <Badge variant={statusBadgeVariants[selectedReport.status]}>
                    {statusLabels[selectedReport.status]}
                  </Badge>
                </div>
              </div>

              
              {selectedReport.vehicleId && (
                <div className="space-y-2">
                  <Label>Pojazd</Label>
                  <Link
                    to={AppRoutes.VehicleDetails.replace(':id', selectedReport.vehicleId._id)}
                    className="flex items-center gap-2 text-primary hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Car className="h-4 w-4" />
                    <span>
                      {selectedReport.vehicleId.make} {selectedReport.vehicleId.vehicleModel} [
                      {selectedReport.vehicleId.licensePlate}]
                    </span>
                  </Link>
                </div>
              )}

              
              {selectedReport.createdBy && typeof selectedReport.createdBy === 'object' && (
                <div className="space-y-2">
                  <Label>Zgłoszony przez</Label>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {selectedReport.createdBy.firstName} {selectedReport.createdBy.lastName}
                    </span>
                  </div>
                </div>
              )}

              
              <div className="space-y-2">
                <Label>Opis</Label>
                <p className="text-sm whitespace-pre-wrap bg-muted p-3 rounded-md">
                  {selectedReport.description}
                </p>
              </div>

              
              {selectedReport.photos && selectedReport.photos.length > 0 && (
                <div className="space-y-2">
                  <Label>Zdjęcia ({selectedReport.photos.length})</Label>
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                    {selectedReport.photos.map((photo) => (
                      <div key={photo.id} className="relative group">
                        <img
                          src={photo.thumbUrl || photo.url}
                          alt="Zdjęcie zgłoszenia"
                          className="w-full h-20 object-cover rounded border cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => window.open(photo.url, '_blank')}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              
              <div className="space-y-2">
                <Label>Data zgłoszenia</Label>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {format(new Date(selectedReport.createdAt), 'dd MMMM yyyy HH:mm', {
                      locale: pl,
                    })}
                  </span>
                </div>
              </div>

              
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedReport(null)}>
                  Zamknij
                </Button>
                <Button
                  onClick={() => {
                    setSelectedReportPhotos(selectedReport.photos || []);
                    setViewPhotosOpen(true);
                  }}
                  disabled={!selectedReport.photos || selectedReport.photos.length === 0}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Zobacz wszystkie zdjęcia
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
