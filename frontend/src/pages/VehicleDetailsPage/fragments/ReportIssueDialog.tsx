import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@components/ui/dialog';
import { Label } from '@components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { Textarea } from '@components/ui/textarea';
import { Button } from '@components/ui/button';
import { useCreateReportMutation, ReportType } from '@store/services/reportsService';
import { useSnackbar } from '@hooks/useSnackbar';
import { Image as ImageIcon, X } from 'lucide-react';

export default function ReportIssueDialog({
  open,
  onOpenChange,
  vehicleId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  vehicleId: string;
}) {
  const [type, setType] = useState<ReportType | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [createReport, { isLoading }] = useCreateReportMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos = Array.from(files);
    if (photos.length + newPhotos.length > 5) {
      openErrorSnackbar('Możesz dodać maksymalnie 5 zdjęć');
      return;
    }

    setPhotos([...photos, ...newPhotos]);

    newPhotos.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPhotoPreviews((prev) => [...prev, result]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
    setPhotoPreviews(photoPreviews.filter((_, i) => i !== index));
  };

  const canSubmit = !!type && description.trim().length >= 5;

  const submit = async () => {
    if (!canSubmit) return;
    
    const formData = new FormData();
    formData.append('vehicleId', vehicleId);
    formData.append('type', type!);
    formData.append('description', description);
    
    photos.forEach((photo) => {
      formData.append('photos', photo);
    });

    try {
      await createReport(formData as any).unwrap();
      openSuccessSnackbar('Zgłoszenie zostało wysłane');
      onOpenChange(false);
      setType(undefined);
      setDescription('');
      setPhotos([]);
      setPhotoPreviews([]);
    } catch {
      openErrorSnackbar('Nie udało się wysłać zgłoszenia');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
            <Select value={type} onValueChange={(v) => setType(v as ReportType)}>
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          
          
          <div className="space-y-1.5">
            <Label>Zdjęcia (opcjonalnie)</Label>
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
                disabled={photos.length >= 5}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                Dodaj zdjęcia ({photos.length}/5)
              </Button>
              
              {photoPreviews.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {photoPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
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
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Anuluj
            </Button>
            <Button onClick={submit} disabled={!canSubmit || isLoading}>
              Wyślij zgłoszenie
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


