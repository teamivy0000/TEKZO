import { Badge } from '@/components/ui';
import { STATUS_LABELS, STATUS_TONES } from '../utils/status';
import type { CustomerStatus } from '../types';

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</Badge>;
}
