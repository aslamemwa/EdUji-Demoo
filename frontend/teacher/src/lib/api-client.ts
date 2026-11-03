import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { ApiEnvelope, ApiError } from '@/types';

/**
 * HTTP client Portal Guru.
 * - access_token disimpan murni in-memory (bukan localStorage/sessionStorage).
 * - refresh_token berada di cookie HttpOnly; seluruh request memakai withCredentials.
 * - Single-flight refresh: lonjakan 401 konkuren hanya memicu satu POST /auth/refresh,
 *   request lain menunggu shared promise lalu diulang otomatis.
 */

export const API_BASE_URL = '/api/v1';

const AUTH_PATHS_WITHOUT_REFRESH = ['/auth/login', '/auth/refresh', '/auth/logout'];

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;
let authFailureHandler: (() => void) | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setAuthFailureHandler(handler: (() => void) | null): void {
  authFailureHandler = handler;
}

function extractToken(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const body = payload as { access_token?: unknown; data?: { access_token?: unknown } };
  const token = body.data?.access_token ?? body.access_token;
  return typeof token === 'string' && token.length > 0 ? token : null;
}

/**
 * Menjalankan refresh token secara single-flight.
 * Pemanggil konkuren menerima promise yang sama.
 */
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
      .then((response) => {
        const token = extractToken(response.data);
        if (!token) {
          throw new Error('Respons refresh tidak memuat access_token.');
        }
        setAccessToken(token);
        return token;
      })
      .catch((error) => {
        setAccessToken(null);
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string | string[]; error?: string; code?: string }>;
    const status = axiosError.response?.status ?? 0;
    const body = axiosError.response?.data;
    let message: string;
    if (body?.message) {
      message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    } else if (status === 0) {
      message = 'Tidak dapat terhubung ke server. Periksa koneksi jaringan.';
    } else {
      message = axiosError.message || 'Permintaan gagal diproses.';
    }
    return { status, message, error: body?.error, code: body?.code };
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message };
  }
  return { status: 0, message: 'Terjadi kesalahan yang tidak diketahui.' };
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

function isAuthPath(url: string | undefined): boolean {
  if (!url) return false;
  return AUTH_PATHS_WITHOUT_REFRESH.some((path) => url.includes(path));
}

export function createApiClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  });

  instance.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      const headers = AxiosHeaders.from(config.headers);
      headers.set('Authorization', `Bearer ${token}`);
      config.headers = headers;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response.data,
    async (error: AxiosError) => {
      const original = error.config as RetriableConfig | undefined;
      const status = error.response?.status;

      if (status === 401 && original && !original._retry && !isAuthPath(original.url)) {
        original._retry = true;
        try {
          const token = await refreshAccessToken();
          const headers = AxiosHeaders.from(original.headers);
          headers.set('Authorization', `Bearer ${token}`);
          original.headers = headers;
          return instance(original);
        } catch (refreshError) {
          if (authFailureHandler) authFailureHandler();
          return Promise.reject(normalizeError(refreshError));
        }
      }

      return Promise.reject(normalizeError(error));
    },
  );

  return instance;
}

export const apiClient = createApiClient();

/**
 * Helper bertipe. Interceptor respons mengembalikan body JSON (envelope),
 * sehingga hasil setiap pemanggilan adalah ApiEnvelope<T>.
 */
export const api = {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiEnvelope<T>> {
    return apiClient.get(url, config) as unknown as Promise<ApiEnvelope<T>>;
  },
  post<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<ApiEnvelope<T>> {
    return apiClient.post(url, body, config) as unknown as Promise<ApiEnvelope<T>>;
  },
  patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<ApiEnvelope<T>> {
    return apiClient.patch(url, body, config) as unknown as Promise<ApiEnvelope<T>>;
  },
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiEnvelope<T>> {
    return apiClient.delete(url, config) as unknown as Promise<ApiEnvelope<T>>;
  },
  /** Unggah multipart (D-37). Content-Type diatur otomatis oleh browser. */
  upload<T>(url: string, formData: FormData): Promise<ApiEnvelope<T>> {
    return apiClient.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as unknown as Promise<ApiEnvelope<T>>;
  },
  /** Unduh biner (ekspor Excel D-65). Mengembalikan Blob. */
  download(url: string): Promise<Blob> {
    return apiClient.get(url, { responseType: 'blob' }) as unknown as Promise<Blob>;
  },
};
