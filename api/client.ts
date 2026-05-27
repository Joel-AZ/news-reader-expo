import axios, { AxiosError } from 'axios';

export const API_BASE_URL = 'https://jsonplaceholder.org';

export type ApiErrorCode =
  | 'network'
  | 'timeout'
  | 'notFound'
  | 'server'
  | 'unknown';

export class ApiError extends Error {
  code: ApiErrorCode;
  status?: number;

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (axios.isCancel(error)) return Promise.reject(error);

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new ApiError('timeout', 'Request timed out'));
    }

    if (!error.response) {
      return Promise.reject(new ApiError('network', 'No network connection'));
    }

    const status = error.response.status;
    if (status === 404) {
      return Promise.reject(new ApiError('notFound', 'Resource not found', status));
    }
    if (status >= 500) {
      return Promise.reject(new ApiError('server', 'Server error', status));
    }
    return Promise.reject(new ApiError('unknown', error.message, status));
  },
);
