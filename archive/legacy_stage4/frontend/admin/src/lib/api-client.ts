import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

// In-memory token storage (never localStorage per security baseline)
let inMemoryAccessToken: string | null = null;
let onAuthFailureCallback: (() => void) | null = null;

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export function setOnAuthFailure(callback: () => void) {
  onAuthFailureCallback = callback;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: '/api/v1',
  withCredentials: true, // Send HttpOnly refresh_token cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: attach in-memory access token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (inMemoryAccessToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Single-flight refresh mutex variables
let isRefreshing = false;
let refreshPromise: Promise<string | null> | null = null;

// Response Interceptor: handle single-flight 401 token refresh
apiClient.interceptors.response.use(
  (response) => response.data,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // If no config or error is not 401, reject immediately
    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error.response?.data || error);
    }

    // Never refresh on login or refresh endpoints themselves, or if already retried
    const url = originalRequest.url || '';
    if (url.includes('/auth/login') || url.includes('/auth/refresh') || originalRequest._retry) {
      if (url.includes('/auth/refresh')) {
        setAccessToken(null);
        if (onAuthFailureCallback) onAuthFailureCallback();
      }
      return Promise.reject(error.response?.data || error);
    }

    originalRequest._retry = true;

    // Single-flight shared refresh promise
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = (async () => {
        try {
          // Call refresh endpoint with raw axios instance to prevent interceptor loop
          const res = await axios.post(
            '/api/v1/auth/refresh',
            {},
            { withCredentials: true, baseURL: '/api/v1' },
          );
          const newToken = res.data?.data?.access_token || null;
          setAccessToken(newToken);
          return newToken;
        } catch (refreshErr) {
          setAccessToken(null);
          if (onAuthFailureCallback) {
            onAuthFailureCallback();
          }
          return null;
        } finally {
          isRefreshing = false;
          refreshPromise = null;
        }
      })();
    }

    const newToken = await refreshPromise;

    if (newToken) {
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      const retryRes = await axios(originalRequest);
      return retryRes.data;
    } else {
      return Promise.reject(error.response?.data || error);
    }
  },
);
