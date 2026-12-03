import { useEffect, useState } from 'react';
import { getErrorMessage } from '@/lib/apiClient';
import { customerService } from '@/features/customers/services/customerService';
import type { Customer, CustomerListParams } from '@/features/customers/types';

interface DashboardData {
  total: number;
  active: number;
  inactive: number;
  blocked: number;
  recent: Customer[];
}

const base: Pick<CustomerListParams, 'sortBy' | 'sortOrder'> = { sortBy: 'createdAt', sortOrder: 'desc' };

/** Only real data that exists today: customer counts and the newest customers. */
export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      customerService.list({ ...base, page: 1, pageSize: 5 }),
      customerService.list({ ...base, page: 1, pageSize: 1, status: 'active' }),
      customerService.list({ ...base, page: 1, pageSize: 1, status: 'inactive' }),
      customerService.list({ ...base, page: 1, pageSize: 1, status: 'blocked' }),
    ])
      .then(([all, active, inactive, blocked]) => {
        if (cancelled) return;
        setData({
          total: all.meta.total,
          active: active.meta.total,
          inactive: inactive.meta.total,
          blocked: blocked.meta.total,
          recent: all.items,
        });
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error, loading: !data && !error };
}
