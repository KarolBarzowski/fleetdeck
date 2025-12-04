import PageTitle from '@components/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { Select as UISelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { Badge } from '@components/ui/badge';
import { DataTable } from '@components/DataTable/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { History, User, Calendar, Filter, FileText } from 'lucide-react';
import { useGetAuditLogsQuery, AuditAction, AuditResourceType, IAuditLog } from '@store/services/auditLogService';
import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import AppLoader from '@components/Loaders/AppLoader';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from '@components/ui/dialog';
import { Button } from '@components/ui/button';
import { Label } from '@components/ui/label';

const actionLabels: Record<AuditAction, string> = {
  VEHICLE_CREATED: 'Utworzono pojazd',
  VEHICLE_UPDATED: 'Zaktualizowano pojazd',
  VEHICLE_DELETED: 'Usunięto pojazd',
  VEHICLE_STATUS_CHANGED: 'Zmieniono status pojazdu',
  RESERVATION_CREATED: 'Utworzono rezerwację',
  RESERVATION_UPDATED: 'Zaktualizowano rezerwację',
  RESERVATION_CANCELED: 'Anulowano rezerwację',
  RESERVATION_APPROVED: 'Zatwierdzono rezerwację',
  RESERVATION_REJECTED: 'Odrzucono rezerwację',
  REPORT_CREATED: 'Utworzono zgłoszenie',
  REPORT_UPDATED: 'Zaktualizowano zgłoszenie',
  REPORT_STATUS_CHANGED: 'Zmieniono status zgłoszenia',
  EMPLOYEE_CREATED: 'Utworzono pracownika',
  EMPLOYEE_UPDATED: 'Zaktualizowano pracownika',
  EMPLOYEE_DELETED: 'Usunięto pracownika',
  REPAIR_CREATED: 'Dodano naprawę',
  REPAIR_UPDATED: 'Zaktualizowano naprawę',
  REPAIR_STATUS_CHANGED: 'Zmieniono status naprawy',
  INSURANCE_CREATED: 'Utworzono ubezpieczenie',
  INSURANCE_UPDATED: 'Zaktualizowano ubezpieczenie',
  INSURANCE_DELETED: 'Usunięto ubezpieczenie',
  CAR_SHARING_CREATED: 'Utworzono współdzielenie',
  CAR_SHARING_CANCELED: 'Anulowano współdzielenie',
  CAR_SHARING_JOINED: 'Dołączono do współdzielenia',
  USER_LOGIN: 'Logowanie',
  USER_LOGOUT: 'Wylogowanie',
  USER_PASSWORD_CHANGED: 'Zmiana hasła',
  SETTINGS_UPDATED: 'Zaktualizowano ustawienia',
};

const resourceTypeLabels: Record<AuditResourceType, string> = {
  VEHICLE: 'Pojazd',
  RESERVATION: 'Rezerwacja',
  REPORT: 'Zgłoszenie',
  EMPLOYEE: 'Pracownik',
  REPAIR: 'Naprawa',
  INSURANCE: 'Ubezpieczenie',
  CAR_SHARING: 'Współdzielenie',
  USER: 'Użytkownik',
  SETTINGS: 'Ustawienia',
};

const actionBadgeColors: Record<AuditAction, 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'destructive'> = {
  VEHICLE_CREATED: 'success',
  VEHICLE_UPDATED: 'primary',
  VEHICLE_DELETED: 'destructive',
  VEHICLE_STATUS_CHANGED: 'warning',
  RESERVATION_CREATED: 'success',
  RESERVATION_UPDATED: 'primary',
  RESERVATION_CANCELED: 'destructive',
  RESERVATION_APPROVED: 'success',
  RESERVATION_REJECTED: 'destructive',
  REPORT_CREATED: 'primary',
  REPORT_UPDATED: 'primary',
  REPORT_STATUS_CHANGED: 'warning',
  EMPLOYEE_CREATED: 'success',
  EMPLOYEE_UPDATED: 'primary',
  EMPLOYEE_DELETED: 'destructive',
  REPAIR_CREATED: 'primary',
  REPAIR_UPDATED: 'primary',
  REPAIR_STATUS_CHANGED: 'warning',
  INSURANCE_CREATED: 'success',
  INSURANCE_UPDATED: 'primary',
  INSURANCE_DELETED: 'destructive',
  CAR_SHARING_CREATED: 'success',
  CAR_SHARING_CANCELED: 'destructive',
  CAR_SHARING_JOINED: 'primary',
  USER_LOGIN: 'success',
  USER_LOGOUT: 'secondary',
  USER_PASSWORD_CHANGED: 'warning',
  SETTINGS_UPDATED: 'primary',
};

