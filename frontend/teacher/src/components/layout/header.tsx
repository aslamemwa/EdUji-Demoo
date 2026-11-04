'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Clock, Lock, LogOut, Menu } from 'lucide-react';
import { api } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { formatWitaTime } from '@/lib/utils';
import type { OperationalSession } from '@/types';

function getBreadcrumbTitle(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/bank-soal/buat')) return 'Bank Soal / Buat Paket';
  if (pathname.startsWith('/bank-soal/')) return 'Bank Soal / Editor Soal';
  if (pathname.startsWith('/bank-soal')) return 'Bank Soal';
  if (pathname.startsWith('/wadah-ujian/buat')) return 'Wadah Ujian / Buat Jadwal';
  if (pathname.startsWith('/wadah-ujian/')) return 'Wadah Ujian / Detail Sesi';
  if (pathname.startsWith('/wadah-ujian')) return 'Wadah Ujian';
  if (pathname.startsWith('/pemantauan')) return 'Pemantauan & Hasil';
  if (pathname.startsWith('/penilaian/')) return 'Pemantauan / Penilaian Esai';
  if (pathname.startsWith('/penilaian')) return 'Penilaian Jawaban';
  if (pathname.startsWith('/publikasi')) return 'Publikasi & Ekspor';
  if (pathname.startsWith('/remedial')) return 'Izin Remedial';
  return 'Portal Guru';
}

interface HeaderProps {
  schoolName: string;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Header({ schoolName, isCollapsed, onToggleCollapse }: HeaderProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname() || '/';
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

  const breadcrumbTitle = getBreadcrumbTitle(pathname);

  return (
    <header className="hdr h-[52px] bg-white/95 backdrop-blur-sm border-b border-[var(--border)] px-3 md:px-5 flex items-center justify-between select-none z-30">
      {/* Kiri: Toggle Sidebar & Breadcrumb Dinamis */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="burger inline-flex items-center justify-center w-8 h-8 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors flex-none"
          title={isCollapsed ? 'Buka Sidebar (264px)' : 'Ciutkan Sidebar (60px)'}
          aria-label="Toggle navigasi sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs md:text-sm font-medium text-slate-600 truncate">
          <span className="font-extrabold text-[#0D1526] tracking-tight">EdUji</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-500 truncate">{schoolName}</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-semibold truncate">{breadcrumbTitle}</span>
        </div>

        <div className="flex sm:hidden items-center text-sm font-semibold text-slate-900 truncate">
          {breadcrumbTitle}
        </div>
      </div>

      {/* Kanan: Jam WITA, Status Sesi & Profil Guru */}
      <div className="flex items-center gap-2.5 flex-none">
        {/* Jam Operasional WITA */}
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-mono num">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>{now ? formatWitaTime(now) : '--.-- WITA'}</span>
        </span>

        {/* Status Sesi Darurat jika aktif */}
        {session?.is_manually_closed && (
          <span className="badge border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] text-xs">
            <Lock className="h-3 w-3" />
            <span className="hidden sm:inline">Penutupan Darurat</span>
          </span>
        )}

        {/* Nama Guru */}
        <div className="hidden md:flex flex-col text-right">
          <span className="text-xs font-semibold text-slate-900 leading-tight">
            {user?.full_name ?? '-'}
          </span>
          <span className="text-[11px] text-slate-500 leading-tight">
            {user?.username}
          </span>
        </div>

        {/* Tombol Logout */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="btn btn-secondary h-8 px-2.5 text-xs flex items-center gap-1.5"
          title="Keluar dari portal guru"
        >
          <LogOut className="h-3.5 w-3.5 text-slate-500" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
