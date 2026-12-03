export const CUSTOMER_STATUSES = ['active', 'inactive', 'blocked'] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export interface Customer {
  id: string;
  customerCode: string;
  businessId: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone: string | null;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  status: CustomerStatus;
  createdAt: string;
  updatedAt: string;
}

export type CustomerSortField = 'fullName' | 'createdAt' | 'city' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface CustomerListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: CustomerStatus;
  city?: string;
  sortBy: CustomerSortField;
  sortOrder: SortOrder;
}
