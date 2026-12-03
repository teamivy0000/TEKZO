import { apiClient, apiRequest } from '@/lib/apiClient';
import type { PaginationMeta } from '@/types/api';
import type { CustomerFormValues } from '../schemas/customer.schema';
import type { Customer, CustomerListParams } from '../types';

export interface CustomerListResponse {
  items: Customer[];
  meta: PaginationMeta;
}

export const customerService = {
  async list(params: CustomerListParams): Promise<CustomerListResponse> {
    const { data, meta } = await apiRequest<Customer[]>(() => apiClient.get('/customers', { params }));
    return {
      items: data,
      meta: meta ?? { page: params.page, pageSize: params.pageSize, total: data.length, totalPages: 1 },
    };
  },

  async get(id: string): Promise<Customer> {
    const { data } = await apiRequest<Customer>(() => apiClient.get(`/customers/${id}`));
    return data;
  },

  async create(values: CustomerFormValues): Promise<Customer> {
    const { data } = await apiRequest<Customer>(() => apiClient.post('/customers', values));
    return data;
  },

  async update(id: string, values: CustomerFormValues): Promise<Customer> {
    const { data } = await apiRequest<Customer>(() => apiClient.put(`/customers/${id}`, values));
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiRequest<{ id: string }>(() => apiClient.delete(`/customers/${id}`));
  },
};
