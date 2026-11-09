'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, ShieldAlert, X } from 'lucide-react';
import { EdujiLogo } from '@/components/layout/header';
import { authService } from '@/lib/api/services/auth.service';

interface LoginFormProps {
  schoolName?: string;
}

function LoginFormInner({ schoolName = 'SDIT Al-Farih' }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSessionExpired = searchParams.get('session_expired') === '1' || searchParams.get('expired') === '1';
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Prefetch rute tujuan agar transisi halaman saat login berlangsung instan (<30ms)
  useEffect(() => {
    router.prefetch('/admin/dashboard');
    router.prefetch('/teacher/dashboard');
  }, [router]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);

    const trimmedUser = identifier.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setValidationError('Username dan kata sandi wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Panggilan API Riil ke Backend NestJS (POST /api/v1/auth/login)
      const data = await authService.login({
        username: trimmedUser,
        password: trimmedPass,
      });

      // Bersihkan sisa data sesi / role lama di penyimpanan browser
      if (typeof window !== 'undefined') {
        localStorage.removeItem('eduji_current_role');
      }

      // Alihkan langsung ke dashboard tujuan yang valid sesuai hak akses pengguna
      const isUserAdmin = data.user.role === 'ADMIN';
      const redirectParam = searchParams.get('redirect');
      
      let targetUrl = isUserAdmin ? '/admin/dashboard' : '/teacher/dashboard';
      if (redirectParam && redirectParam.startsWith('/') && !redirectParam.includes('/login')) {
        // Hanya izinkan redirect ke rute admin jika role adalah ADMIN
        if (redirectParam.startsWith('/admin') && !isUserAdmin) {
          targetUrl = '/teacher/dashboard';
        } else if (redirectParam.startsWith('/teacher') && isUserAdmin) {
          targetUrl = '/admin/dashboard';
        } else {
          targetUrl = redirectParam;
        }
      }

      router.replace(targetUrl);
    } catch (err: any) {
      setIsSubmitting(false);
      console.error('Login error:', err);
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message;

      if (!err.response) {
        setValidationError('Tidak dapat terhubung ke server backend lokal (Port 4000). Pastikan backend aktif.');
      } else if (status === 401) {
        setValidationError('Username atau kata sandi tidak cocok.');
      } else if (status === 403) {
        setValidationError('Akun Anda dinonaktifkan. Hubungi Administrator sekolah.');
      } else if (status === 429) {
        setValidationError('Terlalu banyak percobaan masuk. Silakan tunggu beberapa saat.');
      } else {
        setValidationError(serverMsg || 'Terjadi kesalahan saat memproses login.');
      }
    }
  };

  return (
    <div className="w-full select-none">
      <div className="bg-white border border-[#E2E8F0] rounded-[12px] shadow-sm p-6 sm:p-7">
        {/* Brand Header Centered */}
        <div className="flex flex-col items-center justify-center text-center pb-2">
          <div className="inline-flex items-center justify-center gap-2">
            <span className="inline-flex items-center">
              <EdujiLogo className="w-6 h-6" />
            </span>
            <span className="text-[24px] font-extrabold text-[#0D1526] tracking-[-0.03em] leading-none">
              EdUji
            </span>
          </div>

          {/* Semboyan Elegan & Berwibawa */}
          <div className="text-[11.5px] font-medium text-[#64748B] tracking-[0.02em] mt-1.5">
            Standar Keunggulan Evaluasi Digital
          </div>

          {/* Title */}
          <h1 className="text-[19px] leading-tight font-bold text-[#0D1526] tracking-[-0.02em] mt-4 mb-4">
            Masuk ke Akun Anda
          </h1>
        </div>

        {/* Notifikasi Sesi Kedaluwarsa */}
        {isSessionExpired && !validationError && (
          <div className="p-3 mb-4 rounded-[6px] bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[12.5px] flex items-center gap-2" role="alert">
            <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>Sesi login Anda telah berakhir demi keamanan. Silakan masukkan kata sandi Anda kembali.</span>
          </div>
        )}

        {/* Notifikasi Pesan Kesalahan / Validasi */}
        {validationError && (
          <div className="note tone-critical mb-4 text-[12.5px] p-2.5 rounded-[6px]" role="alert">
            {validationError}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          {/* Field Nama Pengguna / Username */}
          <div className="mb-3.5">
            <label
              htmlFor="identifier"
              className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#475569] mb-1.5"
            >
              NAMA PENGGUNA (USERNAME)
            </label>
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setValidationError(null);
              }}
              placeholder="Contoh: admin atau guru"
              disabled={isSubmitting}
              className="w-full h-[40px] px-3 border border-[#CBD5E1] rounded-[6px] bg-white text-[13px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[2px] focus:ring-[#0D1526]/10 transition-all placeholder:text-[#94A3B8]"
            />
          </div>

          {/* Field Password */}
          <div className="mb-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="pw"
                className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#475569]"
              >
                KATA SANDI
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[11.5px] font-semibold text-[#3B5BDB] hover:text-[#2B44B8] transition-colors cursor-pointer"
                title="Bantuan lupa kata sandi"
              >
                Lupa Kata Sandi?
              </button>
            </div>

            <div className="relative">
              <input
                id="pw"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setValidationError(null);
                }}
                placeholder="••••••••"
                disabled={isSubmitting}
                className="w-full h-[40px] pl-3 pr-9 border border-[#CBD5E1] rounded-[6px] bg-white text-[13px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[2px] focus:ring-[#0D1526]/10 transition-all placeholder:text-[#94A3B8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0D1526] transition-colors p-1"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Checkbox Ingat Saya */}
          <div className="mb-4">
            <label className="inline-flex items-center gap-2 text-[12px] font-medium text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#0D1526] accent-[#0D1526] cursor-pointer"
              />
              <span>
                Ingat Saya <span className="text-[11.5px] text-[#64748B]">(Tetap masuk di perangkat ini)</span>
              </span>
            </label>
          </div>

          {/* Tombol Masuk Utama (Live API) */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[40px] rounded-[6px] bg-[#0D1526] border border-[#0D1526] text-white font-semibold text-[13.5px] flex items-center justify-center transition-all hover:bg-[#1E293B] hover:border-[#1E293B] active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-xs"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memverifikasi kredensial…</span>
              </span>
            ) : (
              'Masuk ke Akun'
            )}
          </button>

          {/* Quick Credential Helper for Instant Testing */}
          <div className="mt-4 p-3 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#475569] space-y-2">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-[#0D1526]">Kredensial Pengujian:</span>
              <span className="font-mono bg-[#E2E8F0] px-1.5 py-0.5 rounded text-[#0F172A] font-semibold">Password: AlFarih2026</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => { setIdentifier('admin'); setPassword('AlFarih2026'); setValidationError(null); }}
                className="text-left p-1.5 rounded bg-white hover:bg-[#F1F5F9] transition border border-[#CBD5E1] cursor-pointer shadow-xs"
              >
                <span className="font-bold text-[#0D1526] block">Akun Admin</span>
                <span className="text-[#64748B]">Username: <code className="font-mono font-bold text-[#0D1526]">admin</code></span>
              </button>
              <button
                type="button"
                onClick={() => { setIdentifier('guru'); setPassword('AlFarih2026'); setValidationError(null); }}
                className="text-left p-1.5 rounded bg-white hover:bg-[#F1F5F9] transition border border-[#CBD5E1] cursor-pointer shadow-xs"
              >
                <span className="font-bold text-[#0D1526] block">Akun Guru</span>
                <span className="text-[#64748B]">Username: <code className="font-mono font-bold text-[#0D1526]">guru</code></span>
              </button>
            </div>
          </div>

          {/* Catatan Bantuan Admin */}
          <div className="text-center mt-4 text-[12px] text-[#64748B]">
            Butuh bantuan?{' '}
            <b className="font-semibold text-[#0D1526]">Hubungi Administrator Sekolah</b>
          </div>
        </form>
      </div>

      {/* Modal Dialog Bantuan Lupa Kata Sandi */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1526]/70 backdrop-blur-md transition-all select-none"
          onClick={() => setShowForgotModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-[460px] bg-white border border-[#CBD5E1] rounded-[10px] shadow-lg p-5 flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#E3E8F0]">
              <div className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#0D1526]">
                <ShieldAlert className="w-4 h-4 text-[#3B5BDB]" />
                <span>Bantuan Reset Kata Sandi</span>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-[#64748B] hover:text-[#0D1526] p-1 rounded hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13.5px] text-[#334155] leading-relaxed">
              Sesuai dengan kebijakan operasional sekolah <b>{schoolName}</b>, sistem <b>tidak menyediakan fitur reset kata sandi mandiri via email</b> untuk mencegah potensi manipulasi akun penguji.
            </p>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-3 text-[13px] text-[#475569]">
              <b>Prosedur Resmi:</b> Silakan hubungi <b>Administrator Sekolah</b> di ruang server/TU untuk melakukan verifikasi identitas dan penerbitan kata sandi baru.
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="btn primary h-9 px-4 text-[13px]"
              >
                Saya Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function LoginForm(props: LoginFormProps) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-[#64748B]">Memuat formulir masuk...</div>}>
      <LoginFormInner {...props} />
    </Suspense>
  );
}
