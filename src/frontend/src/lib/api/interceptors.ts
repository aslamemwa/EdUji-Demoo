/**
 * EduJi Axios Interceptors
 * - Menempelkan Bearer Access Token in-memory pada setiap request
 * - Transparent Automatic Token Refresh saat menerima HTTP 401 Unauthorized
 * - Anti-Race Condition Queue (Promise Lock)
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { authStore } from './auth-store';
import { ApiResponse, RefreshResponseData } from './types';

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export function setupInterceptors(apiClient: AxiosInstance, baseUrl: string) {
  // 1. Request Interceptor: Pasang Authorization Bearer Token jika ada
  apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = authStore.getAccessToken();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  // 2. Response Interceptor: Tangani HTTP 401 & Rotasi Refresh Token Otomatis
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // Jika error bukan 401 atau request tidak valid, tolak langsung
      if (!error.response || error.response.status !== 401 || !originalRequest) {
        return Promise.reject(error);
      }

      // Endpoint login atau refresh token yang mengembalikan 401 tidak boleh di-loop
      const requestUrl = originalRequest.url || '';
      if (requestUrl.includes('/auth/login') || requestUrl.includes('/auth/refresh')) {
        return Promise.reject(error);
      }

      // Jika request sudah pernah dicoba ulang (retry) dan masih 401, hentikan
      if (originalRequest._retry) {
        authStore.clearAuth();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login?expired=1';
        }
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      // Kasus A: Refresh token sedang berjalan oleh request lain (Queueing)
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      // Kasus B: Mulai proses rotasi refresh token transparan
      isRefreshing = true;

      try {
        // Panggil endpoint refresh token dengan kredensial cookie HttpOnly
        const refreshHeaders: Record<string, string> = {};
        if (originalRequest.headers?.['Cookie'] || originalRequest.headers?.['cookie']) {
          refreshHeaders['Cookie'] = (originalRequest.headers['Cookie'] || originalRequest.headers['cookie']) as string;
        }

        const refreshResponse = await axios.post<ApiResponse<RefreshResponseData>>(
          `${baseUrl}/auth/refresh`,
          {},
          { withCredentials: true, headers: refreshHeaders },
        );

        const newAccessToken = refreshResponse.data.data.accessToken;
        authStore.setAccessToken(newAccessToken);

        if (refreshResponse.data.data.user) {
          authStore.setCurrentUser(refreshResponse.data.data.user);
        }

        processQueue(null, newAccessToken);

        // Ulangi request asli dengan token baru
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        authStore.clearAuth();

        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          window.location.href = '/login?session_expired=1';
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    },
  );
}
