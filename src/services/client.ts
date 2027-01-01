import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../utils/tokenStore';
import { ApiRequestError, type ApiResponse } from '../types/api';
import type { AuthTokenResponse } from '../types/auth';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface AuthLifecycleHandlers {
  onTokenRefreshed?: (token: string) => void;
  onAuthFailure?: () => void;
}

let lifecycleHandlers: AuthLifecycleHandlers = {};

export function registerAuthLifecycleHandlers(
  handlers: AuthLifecycleHandlers,
): void {
  lifecycleHandlers = handlers;
}

export function isAuthEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  const cleanPath = url.split('?')[0].split('#')[0];
  return (
    cleanPath === '/auth' ||
    cleanPath.startsWith('/auth/') ||
    cleanPath === 'auth' ||
    cleanPath.startsWith('auth/') ||
    cleanPath.includes('/api/v1/auth/')
  );
}

function isEnvelope(value: unknown): value is ApiResponse<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'data' in value &&
    'error' in value
  );
}

function toApiRequestError(error: unknown): ApiRequestError {
  if (error instanceof ApiRequestError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiResponse<unknown>>;
    const apiError = axiosError.response?.data?.error;
    if (apiError?.message) {
      return new ApiRequestError(
        apiError.message,
        apiError.status ?? axiosError.response?.status,
      );
    }

    if (axiosError.response?.status) {
      return new ApiRequestError(
        axiosError.message || 'Request failed. Please try again.',
        axiosError.response.status,
      );
    }

    return new ApiRequestError(
      'Unable to reach the server. Please check that the backend is running.',
    );
  }

  if (error instanceof Error) {
    return new ApiRequestError(error.message);
  }

  return new ApiRequestError('An unexpected error occurred.');
}

export const apiClient = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
});

// Single-flight refresh promise so concurrent 401s (or StrictMode double-mount)
// trigger only one POST /auth/refresh request.
let pendingRefresh: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  if (pendingRefresh) {
    return pendingRefresh;
  }

  pendingRefresh = apiClient
    .post<AuthTokenResponse>('/auth/refresh')
    .then((response) => {
      const token = response.data?.accessToken;
      if (!token) {
        throw new ApiRequestError('Refresh response did not include an access token.');
      }
      setAccessToken(token);
      lifecycleHandlers.onTokenRefreshed?.(token);
      return token;
    })
    .catch((err) => {
      clearAccessToken();
      throw toApiRequestError(err);
    })
    .finally(() => {
      pendingRefresh = null;
    });

  return pendingRefresh;
}

apiClient.interceptors.request.use((config) => {
  // Never send the Authorization header to any /auth/* endpoint.
  if (isAuthEndpoint(config.url)) {
    config.headers.delete('Authorization');
    return config;
  }

  const token = getAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  } else {
    config.headers.delete('Authorization');
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    if (isEnvelope(response.data)) {
      if (response.data.error) {
        return Promise.reject(
          new ApiRequestError(
            response.data.error.message,
            response.data.error.status ?? response.status,
          ),
        );
      }
      response.data = response.data.data;
    }
    return response;
  },
  async (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const originalRequest = error.config as RetriableRequestConfig | undefined;
      const status = error.response?.status;

      if (
        status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !isAuthEndpoint(originalRequest.url)
      ) {
        originalRequest._retry = true;
        try {
          const newToken = await refreshAccessToken();
          originalRequest.headers.set('Authorization', `Bearer ${newToken}`);
          return apiClient(originalRequest);
        } catch (refreshError) {
          lifecycleHandlers.onAuthFailure?.();
          return Promise.reject(toApiRequestError(refreshError));
        }
      }
    }

    return Promise.reject(toApiRequestError(error));
  },
);
