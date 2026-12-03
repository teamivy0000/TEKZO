import { z } from 'zod';
import { CUSTOMER_STATUSES } from './customer.types.js';

// Indian mobile number: optional +91 / 0 prefix, then 10 digits starting 6-9.
const phoneRegex = /^(?:\+91[\s-]?|0)?[6-9]\d{9}$/;
const pinCodeRegex = /^[1-9]\d{5}$/;

const normalisePhone = (value: string) => value.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');

const phone = z
  .string()
  .trim()
  .regex(phoneRegex, 'Enter a valid 10-digit Indian mobile number')
  .transform(normalisePhone);

const optionalPhone = z
  .union([z.literal(''), z.null(), z.undefined(), phone])
  .transform((value) => (value ? value : null));

export const customerBodySchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  phone,
  alternatePhone: optionalPhone,
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(200),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().min(2, 'State is required').max(60),
  pinCode: z.string().trim().regex(pinCodeRegex, 'Enter a valid 6-digit PIN code'),
  status: z.enum(CUSTOMER_STATUSES).default('active'),
});

export const createCustomerSchema = customerBodySchema;
export const updateCustomerSchema = customerBodySchema;

export const customerIdParamSchema = z.object({
  id: z.string().trim().min(1).max(128),
});

export const listCustomersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(CUSTOMER_STATUSES).optional(),
  city: z.string().trim().max(60).optional(),
  sortBy: z.enum(['fullName', 'createdAt', 'city', 'status']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;
