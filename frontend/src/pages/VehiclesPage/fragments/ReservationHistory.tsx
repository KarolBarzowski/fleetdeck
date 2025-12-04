import * as React from 'react';
import type { IReservation } from 'reservations-types';
import { Calendar, Clock, CheckCircle2, XCircle, Hourglass, User, ArrowRight } from 'lucide-react';
import { cn } from '@lib/utils';
import { ReservationStatus } from '@enums/vehicles';
import { getReservationStatusLabel } from '@utils/reservations.utils';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Badge } from '@components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@components/ui/dialog';
import { Link } from 'react-router';
import { AppRoutes } from '@enums/routes';
import { useGetEmployeesQuery } from '@store/services/employeesService';

const statusStyles: Record<ReservationStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  CONFIRMED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  CANCELED: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  COMPLETED: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
};

const statusIcons: Record<ReservationStatus, typeof Calendar> = {
  PENDING: Hourglass,
  CONFIRMED: CheckCircle2,
  CANCELED: XCircle,
  COMPLETED: CheckCircle2,
};

export default function ReservationHistory({
  items,
  className,
  limit = 5,
}: {
  items: IReservation[];
  className?: string;
  limit?: number;
}) {
  const [selectedReservation, setSelectedReservation] = React.useState<IReservation | null>(null);
  const { data: employees = [] } = useGetEmployeesQuery();
  const now = new Date();
  
  const userIdToEmployeeId = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const e of employees) {
      if ((e as any)?.userId && (e as any)?.id) {
        map.set((e as any).userId as string, (e as any).id as string);
      }
    }
    return map;
  }, [employees]);
  
  const upcomingReservations = items.filter((r) => {
    if (r.status === ReservationStatus.COMPLETED || r.status === ReservationStatus.CANCELED) {
      return false;
    }
    const startDate = new Date(r.startDate);
    return startDate >= now;
  });

  const list = [...upcomingReservations]
    .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate))
    .slice(0, limit);

  const getEmployeeIdForReservation = (reservation: IReservation): string | undefined => {
    if (typeof reservation.userId === 'object' && reservation.userId.id) {
      return userIdToEmployeeId.get(reservation.userId.id);
    }
    return undefined;
  };

  if (!list.length)
    return (
      <Card className={className}>
        <CardHeader className="pb-3 pt-3 bg-muted/30">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Najbliższe rezerwacje
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="text-center py-6">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              Brak nadchodzących rezerwacji.
            </p>
          </div>
        </CardContent>
      </Card>
    );

  return (
    <>
      <Card className={className}>
        <CardHeader className="pb-3 pt-3 bg-muted/30">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Najbliższe rezerwacje
            {list.length > 0 && (
              <span className="text-xs font-normal text-muted-foreground ml-2">
                ({list.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <ul className="space-y-3">
            {list.map((r) => {
              const StatusIcon = statusIcons[r.status];
              const isPending = r.status === ReservationStatus.PENDING;
              const isConfirmed = r.status === ReservationStatus.CONFIRMED;
              const reservationUser = typeof r.userId === 'object' ? r.userId : null;
              const userName = reservationUser ? `${reservationUser.firstName} ${reservationUser.lastName}` : '';
              
              return (
                <li 
                  key={r.id}
                  onClick={() => setSelectedReservation(r)}
                  className={cn(
                    "rounded-lg border p-3 transition-all cursor-pointer",
                    isPending && "border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/30 hover:border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50",
                    isConfirmed && "border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/30 hover:border-green-300 hover:bg-green-50 dark:hover:bg-green-950/50",
                    !isPending && !isConfirmed && "border-border bg-background hover:shadow-md"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <div className={cn(
                          "p-1 rounded",
                          isPending && "bg-amber-100 dark:bg-amber-900",
                          isConfirmed && "bg-green-100 dark:bg-green-900",
                          !isPending && !isConfirmed && "bg-muted"
                        )}>
                          <Calendar className="h-3.5 w-3.5" />
                        </div>
                        <span className="font-medium">
                          {format(new Date(r.startDate), 'dd MMM yyyy', { locale: pl })}
                        </span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                        <span className="font-medium">
                          {format(new Date(r.endDate), 'dd MMM yyyy', { locale: pl })}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>
                            {format(new Date(r.startDate), 'HH:mm')} - {format(new Date(r.endDate), 'HH:mm')}
                          </span>
                        </div>
                        {userName && (
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            <span>{userName}</span>
                          </div>
                        )}
                      </div>
                      {r.purpose && (
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                          {r.purpose}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant="secondary"
                      className={cn(
                        "flex items-center gap-1.5 px-2 py-1 text-xs font-medium shrink-0",
                        statusStyles[r.status]
                      )}
                    >
                      <StatusIcon className="h-3 w-3" />
                      {getReservationStatusLabel(r.status)}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      
      <Dialog open={!!selectedReservation} onOpenChange={(open) => !open && setSelectedReservation(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Szczegóły rezerwacji</DialogTitle>
            <DialogDescription>
              Informacje o wybranej rezerwacji
            </DialogDescription>
          </DialogHeader>
          {selectedReservation && (
            <div className="space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 p-4 bg-muted/30 rounded-lg border">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">Data rozpoczęcia</span>
                  </div>
                  <div className="ml-6 space-y-1">
                    <p className="text-sm font-medium">
                      {format(new Date(selectedReservation.startDate), 'dd MMMM yyyy', { locale: pl })}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{format(new Date(selectedReservation.startDate), 'HH:mm')}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 p-4 bg-muted/30 rounded-lg border">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">Data zakończenia</span>
                  </div>
                  <div className="ml-6 space-y-1">
                    <p className="text-sm font-medium">
                      {format(new Date(selectedReservation.endDate), 'dd MMMM yyyy', { locale: pl })}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{format(new Date(selectedReservation.endDate), 'HH:mm')}</span>
                    </div>
                  </div>
                </div>
              </div>

              
              {typeof selectedReservation.userId === 'object' && (
                <div className="p-4 bg-muted/30 rounded-lg border">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold">Rezerwujący</span>
                  </div>
                  <div className="ml-6">
                    {(() => {
                      const employeeId = getEmployeeIdForReservation(selectedReservation);
                      const userName = `${selectedReservation.userId.firstName} ${selectedReservation.userId.lastName}`;
                      return employeeId ? (
                        <Link
                          to={AppRoutes.EmployeeDetails.replace(':id', employeeId)}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          {userName}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium">{userName}</span>
                      );
                    })()}
                  </div>
                </div>
              )}

              
              {selectedReservation.purpose && (
                <div className="p-4 bg-muted/30 rounded-lg border">
                  <span className="text-xs text-muted-foreground">Cel rezerwacji</span>
                  <p className="text-sm font-medium mt-1">{selectedReservation.purpose}</p>
                </div>
              )}

              
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                <span className="text-sm font-semibold">Status</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1",
                    statusStyles[selectedReservation.status]
                  )}
                >
                  {React.createElement(statusIcons[selectedReservation.status], { className: "h-3 w-3" })}
                  {getReservationStatusLabel(selectedReservation.status)}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
