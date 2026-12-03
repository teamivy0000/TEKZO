import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/lib/apiClient';
import type { PaginationMeta } from '@/types/api';
import { customerService } from '../services/customerService';
import type { Customer, CustomerListParams } from '../types';

interface ListState {
  items: Customer[];
  meta: PaginationMeta | null;
  loading: boolean;
  error: string | null;
}

export function useCustomersList(params: CustomerListParams) {
  const [state, setState] = useState<ListState>({ items: [], meta: null, loading: true, error: null });
  const requestId = useRef(0);
  const key = JSON.stringify(params);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const result = await customerService.list(JSON.parse(key) as CustomerListParams);
      if (id === requestId.current) setState({ items: result.items, meta: result.meta, loading: false, error: null });
    } catch (error) {
      if (id === requestId.current) setState((s) => ({ ...s, loading: false, error: getErrorMessage(error) }));
    }
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, reload: load };
}

export function useCustomer(id: string | undefined) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    customerService
      .get(id)
      .then((result) => !cancelled && setCustomer(result))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { customer, loading, error };
}
