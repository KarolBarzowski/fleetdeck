import { Badge } from '@components/ui/badge';
import { InvitationStatus } from '@enums/tenants';
import { cn } from '@lib/utils';

interface InvitationStatusBadgeProps {
  status: InvitationStatus;
}

export function getInvitationStatusLabel(status: InvitationStatus): string {
  switch (status) {
    case InvitationStatus.PENDING:
      return 'Oczekujące';
    case InvitationStatus.ACCEPTED:
      return 'Zaakceptowane';
    case InvitationStatus.REJECTED:
      return 'Odrzucone';
    case InvitationStatus.EXPIRED:
      return 'Wygasłe';
    case InvitationStatus.CANCELED:
      return 'Anulowane';
    default:
      if (status === null || status === undefined) {
        return 'Brak statusu';
      }
      return 'Nieznany status';
  }
}

export const InvitationStatusBadge: React.FC<InvitationStatusBadgeProps> = ({ status }) => {
  let className = '';

  const label = getInvitationStatusLabel(status);

  switch (status) {
    case InvitationStatus.PENDING:
      className = 'bg-yellow-100 text-yellow-800';

      break;
    case InvitationStatus.ACCEPTED:
      className = 'bg-green-100 text-green-800';
      break;
    case InvitationStatus.REJECTED:
    case InvitationStatus.CANCELED:
      className = 'bg-red-100 text-red-800';
      break;
    case InvitationStatus.EXPIRED:
      className = 'bg-gray-200 text-gray-700';
      break;
    default:
      className = 'bg-gray-100 text-gray-600';
  }

  return <Badge className={cn(className)}>{label}</Badge>;
};
