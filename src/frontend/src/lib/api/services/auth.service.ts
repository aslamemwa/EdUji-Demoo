/**
 * EduJi Authentication API Service
 * Menghubungkan antarmuka login dan manajemen sesi ke modul backend Auth (ST5-01)
 */

import { apiClient, BASE_URL } from '../client';
import { authStore } from '../auth-store';
import { ApiResponse, AuthUser, LoginResponseData, RefreshResponseData } from '../types';
import axios from 'axios';

export const authService = {
  /**
   * Login Staf (Admin & Guru) sesuai D-04
   */
  async login(credentials: { username: string; password: string }): Promise<LoginResponseData> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>('/auth/login', {
      username: credentials.username.trim(),
      password: credentials.password,
    });

    const data = response.data.data;
    authStore.setAuth(data.accessToken, data.user);
    return data;
  },

  /**
   * Keluar dari Sesi (Logout) & Pencabutan Cookie Refresh Token
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Abaikan kegagalan jaringan saat logout
    } finally {
      authStore.clearAuth();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  },

  /**
   * Ambil data profil staf aktif via token Bearer
   */
  async getMe(): Promise<AuthUser> {
    const response = await apiClient.get<ApiResponse<any>>('/auth/me');
    const payload = response.data.data;
    const user: AuthUser = payload.user || payload;
    authStore.setCurrentUser(user);
    return user;
  },

  /**
   * Inisialisasi pemulihan sesi saat aplikasi dibuka di peramban
   */
  async initSession(): Promise<AuthUser | null> {
    try {
      // Panggil refresh token menggunakan kredensial cookie HttpOnly yang ada di browser
      const res = await axios.post<ApiResponse<RefreshResponseData>>(
        `${BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true },
      );

      const token = res.data.data.accessToken;
      authStore.setAccessToken(token);

      if (res.data.data.user) {
        authStore.setCurrentUser(res.data.data.user);
        return res.data.data.user;
      }

      // Jika user tidak disertakan di refresh payload, ambil lewat getMe
      const user = await this.getMe();
      return user;
    } catch (e) {
      // Tidak ada cookie aktif atau sesi telah berakhir
      authStore.clearAuth();
      return null;
    }
  },
};
