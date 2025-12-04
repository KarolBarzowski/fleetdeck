import * as React from 'react';
import { useDropzone } from 'react-dropzone';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@components/ui/dialog';
import { Label } from '@components/ui/label';
import { Input } from '@components/ui/input';
import { Textarea } from '@components/ui/textarea';
import { Button } from '@components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import {
  DocumentCategory,
  DocumentEntityType,
  useCreateDocumentMutation,
} from '@store/services/documentsService';
import { useSnackbar } from '@hooks/useSnackbar';
import { Upload, FileText, X, Calendar, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'text/plain': ['.txt'],
  'text/csv': ['.csv'],
};

const categoryLabels: Record<DocumentCategory, string> = {
  INVOICE: 'Faktura',
  SERVICE_RECORD: 'Dokumentacja serwisu',
  REPAIR_DOCUMENTATION: 'Dokumentacja naprawy',
  INSURANCE_POLICY: 'Polisa ubezpieczeniowa',
  REGISTRATION: 'Rejestracja',
  TECHNICAL_INSPECTION: 'Przegląd techniczny',
  LEASING_CONTRACT: 'Umowa leasingowa',
  PURCHASE_RECEIPT: 'Paragon zakupu',
  OTHER: 'Inne',
};

interface DocumentUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: DocumentEntityType;
  entityId: string;
  onSuccess?: () => void;
}

export default function DocumentUploadDialog({
  open,
  onOpenChange,
  entityType,
  entityId,
  onSuccess,
}: DocumentUploadDialogProps) {
  const [file, setFile] = React.useState<File | null>(null);
  const [category, setCategory] = React.useState<DocumentCategory>(DocumentCategory.OTHER);
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [documentDate, setDocumentDate] = React.useState('');
  const [expirationDate, setExpirationDate] = React.useState('');
  const [tags, setTags] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const [createDocument, { isLoading }] = useCreateDocumentMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: ACCEPTED_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
    onDrop: (acceptedFiles, rejectedFiles) => {
      setError(null);
      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors[0]?.code === 'file-too-large') {
          setError('Plik jest zbyt duży. Maksymalny rozmiar to 10MB.');
        } else if (rejection.errors[0]?.code === 'file-invalid-type') {
          setError('Nieobsługiwany typ pliku.');
        } else {
          setError('Nie udało się wczytać pliku.');
        }
        return;
      }
      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
        if (!title) {
          setTitle(acceptedFiles[0].name.replace(/\.[^/.]+$/, ''));
        }
      }
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!file) {
      setError('Wybierz plik do przesłania');
      return;
    }

    if (!title.trim()) {
      setError('Tytuł dokumentu jest wymagany');
      return;
    }

    try {
      const tagsArray = tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      await createDocument({
        data: {
          entityType,
          entityId,
          category,
          title: title.trim(),
          description: description.trim() || undefined,
          documentDate: documentDate || undefined,
          expirationDate: expirationDate || undefined,
          tags: tagsArray.length > 0 ? tagsArray : undefined,
        },
        file,
      }).unwrap();

      openSuccessSnackbar('Dokument został przesłany');
      handleClose();
      onSuccess?.();
    } catch (error: any) {
      openErrorSnackbar(error?.data?.error || 'Nie udało się przesłać dokumentu');
    }
  };

  const handleClose = () => {
    setFile(null);
    setCategory(DocumentCategory.OTHER);
    setTitle('');
    setDescription('');
    setDocumentDate('');
    setExpirationDate('');
    setTags('');
    setError(null);
    onOpenChange(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-lg md:max-w-2xl max-h-[90vh] overflow-y-auto px-3 sm:px-6">
        <DialogHeader className="px-0">
          <DialogTitle className="text-sm sm:text-base md:text-lg break-words">Dodaj dokument</DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Prześlij dokument dla {entityType === DocumentEntityType.VEHICLE ? 'pojazdu' : 'elementu'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
          <div className="space-y-2">
            <Label className="text-xs sm:text-sm">Plik dokumentu *</Label>
            {!file ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-4 sm:p-6 md:p-8 text-center cursor-pointer transition-colors touch-manipulation ${
                  isDragActive
                    ? 'border-primary bg-primary/10'
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="h-6 w-6 sm:h-8 sm:w-8 md:h-10 md:w-10 mx-auto mb-2 sm:mb-3 md:mb-4 text-muted-foreground" />
                <p className="text-xs sm:text-sm md:text-base font-medium mb-1 break-words">
                  {isDragActive ? 'Upuść plik tutaj' : 'Kliknij lub przeciągnij plik'}
                </p>
                <p className="text-xs text-muted-foreground px-2 break-words">
                  PDF, DOC, DOCX, XLS, XLSX, JPG, PNG, TXT, CSV (max 10MB)
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                <FileText className="h-8 w-8 sm:h-10 sm:w-10 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium break-words">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setFile(null)}
                  className="h-8 w-8 p-0 touch-manipulation"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="text-xs sm:text-sm">
              Kategoria *
            </Label>
            <Select value={category} onValueChange={(value) => setCategory(value as DocumentCategory)}>
              <SelectTrigger id="category" className="h-9 sm:h-10 text-sm sm:text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(categoryLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-xs sm:text-sm">
              Tytuł dokumentu *
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Np. Faktura serwisu 2024"
              className="text-sm sm:text-base h-9 sm:h-10"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-xs sm:text-sm">
              Opis (opcjonalnie)
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Dodatkowe informacje o dokumencie"
              rows={3}
              className="text-sm sm:text-base resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="documentDate" className="text-xs sm:text-sm flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Data dokumentu (opcjonalnie)
            </Label>
            <Input
              id="documentDate"
              type="date"
              value={documentDate}
              onChange={(e) => setDocumentDate(e.target.value)}
              max={format(new Date(), 'yyyy-MM-dd')}
              className="text-sm sm:text-base h-9 sm:h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expirationDate" className="text-xs sm:text-sm flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Data wygaśnięcia (opcjonalnie)
            </Label>
            <Input
              id="expirationDate"
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              min={documentDate || undefined}
              className="text-sm sm:text-base h-9 sm:h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags" className="text-xs sm:text-sm">
              Tagi (opcjonalnie)
            </Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="np. ważne, serwis, faktura (oddzielone przecinkami)"
              className="text-sm sm:text-base h-9 sm:h-10"
            />
            <p className="text-xs text-muted-foreground">
              Oddziel tagi przecinkami dla łatwiejszego wyszukiwania
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-2 sm:p-3 flex items-start gap-2">
              <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-xs sm:text-sm text-destructive break-words">{error}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-2 sm:pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleClose} className="w-full sm:w-auto text-sm sm:text-base h-9 sm:h-10">
              Anuluj
            </Button>
            <Button
              type="submit"
              disabled={isLoading || !file || !title.trim()}
              className="w-full sm:w-auto text-sm sm:text-base h-9 sm:h-10 touch-manipulation"
            >
              {isLoading ? 'Przesyłanie...' : 'Prześlij dokument'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

