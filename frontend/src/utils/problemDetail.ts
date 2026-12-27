import axios from 'axios';
import type { ProblemDetail } from '@/types/api';

export class ApiError extends Error {
  status: number;
  title: string;
  fieldErrors: Record<string, string>;
  timestamp?: string;

  constructor(options: {
    message: string;
    status?: number;
    title?: string;
    fieldErrors?: Record<string, string>;
    timestamp?: string;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.title = options.title ?? 'Request Failed';
    this.fieldErrors = options.fieldErrors ?? {};
    this.timestamp = options.timestamp;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError<ProblemDetail>(error)) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;

    if (!error.response) {
      return new ApiError({
        message: 'Unable to reach the MarketHub API server. Please ensure the backend is running.',
        status: 0,
        title: 'Network Error',
      });
    }

    if (data && typeof data === 'object') {
      return new ApiError({
        message: data.detail || data.title || error.message || 'An unexpected error occurred',
        status: data.status ?? status,
        title: data.title || `Error ${status}`,
        fieldErrors: data.errors ?? {},
        timestamp: data.timestamp,
      });
    }

    return new ApiError({
      message: error.message || `Request failed with status ${status}`,
      status,
      title: `Error ${status}`,
    });
  }

  if (error instanceof Error) {
    return new ApiError({ message: error.message });
  }

  return new ApiError({ message: 'An unexpected error occurred' });
}
