/**
 * EduJi In-Memory Auth Store (Kepatuhan OQ-07 Anti-XSS)
 * Access Token disimpan murni di memori aplikasi JavaScript.
 * User profile non-sensitif disinkronkan ke sessionStorage demi persistensi UI header.
 */

import { AuthUser } from './types';

const SESSION_USER_KEY = 'eduji_user_profile';

type AuthListener = (user: AuthUser | null, isAuthenticated: boolean) => void;

class AuthStore {
  private accessToken: string | null = null;
  private currentUser: AuthUser | null = null;
  private listeners: Set<AuthListener> = new Set();
  private isInitialized = false;

  constructor() {
    // Muat profil non-sensitif dari sessionStorage saat inisialisasi browser
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem(SESSION_USER_KEY);
        if (stored) {
          this.currentUser = JSON.parse(stored);
        }
      } catch (e) {
        // Abaikan kegagalan parse
      }
    }
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token;
    this.notifyListeners();
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser;
  }

  setCurrentUser(user: AuthUser | null): void {
    this.currentUser = user;
    if (typeof window !== 'undefined') {
      try {
        if (user) {
          sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
        } else {
          sessionStorage.removeItem(SESSION_USER_KEY);
        }
      } catch (e) {
        // Abaikan error quota
      }
    }
    this.notifyListeners();
  }

  setAuth(token: string, user: AuthUser): void {
    this.accessToken = token;
    this.setCurrentUser(user);
  }

  clearAuth(): void {
    this.accessToken = null;
    this.setCurrentUser(null);
  }

  isAuthenticated(): boolean {
    return !!this.accessToken || !!this.currentUser;
  }

  subscribe(listener: AuthListener): () => void {
    this.listeners.add(listener);
    // Panggil langsung status terkini
    listener(this.currentUser, !!this.accessToken);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    const isAuth = !!this.accessToken;
    this.listeners.forEach((listener) => {
      try {
        listener(this.currentUser, isAuth);
      } catch (e) {
        console.error('Error in auth listener:', e);
      }
    });
  }
}

export const authStore = new AuthStore();
