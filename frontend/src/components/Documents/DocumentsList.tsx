import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { Badge } from '@components/ui/badge';
import {
  FileText,
  Download,
  Trash2,
  Archive,
  ArchiveRestore,
  Calendar,
  Eye,
  Tag,
  AlertCircle,
} from 'lucide-react';
import {
  IDocument,
  DocumentCategory,
  useDeleteDocumentMutation,
  useArchiveDocumentMutation,
} from '@store/services/documentsService';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { useSnackbar } from '@hooks/useSnackbar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@components/ui/dialog';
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

const categoryColors: Record<DocumentCategory, string> = {
  INVOICE: 'bg-blue-500',
  SERVICE_RECORD: 'bg-green-500',
  REPAIR_DOCUMENTATION: 'bg-orange-500',
  INSURANCE_POLICY: 'bg-purple-500',
  REGISTRATION: 'bg-indigo-500',
  TECHNICAL_INSPECTION: 'bg-yellow-500',
  LEASING_CONTRACT: 'bg-pink-500',
  PURCHASE_RECEIPT: 'bg-teal-500',
  OTHER: 'bg-gray-500',
};

interface DocumentsListProps {
  documents: IDocument[];
  entityType: string;
  entityId: string;
  onRefresh?: () => void;
}

export default function DocumentsList({
  documents,
  entityType,
  entityId,
  onRefresh,
}: DocumentsListProps) {
  const [deleteDocument] = useDeleteDocumentMutation();
  const [archiveDocument] = useArchiveDocumentMutation();
  const { openSuccessSnackbar, openErrorSnackbar } = useSnackbar();
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [documentToDelete, setDocumentToDelete] = React.useState<IDocument | null>(null);
  const [previewDialogOpen, setPreviewDialogOpen] = React.useState(false);
  const [documentToPreview, setDocumentToPreview] = React.useState<IDocument | null>(null);

  const handleDelete = async (document: IDocument) => {
    setDocumentToDelete(document);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!documentToDelete) return;

    try {
      await deleteDocument(documentToDelete.id).unwrap();
      openSuccessSnackbar('Dokument został usunięty');
      onRefresh?.();
    } catch (error: any) {
      openErrorSnackbar(error?.data?.error || 'Nie udało się usunąć dokumentu');
    } finally {
      setDeleteDialogOpen(false);
      setDocumentToDelete(null);
    }
  };

  const handleArchive = async (document: IDocument, isArchived: boolean) => {
    try {
      await archiveDocument({ id: document.id, isArchived }).unwrap();
      openSuccessSnackbar(isArchived ? 'Dokument zarchiwizowany' : 'Dokument przywrócony z archiwum');
      onRefresh?.();
    } catch (error: any) {
      openErrorSnackbar(error?.data?.error || 'Nie udało się zmienić statusu dokumentu');
    }
  };

  const handlePreview = (document: IDocument) => {
    setDocumentToPreview(document);
    setPreviewDialogOpen(true);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isExpiringSoon = (expirationDate?: string): boolean => {
    if (!expirationDate) return false;
    const expDate = new Date(expirationDate);
    const now = new Date();
    const daysUntilExpiry = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  };

  const filteredDocuments = documents.filter((doc) => doc.entityType === entityType && doc.entityId === entityId);

  if (filteredDocuments.length === 0) {
    return (
      <Card>
        <CardContent className="p-4 sm:p-6 md:p-8 text-center">
          <FileText className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-3 sm:mb-4" />
          <h3 className="text-sm sm:text-base md:text-lg font-semibold mb-1.5 sm:mb-2 break-words">Brak dokumentów</h3>
          <p className="text-muted-foreground text-xs sm:text-sm px-2">
            Nie ma jeszcze żadnych dokumentów dla tego elementu.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-3 pt-3 bg-muted/30">
          <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 sm:gap-2">
            <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
            Dokumenty ({filteredDocuments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-3 sm:pt-4 px-3 sm:px-6 pb-3 sm:pb-6">
          <div className="space-y-2 sm:space-y-3">
            {filteredDocuments.map((document) => (
              <div
                key={document.id}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 p-2.5 sm:p-3 border rounded-lg hover:bg-muted/50 transition-colors ${
                  document.isArchived ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0 w-full sm:w-auto">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center shrink-0 ${categoryColors[document.category]} text-white`}
                  >
                    <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h4 className="font-medium text-xs sm:text-sm break-words">
                        {document.title}
                      </h4>
                      <Badge
                        variant="outline"
                        className="text-xs px-1.5 py-0.5 flex-shrink-0"
                      >
                        {categoryLabels[document.category]}
                      </Badge>
                      {document.isArchived && (
                        <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                          Zarchiwizowany
                        </Badge>
                      )}
                      {isExpiringSoon(document.expirationDate) && (
                        <Badge variant="destructive" className="text-xs px-1.5 py-0.5">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Wygasa wkrótce
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-xs text-muted-foreground flex-wrap">
                      <span className="break-words">{document.file.fileName}</span>
                      <span className="whitespace-nowrap">{formatFileSize(document.file.fileSize)}</span>
                      {document.documentDate && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 flex-shrink-0" />
                          <span>
                            {format(new Date(document.documentDate), 'dd MMM yyyy', { locale: pl })}
                          </span>
                        </div>
                      )}
                      {document.expirationDate && (
                        <div className="flex items-center gap-1">
                          <span className="text-xs">
                            Wygasa:{' '}
                            {format(new Date(document.expirationDate), 'dd MMM yyyy', { locale: pl })}
                          </span>
                        </div>
                      )}
                    </div>
                    {document.description && (
                      <p className="text-xs text-muted-foreground mt-1 break-words">{document.description}</p>
                    )}
                    {document.tags && document.tags.length > 0 && (
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        <Tag className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                        {document.tags.map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs px-1 py-0.5">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2 self-start sm:self-center flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handlePreview(document)}
                    className="h-8 sm:h-9 w-8 sm:w-9 p-0 touch-manipulation"
                    aria-label="Podgląd dokumentu"
                  >
                    <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Button>
                  <a
                    href={document.file.url}
                    download={document.file.fileName}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 sm:h-9 w-8 sm:w-9 p-0 touch-manipulation"
                      aria-label="Pobierz dokument"
                    >
                      <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Button>
                  </a>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleArchive(document, !document.isArchived)}
                    className="h-8 sm:h-9 w-8 sm:w-9 p-0 touch-manipulation"
                    aria-label={document.isArchived ? 'Przywróć z archiwum' : 'Archiwizuj'}
                  >
                    {document.isArchived ? (
                      <ArchiveRestore className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    ) : (
                      <Archive className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(document)}
                    className="h-8 sm:h-9 w-8 sm:w-9 p-0 text-destructive hover:text-destructive touch-manipulation"
                    aria-label="Usuń dokument"
                  >
                    <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-4xl max-h-[90vh] p-0 gap-0">
          <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b">
            <DialogTitle className="text-base sm:text-lg break-words">
              {documentToPreview?.title}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {documentToPreview?.file.fileName} • {formatFileSize(documentToPreview?.file.fileSize || 0)}
            </DialogDescription>
          </DialogHeader>
          <div className="p-3 sm:p-4 md:p-6 overflow-auto max-h-[calc(90vh-120px)]">
            {documentToPreview && (
              <iframe
                src={documentToPreview.file.url}
                className="w-full h-full min-h-[400px] sm:min-h-[500px] rounded border"
                title={documentToPreview.title}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Usunąć dokument?</AlertDialogTitle>
            <AlertDialogDescription>
              Czy na pewno chcesz usunąć dokument "{documentToDelete?.title}"? Ta operacja jest nieodwracalna.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Anuluj</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground">
              Usuń
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

