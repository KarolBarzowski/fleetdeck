import * as React from 'react';
import { Button } from '@components/ui/button';
import { Plus, FileText } from 'lucide-react';
import DocumentsList from '@components/Documents/DocumentsList';
import DocumentUploadDialog from '@components/Documents/DocumentUploadDialog';
import { useListDocumentsQuery } from '@store/services/documentsService';
import { DocumentEntityType } from '@store/services/documentsService';
import AppLoader from '@components/Loaders/AppLoader';

interface DocumentsTabProps {
  vehicleId: string;
}

export default function DocumentsTab({ vehicleId }: DocumentsTabProps) {
  const [uploadDialogOpen, setUploadDialogOpen] = React.useState(false);
  const {
    data: documentsResponse,
    isLoading,
    refetch,
  } = useListDocumentsQuery({
    entityType: DocumentEntityType.VEHICLE,
    entityId: vehicleId,
  });

  const documents = documentsResponse?.data || [];

  if (isLoading) {
    return <AppLoader />;
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <FileText className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
          <h3 className="text-sm sm:text-base md:text-lg font-semibold break-words">Dokumenty pojazdu</h3>
        </div>
        <Button
          onClick={() => setUploadDialogOpen(true)}
          size="sm"
          className="text-xs sm:text-sm h-8 sm:h-9 touch-manipulation flex-shrink-0"
          icon={<Plus />}
        >
          <span className="hidden sm:inline">Dodaj dokument</span>
          <span className="sm:hidden">Dodaj</span>
        </Button>
      </div>

      <DocumentsList
        documents={documents}
        entityType={DocumentEntityType.VEHICLE}
        entityId={vehicleId}
        onRefresh={() => refetch()}
      />

      <DocumentUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        entityType={DocumentEntityType.VEHICLE}
        entityId={vehicleId}
        onSuccess={() => refetch()}
      />
    </div>
  );
}

