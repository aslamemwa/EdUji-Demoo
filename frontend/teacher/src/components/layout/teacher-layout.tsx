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

function FullScreenLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Spinner className="h-5 w-5" /> {label}
      </div>
    </div>
  );
}

function AdminForbiddenPanel() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="card max-w-lg p-8 text-center">
        <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-amber-500" />
        <h1 className="text-xl font-bold text-slate-900">Halaman Khusus Dewan Guru</h1>
        <p className="mt-3 text-sm text-slate-600">
          Anda masuk sebagai <strong>{user?.full_name ?? 'Administrator'}</strong> dengan peran Administrator. Portal ini
          memuat fitur akademik (bank soal, penilaian, dan publikasi nilai) yang menjadi kewenangan Guru (D-50).
          Pemantauan pengerjaan siswa bagi Admin tersedia dalam mode hanya-lihat (D-71).
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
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
    <div className="flex min-h-screen">
      <Sidebar schoolName={schoolName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <MobileNav />
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
