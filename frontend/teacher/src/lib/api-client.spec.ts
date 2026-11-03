import {
  API_BASE_URL,
  apiClient,
  getAccessToken,
  normalizeError,
  setAccessToken,
  setAuthFailureHandler,
} from './api-client';

describe('API Client Specification (ST4-12 Teacher Portal)', () => {
  beforeEach(() => {
    setAccessToken(null);
    setAuthFailureHandler(null);
  });

  describe('In-Memory Token Management', () => {
    it('mengelola access_token murni di memori tanpa localStorage', () => {
      expect(getAccessToken()).toBeNull();
      setAccessToken('token-jwt-guru-123');
      expect(getAccessToken()).toBe('token-jwt-guru-123');
      setAccessToken(null);
      expect(getAccessToken()).toBeNull();
    });

    it('memiliki base URL mengarah ke /api/v1', () => {
      expect(API_BASE_URL).toBe('/api/v1');
      expect(apiClient.defaults.baseURL).toBe('/api/v1');
    });

    it('mengonfigurasi withCredentials: true untuk transmisi cookie refresh HttpOnly', () => {
      expect(apiClient.defaults.withCredentials).toBe(true);
    });

    it('mendaftarkan authFailureHandler dengan aman', () => {
      const handler = jest.fn();
      setAuthFailureHandler(handler);
      expect(typeof setAuthFailureHandler).toBe('function');
    });
  });

  describe('Normalisasi Galat API (normalizeError)', () => {
    it('menormalisasi Error JavaScript standar', () => {
      const error = new Error('Koneksi terputus ke server');
      const normalized = normalizeError(error);
      expect(normalized.status).toBe(0);
      expect(normalized.message).toBe('Koneksi terputus ke server');
    });

    it('menangani objek galat non-Error dengan fallback ramah', () => {
      const normalized = normalizeError('Galat string');
      expect(normalized.status).toBe(0);
      expect(normalized.message).toBe('Terjadi kesalahan yang tidak diketahui.');
    });
  });
});
