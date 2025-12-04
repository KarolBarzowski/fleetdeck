import PageTitle from '@components/PageTitle';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { Calendar, Car, Wrench, Image as ImageIcon, Eye, AlertCircle, CheckCircle2, Clock, XCircle, ChevronLeft, ChevronRight, Maximize2, Download } from 'lucide-react';
import { useListReportsQuery, ReportStatus, ReportType, ReportPhoto } from '@store/services/reportsService';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@components/ui/dialog';
import { useState, useEffect } from 'react';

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

const statusBadgeVariants: Record<ReportStatus, 'default' | 'destructive' | 'secondary' | 'outline' | 'success' | 'warning' | 'primary'> = {
  OPEN: 'primary',
  IN_PROGRESS: 'warning',
  RESOLVED: 'success',
  REJECTED: 'destructive',
};

export default function MyReportsPage() {
  const { data: reports = [], isLoading } = useListReportsQuery();
  const [viewPhotosOpen, setViewPhotosOpen] = useState(false);
  const [selectedReportPhotos, setSelectedReportPhotos] = useState<ReportPhoto[]>([]);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  useEffect(() => {
    if (!viewPhotosOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && selectedReportPhotos.length > 1) {
        setSelectedPhotoIndex((prev) => 
          prev === 0 ? selectedReportPhotos.length - 1 : prev - 1
        );
      } else if (e.key === 'ArrowRight' && selectedReportPhotos.length > 1) {
        setSelectedPhotoIndex((prev) => 
          prev === selectedReportPhotos.length - 1 ? 0 : prev + 1
        );
      } else if (e.key === 'Escape') {
        setViewPhotosOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewPhotosOpen, selectedReportPhotos.length]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageTitle title="Moje zgłoszenia" />
        <div>Ładowanie…</div>
      </div>
    );
  }

  const stats = {
    total: reports.length,
    open: reports.filter(r => r.status === ReportStatus.OPEN).length,
    inProgress: reports.filter(r => r.status === ReportStatus.IN_PROGRESS).length,
    resolved: reports.filter(r => r.status === ReportStatus.RESOLVED).length,
    rejected: reports.filter(r => r.status === ReportStatus.REJECTED).length,
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
      <PageTitle title="Moje zgłoszenia" />

      
      {reports.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 font-medium truncate">Wszystkie</p>
                  <p className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">{stats.total}</p>
                </div>
                <AlertCircle className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 flex-shrink-0" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-orange-700 dark:text-orange-300 font-medium truncate">Otwarte</p>
                  <p className="text-xl sm:text-2xl font-bold text-orange-900 dark:text-orange-100">{stats.open}</p>
                </div>
                <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 flex-shrink-0" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-yellow-700 dark:text-yellow-300 font-medium truncate">W toku</p>
                  <p className="text-xl sm:text-2xl font-bold text-yellow-900 dark:text-yellow-100">{stats.inProgress}</p>
                </div>
                <Wrench className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500 flex-shrink-0" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-green-700 dark:text-green-300 font-medium truncate">Rozwiązane</p>
                  <p className="text-xl sm:text-2xl font-bold text-green-900 dark:text-green-100">{stats.resolved}</p>
                </div>
                <CheckCircle2 className="h-6 w-6 sm:h-8 sm:w-8 text-green-500 flex-shrink-0" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-950 dark:to-red-900">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 font-medium truncate">Odrzucone</p>
                  <p className="text-xl sm:text-2xl font-bold text-red-900 dark:text-red-100">{stats.rejected}</p>
                </div>
                <XCircle className="h-6 w-6 sm:h-8 sm:w-8 text-red-500 flex-shrink-0" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {reports.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="p-6 sm:p-8 md:p-12 text-center">
            <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-muted rounded-full flex items-center justify-center mb-4 sm:mb-6">
              <Wrench className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg sm:text-xl font-semibold mb-2">Brak zgłoszeń</h3>
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground max-w-md mx-auto px-4">
              Nie masz jeszcze żadnych zgłoszeń. Utwórz nowe zgłoszenie, aby zgłosić problem lub uszkodzenie pojazdu.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:gap-4">
          {reports.map((r, index) => (
            <Card 
              key={r.id} 
              className="hover:shadow-lg transition-all duration-200 border-l-4"
              style={{
                borderLeftColor: 
                  r.status === ReportStatus.OPEN ? '#f97316' :
                  r.status === ReportStatus.IN_PROGRESS ? '#eab308' :
                  r.status === ReportStatus.RESOLVED ? '#22c55e' :
                  '#ef4444'
              }}
            >
              <CardHeader className="pb-3 pt-3 bg-muted/30">
                <div className="flex items-start sm:items-center justify-between flex-wrap gap-2 sm:gap-3">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="p-1.5 sm:p-2 bg-primary/10 rounded-lg flex-shrink-0">
                      <Wrench className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-base sm:text-lg font-semibold break-words">
                        {typeLabels[r.type]}
                      </CardTitle>
                      <span className="text-xs font-mono text-muted-foreground">
                        Zgłoszenie #{index + 1}
                      </span>
                    </div>
                  </div>
                  <Badge 
                    variant={statusBadgeVariants[r.status]}
                    className="text-xs sm:text-sm px-2 sm:px-3 py-1 flex-shrink-0"
                  >
                    {statusLabels[r.status]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 pt-3 sm:pt-4">
                <div className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-muted/30 rounded-lg">
                  <Car className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-sm sm:text-base break-words">
                      {r.vehicleId?.make} {r.vehicleId?.vehicleModel}
                    </span>
                    <span className="text-muted-foreground ml-1 sm:ml-2 text-xs sm:text-sm whitespace-nowrap">
                      [{r.vehicleId?.licensePlate}]
                    </span>
                  </div>
                </div>
                
                <div className="p-2 sm:p-3 bg-muted/20 rounded-lg border">
                  <p className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed break-words">{r.description}</p>
                </div>
                
                
                {r.photos && r.photos.length > 0 && (
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-primary/10 rounded">
                        <ImageIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold">Zdjęcia ({r.photos.length})</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
                      {r.photos.slice(0, 4).map((photo, photoIndex) => (
                        <div 
                          key={photo.id} 
                          className="relative group cursor-pointer overflow-hidden rounded-lg bg-muted touch-manipulation"
                          onClick={() => {
                            setSelectedReportPhotos(r.photos!);
                            setSelectedPhotoIndex(photoIndex);
                            setViewPhotosOpen(true);
                          }}
                        >
                          <img
                            src={photo.thumbUrl || photo.url}
                            alt="Zdjęcie zgłoszenia"
                            className="w-full h-24 sm:h-28 md:h-32 object-cover transition-all duration-300 group-hover:scale-110 pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                          <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                            <div className="bg-black/70 text-white text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              <span className="hidden sm:inline">Zobacz</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {r.photos.length > 4 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedReportPhotos(r.photos!);
                          setSelectedPhotoIndex(0);
                          setViewPhotosOpen(true);
                        }}
                        className="w-full hover:bg-primary hover:text-primary-foreground transition-colors text-xs sm:text-sm py-2 sm:py-1.5"
                      >
                        <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                        Zobacz wszystkie zdjęcia ({r.photos.length})
                      </Button>
                    )}
                  </div>
                )}
                
                <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground pt-2 border-t">
                  <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="font-medium text-xs sm:text-sm break-words">
                    {format(new Date(r.createdAt), 'dd MMM yyyy, HH:mm', { locale: pl })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      
      <Dialog open={viewPhotosOpen} onOpenChange={setViewPhotosOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl md:max-w-4xl lg:max-w-6xl max-h-[95vh] sm:max-h-[90vh] p-0 gap-0">
          <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b">
            <DialogTitle className="text-lg sm:text-xl">Zdjęcia zgłoszenia</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {selectedReportPhotos.length} {selectedReportPhotos.length === 1 ? 'zdjęcie' : selectedReportPhotos.length < 5 ? 'zdjęcia' : 'zdjęć'}
            </DialogDescription>
          </DialogHeader>
          
          
          <div className="relative bg-black/5 dark:bg-black/20 p-3 sm:p-4 md:p-6">
            <div className="relative aspect-video max-h-[50vh] sm:max-h-[60vh] mx-auto rounded-lg overflow-hidden bg-muted shadow-lg">
              {selectedReportPhotos[selectedPhotoIndex] && (
                <>
                  <img
                    src={selectedReportPhotos[selectedPhotoIndex].url}
                    alt={`Zdjęcie ${selectedPhotoIndex + 1} z ${selectedReportPhotos.length}`}
                    className="w-full h-full object-contain"
                  />
                  
                  {selectedReportPhotos.length > 1 && (
                    <>
                      <button
                        onClick={() => setSelectedPhotoIndex((prev) => 
                          prev === 0 ? selectedReportPhotos.length - 1 : prev - 1
                        )}
                        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/90 active:bg-black text-white p-2 sm:p-2.5 rounded-full transition-colors z-10 touch-manipulation"
                        aria-label="Poprzednie zdjęcie"
                      >
                        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                      </button>
                      <button
                        onClick={() => setSelectedPhotoIndex((prev) => 
                          prev === selectedReportPhotos.length - 1 ? 0 : prev + 1
                        )}
                        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/90 active:bg-black text-white p-2 sm:p-2.5 rounded-full transition-colors z-10 touch-manipulation"
                        aria-label="Następne zdjęcie"
                      >
                        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                      </button>
                    </>
                  )}
                  
                  <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 bg-black/70 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm">
                    {selectedPhotoIndex + 1} / {selectedReportPhotos.length}
                  </div>
                  
                  <div className="absolute top-2 sm:top-4 right-2 sm:right-4 flex gap-1.5 sm:gap-2">
                    <button
                      onClick={() => window.open(selectedReportPhotos[selectedPhotoIndex].url, '_blank')}
                      className="bg-black/70 hover:bg-black/90 active:bg-black text-white p-2 sm:p-2.5 rounded-lg transition-colors touch-manipulation"
                      aria-label="Powiększ zdjęcie"
                    >
                      <Maximize2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>
                    <a
                      href={selectedReportPhotos[selectedPhotoIndex].url}
                      download
                      className="bg-black/70 hover:bg-black/90 active:bg-black text-white p-2 sm:p-2.5 rounded-lg transition-colors touch-manipulation inline-flex items-center justify-center"
                      aria-label="Pobierz zdjęcie"
                    >
                      <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          
          {selectedReportPhotos.length > 1 && (
            <div className="px-3 sm:px-4 md:px-6 pb-3 sm:pb-4 md:pb-6 border-t bg-muted/30">
              <div className="flex gap-1.5 sm:gap-2 overflow-x-auto py-3 sm:py-4 -mx-1 sm:-mx-2 px-1 sm:px-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
                {selectedReportPhotos.map((photo, index) => (
                  <button
                    key={photo.id}
                    onClick={() => setSelectedPhotoIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all touch-manipulation ${
                      index === selectedPhotoIndex
                        ? 'border-primary scale-105 sm:scale-110 shadow-lg'
                        : 'border-border hover:border-primary/50 opacity-70 hover:opacity-100 active:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.thumbUrl || photo.url}
                      alt={`Miniatura ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

