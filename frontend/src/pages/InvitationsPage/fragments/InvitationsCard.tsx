import React, { useMemo, useState } from 'react';
import { CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import {
  useDeleteInvitationByIdMutation,
  useGetInvitationsQuery,
  useResendInvitationByIdMutation,
  useUpdateInvitationStatusByIdMutation,
} from '@store/services/tenantsService';
import { DataTable } from '@components/DataTable/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { IInvitation } from 'tenants-types';
import {
  getInvitationStatusLabel,
  InvitationStatusBadge,
} from '@components/InvitationStatusBadge/InvitationStatusBadge';
import { DataTableColumnHeader } from '@components/DataTable/DataTableColumnHeader';
import { DataTableActions, IActions } from '@components/DataTable/DataTableActions';
import { Ban, Send, Trash } from 'lucide-react';
import { InvitationStatus } from '@enums/tenants';
import { useToggle } from 'usehooks-ts';
import { useSnackbar } from '@hooks/useSnackbar';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';

const InvitationsCard: React.FC = () => {
  const { openSnackbar } = useSnackbar();

  const [isCancelModalOpen, toggleCancelModalOpen] = useToggle();
  const [isDeleteModalOpen, toggleDeleteModalOpen] = useToggle();
  const [selectedInvitationId, setSelectedInvitationId] = useState<string>('');

  const { data: invitations = [] } = useGetInvitationsQuery();

  const [resendInvitation] = useResendInvitationByIdMutation();
  const [updateInvitationStatus, { isLoading: isResendLoading }] =
    useUpdateInvitationStatusByIdMutation();
  const [deleteInvitation, { isLoading: isDeleteLoading }] = useDeleteInvitationByIdMutation();

  const onInvitationCancel = async () => {
    const response = await updateInvitationStatus({
      id: selectedInvitationId,
      status: InvitationStatus.CANCELED,
    });

    openSnackbar(response, 'Zaproszenie zostało anulowane', 'Nie udało się anulować zaproszenia');
    toggleCancelModalOpen();
  };

  const onInvitationDelete = async () => {
    const response = await deleteInvitation(selectedInvitationId);

    openSnackbar(response, 'Zaproszenie zostało usunięte', 'Nie udało się usunąć zaproszenia');
    toggleDeleteModalOpen();
  };

  const onInvitationResend = async (id: string) => {
    const response = await resendInvitation({ id });

    openSnackbar(
      response,
      'Zaproszenie zostało wysłane ponownie',
      'Nie udało się wysłać zaproszenia ponownie'
    );
  };

  const columns = useMemo(() => {
    const _columns: ColumnDef<IInvitation>[] = [
      {
        accessorKey: 'email',
        header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
      },
      {
        accessorKey: 'invitedAt',
        accessorFn: (row) => new Date(row.invitedAt).toLocaleString(),
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data zaproszenia" />,
        cell: ({ row }) =>
          row.original.invitedAt ? (
            new Date(row.original.invitedAt as string).toLocaleString()
          ) : (
            <>&mdash;</>
          ),
      },
      {
        accessorKey: 'status',
        accessorFn: (row) => getInvitationStatusLabel(row.status),
        header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
        cell: ({ row }) => <InvitationStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: 'resolvedAt',
        accessorFn: (row) => (row.resolvedAt ? new Date(row.resolvedAt).toLocaleString() : null),
        header: ({ column }) => <DataTableColumnHeader column={column} title="Data odpowiedzi" />,
        cell: ({ row }) =>
          row.original.resolvedAt ? (
            new Date(row.original.resolvedAt as string).toLocaleString()
          ) : (
            <>&mdash;</>
          ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const actions: IActions[] = [];

          if (
            [
              InvitationStatus.PENDING,
              InvitationStatus.EXPIRED,
              InvitationStatus.REJECTED,
              InvitationStatus.CANCELED,
            ].includes(row.original.status)
          ) {
            actions.push({
              label: 'Wyślij ponownie',
              icon: <Send />,
              onClick: () => onInvitationResend(row.original.id),
            });
          }

          if ([InvitationStatus.PENDING].includes(row.original.status)) {
            actions.push({
              label: 'Anuluj zaproszenie',
              icon: <Ban />,
              onClick: () => {
                setSelectedInvitationId(row.original.id);
                toggleCancelModalOpen();
              },
              variant: 'destructive',
            });
          }

          if (
            [
              InvitationStatus.EXPIRED,
              InvitationStatus.REJECTED,
              InvitationStatus.CANCELED,
              InvitationStatus.ACCEPTED,
            ].includes(row.original.status)
          ) {
            actions.push({
              label: 'Usuń',
              icon: <Trash />,
              onClick: () => {
                setSelectedInvitationId(row.original.id);
                toggleDeleteModalOpen();
              },
              variant: 'destructive',
            });
          }

          return <DataTableActions actions={actions} />;
        },
        meta: {
          align: 'right',
        },
      },
    ];

    return _columns;
  }, []);

  return (
    <>
      <CardHeader>
        <CardTitle>Wysłane zaproszenia</CardTitle>
        <CardDescription>
          Lista wszystkich zaproszeń wysłanych do użytkowników Twojej organizacji.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={invitations} />
      </CardContent>
      <ConfirmationModal
        title="Anulować zaproszenie?"
        description="Ta akcja anuluje zaproszenie i unieważni link. Użytkownik nie będzie już mógł dołączyć do organizacji."
        isOpen={isCancelModalOpen}
        toggleOpen={toggleCancelModalOpen}
        cancelText="Anuluj"
        actionText="Anuluj zaproszenie"
        actionVariant="destructive"
        onConfirm={onInvitationCancel}
        isLoading={isResendLoading}
      />
      <ConfirmationModal
        title="Usunąć zaproszenie?"
        description="Ta akcja usunie zaproszenie i nie będzie można go przywrócić."
        isOpen={isDeleteModalOpen}
        toggleOpen={toggleDeleteModalOpen}
        cancelText="Anuluj"
        actionText="Usuń zaproszenie"
        actionVariant="destructive"
        onConfirm={onInvitationDelete}
        isLoading={isDeleteLoading}
      />
    </>
  );
};

export default InvitationsCard;
