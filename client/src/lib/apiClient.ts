import axios, { AxiosError } from 'axios';
import { auth } from './firebase';
import type { ApiFailure, ApiSuccess, PaginationMeta } from '@/types/api';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 15000,
});

// Automatically attach the current Firebase ID token (Firebase refreshes it when needed).
apiClient.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

/** Converts any Axios failure into an ApiRequestError with a friendly message. */
function toApiError(error: unknown): ApiRequestError {
  if (error instanceof AxiosError) {
    const body = error.response?.data as ApiFailure | undefined;
    if (body?.error) {
      return new ApiRequestError(body.error.message, error.response?.status ?? 500, body.error.code, body.error.details);
    }
    if (error.code === 'ECONNABORTED') return new ApiRequestError('The request timed out. Please try again.', 0, 'TIMEOUT');
    if (!error.response) {
      return new ApiRequestError('Cannot reach the TEKZO server. Is the API running?', 0, 'NETWORK_ERROR');
    }
    return new ApiRequestError(error.message, error.response.status, 'HTTP_ERROR');
  }
  return new ApiRequestError('Unexpected error', 0, 'UNKNOWN');
}

export async function apiRequest<T>(
  request: () => Promise<{ data: ApiSuccess<T> }>,
): Promise<{ data: T; meta?: PaginationMeta }> {
  try {
    const response = await request();
    return { data: response.data.data, meta: response.data.meta };
  } catch (error) {
    throw toApiError(error);
  }
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong';
}
