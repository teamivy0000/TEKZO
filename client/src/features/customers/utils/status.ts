import type { BadgeTone } from '@/components/ui';
import type { CustomerStatus } from '../types';

export const STATUS_LABELS: Record<CustomerStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
  blocked: 'Blocked',
};

export const STATUS_TONES: Record<CustomerStatus, BadgeTone> = {
  active: 'success',
  inactive: 'neutral',
  blocked: 'danger',
};

export const STATUS_OPTIONS = (Object.keys(STATUS_LABELS) as CustomerStatus[]).map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));
