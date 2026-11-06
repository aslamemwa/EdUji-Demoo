/**
 * EduJi Enterprise HTTP API Client
 * Berbasis Axios dengan baseURL Port 4000 dan Cookie HttpOnly Support (withCredentials: true)
 */

import axios from 'axios';
import { setupInterceptors } from './interceptors';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Pasang interceptor token refresh dan auth header
setupInterceptors(apiClient, BASE_URL);

export { BASE_URL };
