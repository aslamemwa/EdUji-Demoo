'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { api } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { ADMIN_PORTAL_URL, useAuthGuard } from '@/lib/use-auth-guard';
import { Header } from '@/components/layout/header';
import { MobileNav, Sidebar } from '@/components/layout/sidebar';
import { Spinner } from '@/components/ui/states';
import type { SchoolProfile } from '@/types';

const DEFAULT_SCHOOL_NAME = 'SDIT Al-Farih';
const SIDEBAR_COLLAPSED_KEY = 'eduji_teacher_sidebar_collapsed';

function FullScreenLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)]">
      <div className="flex items-center gap-2.5 text-sm text-slate-500 font-medium">
        <Spinner className="h-5 w-5 text-slate-700" /> {label}
      </div>
    </div>
  );
}

function AdminForbiddenPanel() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6">
      <div className="card max-w-lg p-8 text-center bg-white rounded-xl border border-[var(--border)] shadow-sm">
        <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-amber-500" />
        <h1 className="text-xl font-bold text-slate-900">Halaman Khusus Dewan Guru</h1>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          Anda masuk sebagai <strong>{user?.full_name ?? 'Administrator'}</strong> dengan peran Administrator. Portal ini
          memuat fitur akademik (bank soal, penilaian, dan publikasi nilai) yang menjadi kewenangan Guru (D-50).
          Pemantauan pengerjaan siswa bagi Admin tersedia dalam mode hanya-lihat (D-71).
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <a href={ADMIN_PORTAL_URL} className="btn btn-primary">
            Buka Portal Admin
          </a>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={async () => {
              await logout();
              router.replace('/login');
            }}
          >
            Keluar &amp; Masuk sebagai Guru
          </button>
        </div>
      </div>
    </div>
  );
}

export function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { status } = useAuthGuard();
  const [schoolName, setSchoolName] = useState(DEFAULT_SCHOOL_NAME);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Baca status ciut/buka sidebar dari memori lokal
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (saved === 'true') setIsCollapsed(true);
    } catch {
      // Abaikan jika browser membatasi akses localStorage
    }
  }, []);

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const nextState = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(nextState));
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }
      return nextState;
    });
  };

  useEffect(() => {
    if (status !== 'authorized') return;
    let cancelled = false;
    api
      .get<SchoolProfile>('/school-profile')
      .then((res) => {
        const name = res?.data?.school_name;
        if (!cancelled && name) setSchoolName(name);
      })
      .catch(() => {
        // Nama bawaan tetap dipakai bila profil gagal dimuat.
      });
    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status === 'loading') return <FullScreenLoader label="Memeriksa sesi…" />;
  if (status === 'unauthenticated') return <FullScreenLoader label="Mengalihkan ke halaman masuk…" />;
  if (status === 'forbidden') return <AdminForbiddenPanel />;

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-canvas)]">
      {/* Sidebar Desktop Collapsible Icon-Rail (Two-pane layout) */}
      <Sidebar schoolName={schoolName} isCollapsed={isCollapsed} />

      {/* Konten Utama dengan Scroll Mandiri */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header
          schoolName={schoolName}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />
        <MobileNav />
        <main className="flex-1 overflow-y-auto px-4 py-5 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