export default function AuditLogPage() {
  const [actionFilter, setActionFilter] = useState<AuditAction | 'ALL'>('ALL');
  const [resourceTypeFilter, setResourceTypeFilter] = useState<AuditResourceType | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<IAuditLog | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { data, isLoading, error } = useGetAuditLogsQuery({
    action: actionFilter !== 'ALL' ? actionFilter : undefined,
    resourceType: resourceTypeFilter !== 'ALL' ? resourceTypeFilter : undefined,
    page,
    limit: 50,
  });

  const logs = data?.logs || [];
  const totalPages = data?.totalPages || 1;

  const columns = useMemo<ColumnDef<IAuditLog>[]>(
    () => [
      {
        accessorKey: 'createdAt',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data" />,
        cell: ({ row }) => {
          const date = new Date(row.original.createdAt);
          return (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {format(date, 'dd.MM.yyyy HH:mm', { locale: pl })}
              </span>
            </div>
          );
        },
        meta: { title: 'Data' },
      },
      {
        accessorKey: 'userId',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Użytkownik" />,
        cell: ({ row }) => {
          const userId = row.original.userId;
          if (typeof userId === 'object' && userId) {
            return (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {userId.firstName} {userId.lastName}
                </span>
              </div>
            );
          }
          return <span className="text-sm text-muted-foreground">—</span>;
        },
        meta: { title: 'Użytkownik' },
      },
      {
        accessorKey: 'action',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Akcja" />,
        cell: ({ row }) => {
          const action = row.original.action;
          return (
            <Badge variant={actionBadgeColors[action]}>
              {actionLabels[action] || action}
            </Badge>
          );
        },
        meta: { title: 'Akcja' },
      },
      {
        accessorKey: 'resourceType',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Typ zasobu" />,
        cell: ({ row }) => {
          const resourceType = row.original.resourceType;
          return (
            <Badge variant="outline">
              {resourceTypeLabels[resourceType] || resourceType}
            </Badge>
          );
        },
        meta: { title: 'Typ zasobu' },
      },
      {
        accessorKey: 'description',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Opis" />,
        cell: ({ row }) => {
          return (
            <span className="text-sm max-w-md truncate block">
              {row.original.description}
            </span>
          );
        },
        meta: { title: 'Opis' },
      },
      {
        id: 'actions',
        header: 'Szczegóły',
        cell: ({ row }) => {
          return (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedLog(row.original);
                setDetailsOpen(true);
              }}
            >
              <FileText className="h-4 w-4 mr-2" />
              Zobacz
            </Button>
          );
        },
      },
    ],
    []
  );

  if (error) {
    return (
      <div className="space-y-6">
        <PageTitle title="Historia zmian" />
        <Card>
          <CardContent className="text-red-500 py-8">
            <p>Błąd podczas ładowania historii zmian</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Historia zmian" />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Audit Log</CardTitle>
              <CardDescription>Historia wszystkich zmian w systemie</CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <UISelect
                  value={actionFilter}
                  onValueChange={(v) => {
                    setActionFilter(v as AuditAction | 'ALL');
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Akcja" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Wszystkie akcje</SelectItem>
                    {(Object.keys(actionLabels) as AuditAction[]).map((action) => (
                      <SelectItem key={action} value={action}>
                        {actionLabels[action]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </UISelect>
              </div>
              <UISelect
                value={resourceTypeFilter}
                onValueChange={(v) => {
                  setResourceTypeFilter(v as AuditResourceType | 'ALL');
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Typ zasobu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Wszystkie typy</SelectItem>
                  {(Object.keys(resourceTypeLabels) as AuditResourceType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {resourceTypeLabels[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </UISelect>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center h-48">
              <AppLoader />
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Brak wpisów w historii</p>
            </div>
          ) : (
            <>
              <DataTable
                columns={columns}
                data={logs}
                showColumnVisibilityToggle
              />
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Strona {page} z {totalPages} ({data?.total || 0} łącznie)
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Poprzednia
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      Następna
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Szczegóły zdarzenia</DialogTitle>
            <DialogDescription>Pełne informacje o zdarzeniu z audit log</DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Data i czas</Label>
                  <p className="text-sm font-medium">
                    {format(new Date(selectedLog.createdAt), 'dd.MM.yyyy HH:mm:ss', { locale: pl })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Użytkownik</Label>
                  <p className="text-sm font-medium">
                    {typeof selectedLog.userId === 'object' && selectedLog.userId
                      ? `${selectedLog.userId.firstName} ${selectedLog.userId.lastName} (${selectedLog.userId.email})`
                      : '—'}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Akcja</Label>
                  <div className="mt-1">
                    <Badge variant={actionBadgeColors[selectedLog.action]}>
                      {actionLabels[selectedLog.action] || selectedLog.action}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Typ zasobu</Label>
                  <div className="mt-1">
                    <Badge variant="outline">
                      {resourceTypeLabels[selectedLog.resourceType] || selectedLog.resourceType}
                    </Badge>
                  </div>
                </div>
                {selectedLog.resourceId && (
                  <div>
                    <Label className="text-muted-foreground">ID zasobu</Label>
                    <p className="text-sm font-medium font-mono">{selectedLog.resourceId}</p>
                  </div>
                )}
                {selectedLog.ipAddress && (
                  <div>
                    <Label className="text-muted-foreground">Adres IP</Label>
                    <p className="text-sm font-medium font-mono">{selectedLog.ipAddress}</p>
                  </div>
                )}
              </div>
              <div>
                <Label className="text-muted-foreground">Opis</Label>
                <p className="text-sm mt-1">{selectedLog.description}</p>
              </div>
              {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
                <div>
                  <Label className="text-muted-foreground">Metadane</Label>
                  <pre className="text-xs bg-muted p-3 rounded-md mt-1 overflow-auto max-h-48">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              )}
              {selectedLog.userAgent && (
                <div>
                  <Label className="text-muted-foreground">User Agent</Label>
                  <p className="text-sm font-mono text-xs mt-1 break-all">{selectedLog.userAgent}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

