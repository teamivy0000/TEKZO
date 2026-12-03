import { ApiRequestError } from '@/lib/apiClient';
import type { CustomerFormValues } from '../schemas/customer.schema';

/** Maps an API error to a field error when possible (409 duplicate email). */
export function toFieldErrors(error: unknown): Partial<Record<keyof CustomerFormValues, string>> | undefined {
  if (error instanceof ApiRequestError && error.status === 409) {
    return { email: error.message };
  }
  return undefined;
}
