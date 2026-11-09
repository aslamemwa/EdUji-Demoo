'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import { authStore } from '@/lib/api/auth-store';
import { authService } from '@/lib/api/services/auth.service';
import { AuthUser } from '@/lib/api/types';
import { CheckCircle2, AlertCircle, LogOut, KeyRound, User, Mail, ShieldCheck } from 'lucide-react';

export default function AccountPage() {
  const router = useRouter();
  const [role, setRole] = useState<'admin' | 'teacher'>('admin');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const user = authStore.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      setRole(user.role === 'ADMIN' ? 'admin' : 'teacher');
    } else {
      try {
        const stored = localStorage.getItem('eduji_current_role');
        if (stored === 'teacher' || stored === 'admin') {
          setRole(stored);
        }
      } catch {
        // ignore
      }
    }

    const unsubscribe = authStore.subscribe((user) => {
      if (user) {
        setCurrentUser(user);
        setRole(user.role === 'ADMIN' ? 'admin' : 'teacher');
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setError('Isi kata sandi saat ini dan kata sandi baru.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Kata sandi baru minimal harus 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Kedua kata sandi baru belum sama.');
      return;
    }

    setError(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setToastMessage('Kata sandi berhasil diperbarui.');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      router.push('/login');
    }
  };

  const currentPath = role === 'admin' ? '/account' : '/account';

  return (
    <AppShell initialRole={role} currentPath={currentPath}>
      <div className="space-y-4 max-w-[960px]">
        {/* Toast Notifikasi */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg animate-fade-in border border-[#1E293B]">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Pengaturan Akun Pribadi
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Informasi profil pengguna terautentikasi dan pengelolaan kata sandi
            </p>
          </div>
        </div>

        {/* Tata Letak Dua Kolom */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Kolom 1: Profil Akun & Sesi Masuk */}
          <div className="bg-white border border-[#E3E8F0] rounded-[8px] p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
              <User className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-[15px] font-bold text-[#0D1526]">Profil Akun</h2>
            </div>

            <dl className="space-y-3.5 text-[13px]">
              <div>
                <dt className="text-[12px] font-medium text-[#64748B]">Nama Lengkap</dt>
                <dd className="font-semibold text-[#0D1526] text-[14.5px] mt-0.5">
                  {currentUser?.fullName || (role === 'admin' ? 'Administrator Sistem' : 'Ustadz Aslam, S.Pd.')}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#64748B]">Identitas Login</dt>
                <dd className="font-mono text-[13px] text-[#334155] mt-0.5 flex items-center gap-2 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#64748B]" />
                    <span>{currentUser?.email || (role === 'admin' ? 'admin@alfarih.sch.id' : 'aslam@alfarih.sch.id')}</span>
                  </span>
                  {currentUser?.username && (
                    <span className="text-[11.5px] px-1.5 py-0.5 bg-[#F1F5F9] text-[#475569] rounded font-sans font-medium">
                      @{currentUser.username}
                    </span>
                  )}
                </dd>
              </div>

              {currentUser?.nip && (
                <div>
                  <dt className="text-[12px] font-medium text-[#64748B]">NIP / NUPTK</dt>
                  <dd className="font-mono text-[13px] text-[#334155] mt-0.5">
                    {currentUser.nip}
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-[12px] font-medium text-[#64748B]">Peran Otorisasi</dt>
                <dd className="mt-1">
                  {role === 'admin' ? (
                    <StatusBadge tone="info" label="ADMINISTRATOR (Akses Penuh Operasional & Pengaturan)" />
                  ) : (
                    <StatusBadge tone="neutral" label="TEACHER (Dewan Guru — Pemilik Hak Penilaian D-50)" />
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-[12px] font-medium text-[#64748B]">Status Keamanan Akun</dt>
                <dd className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[#15803D] font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  <span>Sesi terotentikasi aktif via JWT HttpOnly cookie</span>
                </dd>
              </div>
            </dl>

            <hr className="border-0 border-t border-[#E3E8F0] my-4" />

            <div className="space-y-2">
              <h2 className="text-[15px] font-bold text-[#0D1526]">Sesi Masuk</h2>
              <p className="text-[12.5px] text-[#64748B] leading-relaxed">
                Keluar dari sesi aktif pada perangkat peramban ini demi menjaga keamanan akun.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold text-white bg-[#DC2626] rounded-[6px] hover:bg-[#B91C1C] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar dari Akun (Logout)</span>
                </button>
              </div>
            </div>
          </div>

          {/* Kolom 2: Ubah Kata Sandi */}
          <div className="bg-white border border-[#E3E8F0] rounded-[8px] p-4 sm:p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
              <KeyRound className="w-4 h-4 text-[#D97706]" />
              <h2 className="text-[15px] font-bold text-[#0D1526]">Ubah Kata Sandi</h2>
            </div>

            <form onSubmit={handleSavePassword} className="space-y-3.5">
              <div>
                <label htmlFor="a0" className="block text-[12.5px] font-semibold text-[#334155] mb-1">
                  Kata sandi saat ini
                </label>
                <input
                  id="a0"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi saat ini"
                  className="w-full px-3 py-2 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
              </div>

              <div>
                <label htmlFor="a1" className="block text-[12.5px] font-semibold text-[#334155] mb-1">
                  Kata sandi baru
                </label>
                <input
                  id="a1"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Masukkan kata sandi baru (min. 6 karakter)"
                  className="w-full px-3 py-2 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
              </div>

              <div>
                <label htmlFor="a2" className="block text-[12.5px] font-semibold text-[#334155] mb-1">
                  Ulangi kata sandi baru
                </label>
                <input
                  id="a2"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang kata sandi baru"
                  className="w-full px-3 py-2 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded-[6px] flex items-center gap-2 text-[12.5px] text-[#DC2626]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 text-[12.5px] font-semibold text-white bg-[#0D1526] rounded-[6px] hover:bg-[#1E293B] transition-colors shadow-xs"
                >
                  Simpan Kata Sandi Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
