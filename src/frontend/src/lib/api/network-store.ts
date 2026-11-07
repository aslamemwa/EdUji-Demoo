/**
 * EduJi Network Resilience Store
 * Mengelola status konektivitas peramban (Online/Offline) dan ketersediaan Backend Server (Reachable/Unreachable)
 */

import axios from 'axios';
import { BASE_URL } from './client';

export interface NetworkState {
  isOnline: boolean;
  isServerReachable: boolean;
  isChecking: boolean;
  lastCheckedAt: number | null;
  serverErrorDetail: string | null;
}

type NetworkListener = (state: NetworkState) => void;

class NetworkStore {
  private state: NetworkState = {
    isOnline:
      typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
        ? navigator.onLine
        : true,
    isServerReachable: true,
    isChecking: false,
    lastCheckedAt: null,
    serverErrorDetail: null,
  };

  private listeners: Set<NetworkListener> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.setOnline(true);
        this.pingHealth();
      });

      window.addEventListener('offline', () => {
        this.setOnline(false);
      });
    }
  }

  public getState(): NetworkState {
    return { ...this.state };
  }

  public subscribe(listener: NetworkListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const currentState = this.getState();
    this.listeners.forEach((listener) => listener(currentState));
  }

  public setOnline(isOnline: boolean) {
    if (this.state.isOnline !== isOnline) {
      this.state.isOnline = isOnline;
      this.notify();
    }
  }

  public setServerReachable(isReachable: boolean, detail?: string) {
    if (
      this.state.isServerReachable !== isReachable ||
      this.state.serverErrorDetail !== (detail || null)
    ) {
      this.state.isServerReachable = isReachable;
      this.state.serverErrorDetail = isReachable ? null : (detail || 'Server tidak dapat dijangkau');
      this.state.lastCheckedAt = Date.now();
      this.notify();
    }
  }

  /**
   * Ping berkala atau manual ke endpoint kesehatan server backend (/health)
   */
  public async pingHealth(): Promise<boolean> {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.onLine === 'boolean' &&
      !navigator.onLine
    ) {
      this.setOnline(false);
      return false;
    }

    this.state.isChecking = true;
    this.notify();

    try {
      const res = await axios.get(`${BASE_URL}/health`, {
        timeout: 4000,
        headers: { Accept: 'application/json' },
      });

      const isOk = res.status === 200;
      this.state.isOnline = true;
      this.state.isServerReachable = isOk;
      this.state.serverErrorDetail = null;
      this.state.lastCheckedAt = Date.now();
      return isOk;
    } catch (err: any) {
      const isNetworkDown =
        err.code === 'ECONNREFUSED' ||
        err.code === 'ERR_NETWORK' ||
        err.code === 'ECONNABORTED' ||
        !err.response;

      this.state.isServerReachable = !isNetworkDown;
      this.state.serverErrorDetail = isNetworkDown
        ? 'Layanan API EduJi tidak merespons (Port 4000 offline).'
        : `Server merespons kode: ${err.response?.status}`;
      this.state.lastCheckedAt = Date.now();
      return false;
    } finally {
      this.state.isChecking = false;
      this.notify();
    }
  }
}

export const networkStore = new NetworkStore();
