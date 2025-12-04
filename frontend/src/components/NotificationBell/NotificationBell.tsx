import { useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '@components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@components/ui/popover';
import { Badge } from '@components/ui/badge';
import { ScrollArea } from '@components/ui/scroll-area';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@components/ui/alert-dialog';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
  INotification,
  NotificationPriority,
} from '@store/services/notificationsService';
import { cn } from '@lib/utils';
import AppLoader from '@components/Loaders/AppLoader';
import { useSnackbar } from '@hooks/useSnackbar';

const priorityColors: Record<NotificationPriority, string> = {
  LOW: 'bg-blue-100 text-blue-800 border-blue-300',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  HIGH: 'bg-orange-100 text-orange-800 border-orange-300',
  URGENT: 'bg-red-100 text-red-800 border-red-300',
};

const priorityLabels: Record<NotificationPriority, string> = {
  LOW: 'Niskie',
  MEDIUM: 'Średnie',
  HIGH: 'Wysokie',
  URGENT: 'Pilne',
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<string | null>(null);
  const { data: notifications = [], isLoading } = useGetNotificationsQuery({ limit: 20 });
  const { data: unreadCountData } = useGetUnreadCountQuery(undefined, {
    pollingInterval: 30000,
  });
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  const unreadCount = unreadCountData?.count || 0;
  const unreadNotifications = notifications.filter(n => !n.read);

  const handleMarkAsRead = async (notificationId: string | undefined, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!notificationId) {
      console.error('Notification ID is undefined');
      openErrorSnackbar('Błąd: brak ID powiadomienia');
      return;
    }

    try {
      await markAsRead(notificationId).unwrap();
      openSuccessSnackbar('Powiadomienie oznaczone jako przeczytane');
    } catch (error: any) {
      const errorMessage = error?.data?.error || error?.message || 'Nie udało się oznaczyć powiadomienia jako przeczytane';
      openErrorSnackbar(errorMessage);
      console.error('Failed to mark notification as read:', {
        error,
        notificationId,
        status: error?.status,
        data: error?.data,
      });
    }
  };

  const handleMarkAllAsRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await markAllAsRead().unwrap();
      openSuccessSnackbar('Wszystkie powiadomienia oznaczono jako przeczytane');
    } catch (error) {
      openErrorSnackbar('Nie udało się oznaczyć wszystkich powiadomień jako przeczytane');
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDeleteClick = (notificationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotificationToDelete(notificationId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!notificationToDelete) return;
    try {
      await deleteNotification(notificationToDelete).unwrap();
      openSuccessSnackbar('Powiadomienie usunięte');
      setDeleteDialogOpen(false);
      setNotificationToDelete(null);
    } catch (error) {
      openErrorSnackbar('Nie udało się usunąć powiadomienia');
      console.error('Failed to delete notification:', error);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Powiadomienia">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 md:w-96 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-lg">Powiadomienia</h3>
          {unreadNotifications.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="text-xs"
            >
              <CheckCheck className="h-4 w-4 mr-1" />
              Oznacz wszystkie jako przeczytane
            </Button>
          )}
        </div>
        <ScrollArea className="h-[400px]">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <AppLoader />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mb-4 opacity-50" />
              <p>Brak powiadomień</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification: INotification) => (
                <div
                  key={notification.id}
                  className={cn(
                    'p-4 hover:bg-muted/50 transition-colors cursor-pointer',
                    !notification.read && 'bg-muted/30'
                  )}
                  onClick={(e) => {
                    if (!notification.read) {
                      const notificationId = (notification as any).id || (notification as any)._id || notification.id;
                      if (notificationId) {
                        handleMarkAsRead(notificationId, e);
                      } else {
                        console.error('Notification has no ID:', notification);
                        openErrorSnackbar('Błąd: brak ID powiadomienia');
                      }
                    }
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className={cn('font-medium text-sm', !notification.read && 'font-semibold')}>
                          {notification.title}
                        </h4>
                        {!notification.read && (
                          <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge
                          variant="outline"
                          className={cn('text-xs', priorityColors[notification.priority])}
                        >
                          {priorityLabels[notification.priority]}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(notification.createdAt), 'dd.MM.yyyy HH:mm', { locale: pl })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 hover:bg-primary/10 hover:text-primary"
                          onClick={(e) => {
                            const notificationId = (notification as any).id || (notification as any)._id || notification.id;
                            if (notificationId) {
                              handleMarkAsRead(notificationId, e);
                            } else {
                              console.error('Notification has no ID:', notification);
                              openErrorSnackbar('Błąd: brak ID powiadomienia');
                            }
                          }}
                          aria-label="Oznacz jako przeczytane"
                          title="Oznacz jako przeczytane"
                        >
                          <CheckCheck className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                        onClick={(e) => {
                          const notificationId = (notification as any).id || (notification as any)._id || notification.id;
                          if (notificationId) {
                            handleDeleteClick(notificationId, e);
                          } else {
                            console.error('Notification has no ID:', notification);
                            openErrorSnackbar('Błąd: brak ID powiadomienia');
                          }
                        }}
                        aria-label="Usuń powiadomienie"
                        title="Usuń powiadomienie"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Usunąć powiadomienie?</AlertDialogTitle>
            <AlertDialogDescription>
              Ta operacja jest nieodwracalna. Powiadomienie zostanie trwale usunięte.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setNotificationToDelete(null)}>
              Anuluj
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Usuń
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Popover>
  );
}

