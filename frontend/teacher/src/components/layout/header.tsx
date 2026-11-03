'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, LogOut, Lock, UserCircle2 } from 'lucide-react';
import { api } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { formatWitaTime } from '@/lib/utils';
import type { OperationalSession } from '@/types';

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [now, setNow] = useState<Date | null>(null);
  const [session, setSession] = useState<OperationalSession | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get<OperationalSession>('/operational-session')
      .then((res) => {
        if (!cancelled) setSession(res?.data ?? null);
      })
      .catch(() => {
        // Status sesi bersifat informatif; kegagalan tidak memblokir halaman.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    router.replace('/login');
  };

  const lockTime = session?.lock_time ? session.lock_time.slice(0, 5) : null;

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 md:px-6">
      <div className="flex items-center gap-3 text-sm">
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <Clock className="h-4 w-4" />
          <span className="num">{now ? formatWitaTime(now) : '--.-- WITA'}</span>
        </span>
        {session && (
          session.is_manually_closed ? (
            <span className="badge bg-rose-100 text-rose-800">
              <Lock className="h-3 w-3" /> Penutupan darurat aktif
            </span>
          ) : (
            lockTime && (
              <span className="hidden text-xs text-slate-500 sm:inline">
                Batas mulai ujian harian: <span className="num font-medium">{lockTime} WITA</span>
              </span>
            )
          )
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-right sm:flex">
          <UserCircle2 className="h-8 w-8 text-slate-400" />
          <div>
            <p className="text-sm font-medium text-slate-800">{user?.full_name ?? '-'}</p>
            <p className="text-xs text-slate-500">{user?.username}</p>
          </div>
        </div>
        <button type="button" onClick={handleLogout} disabled={isLoggingOut} className="btn btn-secondary">
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
