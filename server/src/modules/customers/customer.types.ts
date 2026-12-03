export const CUSTOMER_STATUSES = ['active', 'inactive', 'blocked'] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

/**
 * Firestore document: customers/{customerId}
 * Every customer belongs to exactly one business (tenant). All queries are scoped by businessId.
 * Timestamps are ISO-8601 UTC strings; the client formats them in IST for display.
 */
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

export interface CustomerListOptions {
  page: number;
  pageSize: number;
  search?: string;
  status?: CustomerStatus;
  city?: string;
  sortBy: CustomerSortField;
  sortOrder: 'asc' | 'desc';
}

export interface CustomerListResult {
  items: Customer[];
  total: number;
}
