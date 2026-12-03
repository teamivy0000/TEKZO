import { z } from 'zod';
import { CUSTOMER_STATUSES } from '../types';

// Mirrors server/src/modules/customers/customer.schema.ts (the server is the authority).
const phoneRegex = /^(?:\+91[\s-]?|0)?[6-9]\d{9}$/;
const pinCodeRegex = /^[1-9]\d{5}$/;

export const customerFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80, 'Too long'),
  email: z.string().trim().email('Enter a valid email address').max(120, 'Too long'),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid 10-digit Indian mobile number'),
  alternatePhone: z
    .string()
    .trim()
    .refine((value) => value === '' || phoneRegex.test(value), 'Enter a valid 10-digit Indian mobile number'),
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(200, 'Too long'),
  city: z.string().trim().min(2, 'City is required').max(60, 'Too long'),
  state: z.string().trim().min(2, 'State is required').max(60, 'Too long'),
  pinCode: z.string().trim().regex(pinCodeRegex, 'Enter a valid 6-digit PIN code'),
  status: z.enum(CUSTOMER_STATUSES),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;
