'use client';

import React, { useEffect, useState } from 'react';
import { WifiOff, ServerOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { networkStore, NetworkState } from '@/lib/api/network-store';

export function ConnectivityBanner() {
  const [state, setState] = useState<NetworkState>(networkStore.getState());
  const [showRestored, setShowRestored] = useState(false);
  const wasProblemRef = React.useRef(false);
  const restoreTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const unsubscribe = networkStore.subscribe((newState) => {
      const hasProblem = !newState.isOnline || !newState.isServerReachable;

      if (wasProblemRef.current && !hasProblem) {
        setShowRestored(true);
        if (restoreTimerRef.current) {
          clearTimeout(restoreTimerRef.current);
        }
        restoreTimerRef.current = setTimeout(() => {
          setShowRestored(false);
        }, 4000);
      }

      wasProblemRef.current = hasProblem;
      setState(newState);
    });

    return () => {
      unsubscribe();
      if (restoreTimerRef.current) {
        clearTimeout(restoreTimerRef.current);
      }
    };
  }, []);

  const handleRetry = async () => {
    await networkStore.pingHealth();
  };

  // 1. Tampilan ketika browser offline sepenuhnya
  if (!state.isOnline) {
    return (
      <div
        role="alert"
        className="w-full bg-[#EF4444] text-white px-4 py-2 text-[13px] font-medium flex items-center justify-between shadow-sm z-50 animate-in slide-in-from-top-1"
      >
        <div className="flex items-center gap-2">
          <WifiOff className="w-4 h-4 shrink-0 text-white" />
          <span>Perangkat Anda sedang offline. Mohon periksa koneksi jaringan atau Wi-Fi Anda.</span>
        </div>
        <span className="text-[12px] opacity-80 uppercase tracking-wider font-semibold">Mode Offline</span>
      </div>
    );
  }

  // 2. Tampilan ketika browser online tetapi backend server tidak dapat dijangkau
  if (!state.isServerReachable) {
    return (
      <div
        role="alert"
        className="w-full bg-[#F59E0B] text-[#78350F] px-4 py-2 text-[13px] font-medium flex items-center justify-between shadow-sm border-b border-[#FBBF24] z-50 animate-in slide-in-from-top-1"
      >
        <div className="flex items-center gap-2">
          <ServerOff className="w-4 h-4 shrink-0 text-[#B45309]" />
          <span>
            {state.serverErrorDetail || 'Layanan API EduJi tidak merespons. Menampilkan data cadangan lokal.'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleRetry}
          disabled={state.isChecking}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/80 hover:bg-white text-[#78350F] rounded-[6px] border border-[#FBBF24] text-[12px] font-semibold transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${state.isChecking ? 'animate-spin' : ''}`} />
          <span>{state.isChecking ? 'Menghubungkan...' : 'Coba Sambungkan'}</span>
        </button>
      </div>
    );
  }

  // 3. Notifikasi singkat saat koneksi berhasil pulih kembali
  if (showRestored) {
    return (
      <div
        role="status"
        className="w-full bg-[#10B981] text-white px-4 py-1.5 text-[13px] font-medium flex items-center justify-center gap-2 shadow-sm z-50 animate-in fade-in"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
        <span>Koneksi ke server EduJi telah berhasil dipulihkan.</span>
      </div>
    );
  }

  return null;
}
