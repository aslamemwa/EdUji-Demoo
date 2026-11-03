import axios, { AxiosError, AxiosHeaders } from 'axios';
import {
  API_BASE_URL,
  apiClient,
  createApiClient,
  getAccessToken,
  normalizeError,
  refreshAccessToken,
  setAccessToken,
  setAuthFailureHandler,
} from './api-client';

describe('API Client Specification (ST4-12 Teacher Portal)', () => {
  beforeEach(() => {
    setAccessToken(null);
    setAuthFailureHandler(null);
    jest.restoreAllMocks();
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

  describe('Single-Flight Refresh Token Mutex', () => {
    it('hanya memanggil axios.post sekali saat beberapa fungsi memanggil refreshAccessToken bersamaan', async () => {
      let resolvePost: (value: any) => void;
      const postPromise = new Promise((resolve) => {
        resolvePost = resolve;
      });

      const spyPost = jest.spyOn(axios, 'post').mockImplementation(() => postPromise as any);

      // Panggil refreshAccessToken 3 kali secara konkuren
      const p1 = refreshAccessToken();
      const p2 = refreshAccessToken();
      const p3 = refreshAccessToken();

      // Mutex wajib memastikan hanya 1 panggilan network yang dikirim
      expect(spyPost).toHaveBeenCalledTimes(1);
      expect(spyPost).toHaveBeenCalledWith('/api/v1/auth/refresh', {}, { withCredentials: true });

      // Selesaikan panggilan refresh network
      resolvePost!({
        data: {
          success: true,
          data: { access_token: 'new-shared-token-xyz' },
        },
      });

      const [t1, t2, t3] = await Promise.all([p1, p2, p3]);

      expect(t1).toBe('new-shared-token-xyz');
      expect(t2).toBe('new-shared-token-xyz');
      expect(t3).toBe('new-shared-token-xyz');
      expect(getAccessToken()).toBe('new-shared-token-xyz');
      expect(spyPost).toHaveBeenCalledTimes(1);
    });

    it('membersihkan shared promise saat refresh gagal sehingga request berikutnya dapat mencoba kembali', async () => {
      const spyPost = jest.spyOn(axios, 'post').mockRejectedValue(new Error('Sesi kedaluwarsa'));

      await expect(refreshAccessToken()).rejects.toThrow('Sesi kedaluwarsa');
      expect(getAccessToken()).toBeNull();

      // Setelah failure selesai dan dibersihkan, panggilan baru harus dapat memicu refresh ulang
      spyPost.mockResolvedValueOnce({
        data: { data: { access_token: 'recovered-token-456' } },
      });

      const token = await refreshAccessToken();
      expect(token).toBe('recovered-token-456');
      expect(spyPost).toHaveBeenCalledTimes(2);
    });

    it('melempar galat jika respons refresh tidak memuat access_token', async () => {
      jest.spyOn(axios, 'post').mockResolvedValueOnce({
        data: { success: false, message: 'Invalid token' },
      });

      await expect(refreshAccessToken()).rejects.toThrow('Respons refresh tidak memuat access_token.');
      expect(getAccessToken()).toBeNull();
    });
  });

  describe('Interceptor 401 Concurrent Retry Handling', () => {
    it('mengulang request dengan token baru saat menerima 401 dan hanya memicu 1 kali refresh', async () => {
      // Mock refresh endpoint via axios.post
      const spyPost = jest.spyOn(axios, 'post').mockResolvedValue({
        data: {
          success: true,
          data: { access_token: 'fresh-refreshed-token-999' },
        },
      });

      const client = createApiClient();

      let req1Count = 0;
      let req2Count = 0;

      // Mock adapter untuk mensimulasikan dua request konkuren yang mula-mula 401, lalu 200 setelah retry
      client.defaults.adapter = async (config) => {
        const url = config.url || '';

        if (url.includes('/exams')) {
          req1Count++;
          if (req1Count === 1) {
            const err = new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, {
              status: 401,
              statusText: 'Unauthorized',
              data: { message: 'Token expired' },
              headers: {},
              config,
            });
            throw err;
          }
          return {
            data: { success: true, data: [{ id: 'exam-1' }] },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        }

        if (url.includes('/questions')) {
          req2Count++;
          if (req2Count === 1) {
            const err = new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, {
              status: 401,
              statusText: 'Unauthorized',
              data: { message: 'Token expired' },
              headers: {},
              config,
            });
            throw err;
          }
          return {
            data: { success: true, data: [{ id: 'q-1' }] },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
          };
        }

        return {
          data: { success: true },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      };

      // Eksekusi dua request bersamaan yang sama-sama menerima 401 di awal
      const [res1, res2] = await Promise.all([
        client.get('/exams'),
        client.get('/questions'),
      ]);

      // Refresh hanya boleh dipanggil tepat SATU kali oleh kedua request tersebut
      expect(spyPost).toHaveBeenCalledTimes(1);
      expect(spyPost).toHaveBeenCalledWith('/api/v1/auth/refresh', {}, { withCredentials: true });

      // Kedua request berhasil mendapatkan data hasil retry
      expect((res1 as any).data).toEqual([{ id: 'exam-1' }]);
      expect((res2 as any).data).toEqual([{ id: 'q-1' }]);

      // Token baru terpasang di state in-memory
      expect(getAccessToken()).toBe('fresh-refreshed-token-999');
    });

    it('tidak melakukan refresh jika 401 terjadi pada jalur autentikasi (login/refresh/logout)', async () => {
      const spyPost = jest.spyOn(axios, 'post');
      const client = createApiClient();

      client.defaults.adapter = async (config) => {
        throw new AxiosError('Invalid credentials', 'ERR_BAD_REQUEST', config, null, {
          status: 401,
          statusText: 'Unauthorized',
          data: { message: 'Sandi salah' },
          headers: {},
          config,
        });
      };

      await expect(client.post('/auth/login', { username: 'test' })).rejects.toMatchObject({
        status: 401,
        message: 'Sandi salah',
      });

      // axios.post refresh tidak boleh dipanggil untuk jalur /auth/login
      expect(spyPost).not.toHaveBeenCalled();
    });

    it('memanggil authFailureHandler saat refresh gagal pada penanganan 401', async () => {
      jest.spyOn(axios, 'post').mockRejectedValue(new Error('Session revoked'));
      const failureHandler = jest.fn();
      setAuthFailureHandler(failureHandler);

      const client = createApiClient();
      client.defaults.adapter = async (config) => {
        throw new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, null, {
          status: 401,
          statusText: 'Unauthorized',
          data: { message: 'Token expired' },
          headers: {},
          config,
        });
      };

      await expect(client.get('/exams')).rejects.toBeDefined();
      expect(failureHandler).toHaveBeenCalledTimes(1);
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

    it('menormalisasi AxiosError dengan array pesan galat', () => {
      const axiosError = new AxiosError('Bad Request', '400', undefined, null, {
        status: 400,
        statusText: 'Bad Request',
        data: { message: ['Field A wajib diisi', 'Field B harus angka'] },
        headers: {},
        config: {} as any,
      });

      const normalized = normalizeError(axiosError);
      expect(normalized.status).toBe(400);
      expect(normalized.message).toBe('Field A wajib diisi, Field B harus angka');
    });

    it('menormalisasi AxiosError status 0 sebagai kegagalan jaringan', () => {
      const netError = new AxiosError('Network Error', 'ERR_NETWORK');
      const normalized = normalizeError(netError);
      expect(normalized.status).toBe(0);
      expect(normalized.message).toBe('Tidak dapat terhubung ke server. Periksa koneksi jaringan.');
    });
  });
});
