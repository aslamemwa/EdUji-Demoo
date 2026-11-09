/**
 * EduJi Enterprise HTTP API Client
 * Berbasis Axios dengan baseURL Port 4000 dan Cookie HttpOnly Support (withCredentials: true)
 */

import axios from 'axios';
import { setupInterceptors } from './interceptors';

export const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:4000/api/v1`;
    }
  }
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1';
};

const BASE_URL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Dinamis menyesuaikan baseURL saat diakses dari peramban HP di jaringan Wi-Fi LAN
apiClient.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  return config;
});

// Pasang interceptor token refresh dan auth header
setupInterceptors(apiClient, BASE_URL);

export { BASE_URL };
