import PageTitle from '@components/PageTitle';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Input } from '@components/ui/input';
import {
  Select as UISelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import { useGetMyReservationsQuery, useUpdateReservationMutation, useCancelReservationMutation } from '@store/services/reservationsService';
import { ReservationStatus } from '@enums/vehicles';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Calendar, Clock, Car, AlertCircle, Search, Filter, AlertTriangle, Edit, Image as ImageIcon, X, UsersRound, CheckCircle2, Hourglass, Ban } from 'lucide-react';
import { useSnackbar } from '@hooks/useSnackbar';
import { useState, useRef } from 'react';
import { IReservation } from 'reservations-types';
import {
  getReservationStatusBadgeVariant,
  getReservationStatusLabel,
  canCancelReservation,
  filterReservations,
} from '@utils/reservations.utils';
import { transmissionTypeLabels } from '@utils/vehicles.utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@components/ui/dialog';
import { Label } from '@components/ui/label';
import { Select } from '@components/ui/select';
import { Textarea } from '@components/ui/textarea';
import { useCreateReportMutation, ReportType } from '@store/services/reportsService';
import { useCreateCarSharingMutation, useGetCarSharingsQuery, useCancelCarSharingMutation } from '@store/services/carSharingService';

const ReservationsPage = () => {
  const { data: reservations = [], isLoading, error } = useGetMyReservationsQuery();
  const [cancelReservation] = useCancelReservationMutation();
  const [updateReservation] = useUpdateReservationMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'ALL'>('ALL');
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [reportType, setReportType] = useState<ReportType | undefined>(undefined);
  const [reportDescription, setReportDescription] = useState('');
  const [reportPhotos, setReportPhotos] = useState<File[]>([]);
  const [reportPhotoPreviews, setReportPhotoPreviews] = useState<string[]>([]);
  const reportFileInputRef = useRef<HTMLInputElement>(null);
  const [createReport, { isLoading: isCreatingReport }] = useCreateReportMutation();
  const [editReservation, setEditReservation] = useState<IReservation | null>(null);
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editPurpose, setEditPurpose] = useState('');
  
  const [carSharingOpen, setCarSharingOpen] = useState(false);
  const [selectedReservationId, setSelectedReservationId] = useState<string>('');
  const [departureLocation, setDepartureLocation] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [returnLocation, setReturnLocation] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('');
  const [availableSeats, setAvailableSeats] = useState<number>(1);

  const handleCancelReservation = async (reservationId: string) => {
    try {
      await cancelReservation(reservationId).unwrap();
      
      const associatedCarSharing = carSharings.find(cs => {
        const csReservationId = typeof cs.reservationId === 'object' 
          ? cs.reservationId.id 
          : cs.reservationId;
        return csReservationId === reservationId && cs.status === 'ACTIVE';
      });
      
      if (associatedCarSharing) {
        try {
          await cancelCarSharing(associatedCarSharing.id).unwrap();
          openSuccessSnackbar('Rezerwacja i współdzielenie pojazdu zostały anulowane');
        } catch (carSharingError) {
          openSuccessSnackbar('Rezerwacja została anulowana, ale nie udało się anulować współdzielenia pojazdu');
        }
      } else {
        openSuccessSnackbar('Rezerwacja została anulowana');
      }
    } catch (error) {
      openErrorSnackbar('Nie udało się anulować rezerwacji');
    }
  };

  const handleOpenReportDialog = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setReportOpen(true);
  };

  const handleOpenCarSharingDialog = (reservationId: string) => {
    setSelectedReservationId(reservationId);
    setCarSharingOpen(true);
  };

  const [createCarSharing, { isLoading: isCreating }] = useCreateCarSharingMutation();
  const [cancelCarSharing] = useCancelCarSharingMutation();
  const { data: carSharings = [] } = useGetCarSharingsQuery();
  
  const handleSubmitCarSharing = async () => {
    if (!selectedReservationId) return;
    
    if (!departureLocation || !departureDate || !departureTime || !returnLocation || !returnDate || !returnTime) {
      openErrorSnackbar('Wszystkie pola są wymagane');
      return;
    }

    const departureDateTime = new Date(`${departureDate}T${departureTime}`);
    const returnDateTime = new Date(`${returnDate}T${returnTime}`);
    const now = new Date();

    if (isNaN(departureDateTime.getTime())) {
      openErrorSnackbar('Nieprawidłowy format daty i czasu wyjazdu');
      return;
    }

    if (isNaN(returnDateTime.getTime())) {
      openErrorSnackbar('Nieprawidłowy format daty i czasu powrotu');
      return;
    }

    if (departureDateTime >= returnDateTime) {
      openErrorSnackbar('Data wyjazdu musi być wcześniejsza niż data powrotu');
      return;
    }

    if (departureDateTime < now) {
      openErrorSnackbar('Data wyjazdu nie może być w przeszłości');
      return;
    }

    if (availableSeats < 1 || availableSeats > 10) {
      openErrorSnackbar('Liczba miejsc musi być między 1 a 10');
      return;
    }
    
    try {
      await createCarSharing({
        reservationId: selectedReservationId,
        departureLocation,
        departureDate,
        departureTime,
        returnLocation,
        returnDate,
        returnTime,
        availableSeats,
      }).unwrap();
      
      openSuccessSnackbar('Pojazd został udostępniony w systemie współdzielenia');
      setCarSharingOpen(false);
      setDepartureLocation('');
      setDepartureDate('');
      setDepartureTime('');
      setReturnLocation('');
      setReturnDate('');
      setReturnTime('');
      setAvailableSeats(1);
    } catch (error: any) {
      if (error?.status === 409) {
        openErrorSnackbar('Ten pojazd został już udostępniony w systemie współdzielenia');
      } else {
        openErrorSnackbar(error?.data?.error || 'Nie udało się udostępnić pojazdu');
      }
    }
  };

  const handleReportPhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos = Array.from(files);
    if (reportPhotos.length + newPhotos.length > 5) {
      openErrorSnackbar('Możesz dodać maksymalnie 5 zdjęć');
      return;
    }

    setReportPhotos([...reportPhotos, ...newPhotos]);
    newPhotos.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setReportPhotoPreviews((prev) => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });

    if (reportFileInputRef.current) {
      reportFileInputRef.current.value = '';
    }
  };

  const removeReportPhoto = (index: number) => {
    setReportPhotos(reportPhotos.filter((_, i) => i !== index));
    setReportPhotoPreviews(reportPhotoPreviews.filter((_, i) => i !== index));
  };

  const handleSubmitReport = async () => {
    if (!reportType || reportDescription.trim().length < 5) return;
    
    const formData = new FormData();
    formData.append('vehicleId', selectedVehicleId);
    formData.append('type', reportType);
    formData.append('description', reportDescription);
    
    reportPhotos.forEach((photo) => {
      formData.append('photos', photo);
    });

    try {
      await createReport(formData as any).unwrap();
      openSuccessSnackbar('Zgłoszenie zostało wysłane');
      setReportOpen(false);
      setReportType(undefined);
      setReportDescription('');
      setReportPhotos([]);
      setReportPhotoPreviews([]);
    } catch {
      openErrorSnackbar('Nie udało się wysłać zgłoszenia');
    }
  };

  const handleOpenEditDialog = (reservation: IReservation) => {
    setEditReservation(reservation);
    setEditStartDate(format(new Date(reservation.startDate), "yyyy-MM-dd'T'HH:mm"));
    setEditEndDate(format(new Date(reservation.endDate), "yyyy-MM-dd'T'HH:mm"));
    setEditPurpose(reservation.purpose || '');
  };

  const handleUpdateReservation = async () => {
    if (!editReservation) return;
    try {
      await updateReservation({
        id: editReservation.id,
        data: {
          startDate: new Date(editStartDate).toISOString(),
          endDate: new Date(editEndDate).toISOString(),
          purpose: editPurpose,
        },
      }).unwrap();
      openSuccessSnackbar('Rezerwacja została zaktualizowana');
      setEditReservation(null);
    } catch (error) {
      openErrorSnackbar('Nie udało się zaktualizować rezerwacji');
    }
  };

  const filteredReservations = filterReservations(reservations, searchTerm, statusFilter);

  const hasCreatedAt = filteredReservations.some((r: any) => r.createdAt);
  
  const sortedReservations = hasCreatedAt
    ? [...filteredReservations].sort((a, b) => {
        const dateA = new Date((a as any).createdAt).getTime();
        const dateB = new Date((b as any).createdAt).getTime();
        return dateB - dateA;
      })
    : [...filteredReservations].reverse();

  const stats = {
    total: reservations.length,
    pending: reservations.filter(r => r.status === ReservationStatus.PENDING).length,
    confirmed: reservations.filter(r => r.status === ReservationStatus.CONFIRMED).length,
    completed: reservations.filter(r => r.status === ReservationStatus.COMPLETED).length,
    canceled: reservations.filter(r => r.status === ReservationStatus.CANCELED).length,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageTitle title="Moje rezerwacje" />
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageTitle title="Moje rezerwacje" />
        <Card>
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Błąd ładowania rezerwacji</h3>
            <p className="text-muted-foreground">
              Nie udało się pobrać listy rezerwacji. Spróbuj odświeżyć stronę.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageTitle title="Moje rezerwacje" />

      
      {reservations.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">Wszystkie</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{stats.total}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 font-medium">Oczekujące</p>
                  <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">{stats.pending}</p>
                </div>
                <Hourglass className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700 dark:text-green-300 font-medium">Potwierdzone</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">{stats.confirmed}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-700 dark:text-purple-300 font-medium">Zakończone</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">{stats.completed}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-700 dark:text-red-300 font-medium">Anulowane</p>
                  <p className="text-2xl font-bold text-red-900 dark:text-red-100">{stats.canceled}</p>
                </div>
                <Ban className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      
      <Card>
        <CardHeader className="bg-muted/30 pb-3 pt-3">
          <CardTitle className="text-lg">Filtry i wyszukiwanie</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Szukaj po pojeździe..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <UISelect
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as ReservationStatus | 'ALL')}
              >
                <SelectTrigger>
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filtruj status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Wszystkie</SelectItem>
                  <SelectItem value={ReservationStatus.PENDING}>Oczekująca</SelectItem>
                  <SelectItem value={ReservationStatus.CONFIRMED}>Potwierdzona</SelectItem>
                  <SelectItem value={ReservationStatus.CANCELED}>Anulowana</SelectItem>
                  <SelectItem value={ReservationStatus.COMPLETED}>Zakończona</SelectItem>
                </SelectContent>
              </UISelect>
            </div>
          </div>
        </CardContent>
      </Card>

      {sortedReservations.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="p-12 text-center">
            <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
              <Calendar className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">
              {searchTerm || statusFilter !== 'ALL' ? 'Brak wyników' : 'Brak rezerwacji'}
            </h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Nie znaleziono rezerwacji spełniających kryteria wyszukiwania. Spróbuj zmienić filtry lub wyszukiwaną frazę.'
                : 'Nie masz jeszcze żadnych rezerwacji. Zarezerwuj pojazd, aby rozpocząć.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {sortedReservations.map((reservation) => {
            const statusColor = 
              reservation.status === ReservationStatus.PENDING ? '#eab308' :
              reservation.status === ReservationStatus.CONFIRMED ? '#22c55e' :
              reservation.status === ReservationStatus.COMPLETED ? '#a855f7' :
              '#ef4444';

            return (
            <Card 
              key={reservation.id} 
              className="hover:shadow-lg transition-all duration-200 border-l-4"
              style={{ borderLeftColor: statusColor }}
            >
              <CardHeader className="pb-3 bg-muted/30">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden grid place-items-center shrink-0 border-2 border-border">
                      {reservation.vehicleId?.photos?.[0]?.url ? (
                        <img
                          src={reservation.vehicleId.photos[0].url}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <Car className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg font-semibold mb-1">
                        {reservation.vehicleId?.make} {reservation.vehicleId?.vehicleModel}
                      </CardTitle>
                      {reservation.vehicleId?.licensePlate && (
                        <Badge variant="outline" className="font-mono">
                          {reservation.vehicleId.licensePlate}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Badge variant={getReservationStatusBadgeVariant(reservation.status)} className="text-sm px-3 py-1">
                    {getReservationStatusLabel(reservation.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-primary/10 rounded">
                        <Calendar className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-semibold text-sm">Data rozpoczęcia</span>
                    </div>
                    <div className="ml-8 space-y-1">
                      <p className="text-sm font-medium">
                        {format(new Date(reservation.startDate), 'dd MMMM yyyy', { locale: pl })}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{format(new Date(reservation.startDate), 'HH:mm')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-primary/10 rounded">
                        <Calendar className="h-4 w-4 text-primary" />
                      </div>
                      <span className="font-semibold text-sm">Data zakończenia</span>
                    </div>
                    <div className="ml-8 space-y-1">
                      <p className="text-sm font-medium">
                        {format(new Date(reservation.endDate), 'dd MMMM yyyy', { locale: pl })}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{format(new Date(reservation.endDate), 'HH:mm')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-muted/20 rounded-lg border-t border-b">
                  <div className="flex items-center gap-2 text-sm">
                    <Car className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">Miejsca:</span>
                    <span className="font-medium">{reservation.vehicleId?.seatingCapacity ?? '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Car className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">Skrzynia:</span>
                    <span className="font-medium">
                      {reservation.vehicleId?.transmission
                        ? transmissionTypeLabels[reservation.vehicleId.transmission]
                        : '—'}
                    </span>
                  </div>
                </div>

                
                {reservation.purpose && (
                  <div className="p-3 bg-muted/20 rounded-lg border">
                    <span className="text-xs text-muted-foreground">Cel rezerwacji</span>
                    <p className="text-sm mt-1 font-medium">{reservation.purpose}</p>
                  </div>
                )}

                {canCancelReservation(reservation.status, reservation.startDate) && (
                  <div className="pt-4 border-t flex flex-wrap items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleOpenEditDialog(reservation)}
                      className="hover:bg-primary hover:text-primary-foreground"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edytuj rezerwację
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCancelReservation(reservation.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                    >
                      <Ban className="h-4 w-4 mr-2" />
                      Anuluj rezerwację
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenReportDialog(reservation.vehicleId?.id || '')}
                      className="hover:bg-orange-50 hover:text-orange-700 dark:hover:bg-orange-950"
                    >
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Zgłoś problem
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenCarSharingDialog(reservation.id)}
                      className="hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950"
                    >
                      <UsersRound className="h-4 w-4 mr-2" />
                      Dodaj do współdzielenia
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!editReservation} onOpenChange={() => setEditReservation(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edytuj rezerwację</DialogTitle>
            <DialogDescription>
              Zmień daty i czas rezerwacji lub cel jej użycia.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Data i godzina rozpoczęcia</Label>
              <Input
                type="datetime-local"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Data i godzina zakończenia</Label>
              <Input
                type="datetime-local"
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Cel rezerwacji (opcjonalnie)</Label>
              <Textarea
                value={editPurpose}
                onChange={(e) => setEditPurpose(e.target.value)}
                placeholder="Wprowadź cel rezerwacji..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditReservation(null)}>
                Anuluj
              </Button>
              <Button onClick={handleUpdateReservation}>Zaktualizuj rezerwację</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Zgłoś problem z pojazdem</DialogTitle>
            <DialogDescription>
              Opisz problem z pojazdem, który znalazłeś podczas jego użytkowania.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Typ zgłoszenia</Label>
              <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ReportType.DAMAGE}>Uszkodzenie pojazdu</SelectItem>
                  <SelectItem value={ReportType.TECHNICAL}>Problem techniczny</SelectItem>
                  <SelectItem value={ReportType.ACCIDENT}>Wypadek</SelectItem>
                  <SelectItem value={ReportType.SERVICE}>Konieczność serwisu</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Opis</Label>
              <Textarea
                rows={5}
                placeholder="Opisz problem..."
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
              />
            </div>
            
            
            <div className="space-y-1.5">
              <Label>Zdjęcia (opcjonalnie)</Label>
              <div className="space-y-2">
                <input
                  ref={reportFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleReportPhotoSelect}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => reportFileInputRef.current?.click()}
                  className="w-full"
                  disabled={reportPhotos.length >= 5}
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Dodaj zdjęcia ({reportPhotos.length}/5)
                </Button>
                
                {reportPhotoPreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {reportPhotoPreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() => removeReportPhoto(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReportOpen(false)}>
                Anuluj
              </Button>
              <Button
                onClick={handleSubmitReport}
                disabled={!reportType || reportDescription.trim().length < 5 || isCreatingReport}
              >
                Wyślij zgłoszenie
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      
      <Dialog open={carSharingOpen} onOpenChange={setCarSharingOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dodaj do współdzielenia</DialogTitle>
            <DialogDescription>
              Udostępnij miejsca w pojeździe innym użytkownikom
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Lokalizacja wyjazdu</Label>
              <Input
                placeholder="np. Warszawa, ul. Marszałkowska 100"
                value={departureLocation}
                onChange={(e) => setDepartureLocation(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data wyjazdu</Label>
                <Input
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Godzina wyjazdu</Label>
                <Input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Lokalizacja powrotu</Label>
              <Input
                placeholder="np. Warszawa, ul. Marszałkowska 100"
                value={returnLocation}
                onChange={(e) => setReturnLocation(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data powrotu</Label>
                <Input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Godzina powrotu</Label>
                <Input
                  type="time"
                  value={returnTime}
                  onChange={(e) => setReturnTime(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Liczba wolnych miejsc</Label>
              <Input
                type="number"
                min="1"
                max="10"
                value={availableSeats}
                onChange={(e) => setAvailableSeats(parseInt(e.target.value) || 1)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCarSharingOpen(false)}>
                Anuluj
              </Button>
              <Button
                onClick={handleSubmitCarSharing}
                disabled={!departureLocation || !departureDate || !departureTime || !returnLocation || !returnDate || !returnTime || isCreating}
              >
                {isCreating ? 'Udostępnianie...' : 'Udostępnij w współdzieleniu'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReservationsPage;
