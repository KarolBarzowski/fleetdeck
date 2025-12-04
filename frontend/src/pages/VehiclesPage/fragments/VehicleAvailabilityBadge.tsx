import { Badge } from '@components/ui/badge';
import { cn } from '@lib/utils';
import type { VehicleWithAvailability } from 'reservations-types';
import { availabilityLabels, availabilityStyles, formatBusyUntil } from '@utils/vehicles.utils';

type Props = {
  availability: VehicleWithAvailability['availability'];
  className?: string;
};

export default function VehicleAvailabilityBadge({ availability, className }: Props) {
  const s = availability.status;
  const label =
    s === 'busy'
      ? `${availabilityLabels[s]} ${formatBusyUntil(availability.busyUntil) ?? ''}`
      : availabilityLabels[s];

  return <Badge className={cn(availabilityStyles[s], 'shadow', className)}>{label}</Badge>;
}
