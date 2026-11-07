'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { EdujiLogo } from '@/components/layout/header';
import { authService } from '@/lib/api/services/auth.service';

interface LoginFormProps {
  schoolName?: string;
}

function LoginFormInner({ schoolName = 'SDIT Al-Farih' }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSessionExpired = searchParams.get('session_expired') === '1' || searchParams.get('expired') === '1';
  const [identifier, setIdentifier] = useState('admin');
  const [password, setPassword] = useState('AdminAlFarih2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setValidationError(null);
    setSuccessMessage(null);

    const trimmedUser = identifier.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      setValidationError('Email/username dan kata sandi wajib diisi.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Panggilan API Riil ke Backend NestJS (POST /api/v1/auth/login)
      const data = await authService.login({
        username: trimmedUser,
        password: trimmedPass,
      });

      setSuccessMessage(`Berhasil masuk sebagai ${data.user.fullName} (${data.user.role})`);

      // Alihkan ke URL asal jika ada, atau ke dashboard sesuai peran
      setTimeout(() => {
        const redirectParam = searchParams.get('redirect');
        if (redirectParam && redirectParam.startsWith('/') && !redirectParam.includes('/login')) {
          router.push(redirectParam);
        } else if (data.user.role === 'ADMIN') {
          router.push('/admin/dashboard');
        } else if (data.user.role === 'TEACHER') {
          router.push('/teacher/dashboard');
        } else {
          router.push('/dashboard');
        }
      }, 300);
    } catch (err: any) {
      console.error('Login error:', err);
      const status = err.response?.status;
      const serverMsg = err.response?.data?.message;

      if (!err.response) {
        setValidationError('Tidak dapat terhubung ke server backend lokal (Port 4000). Pastikan backend aktif.');
      } else if (status === 401) {
        setValidationError('Username/email atau kata sandi tidak cocok.');
      } else if (status === 403) {
        setValidationError('Akun Anda dinonaktifkan. Hubungi Administrator sekolah.');
      } else if (status === 429) {
        setValidationError('Terlalu banyak percobaan masuk. Silakan tunggu beberapa saat.');
      } else {
        setValidationError(serverMsg || 'Terjadi kesalahan saat memproses login.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = (role: 'admin' | 'teacher') => {
    setValidationError(null);
    setSuccessMessage(null);
    if (role === 'admin') {
      setIdentifier('admin');
      setPassword('AdminAlFarih2026!');
    } else {
      setIdentifier('guru1@alfarih.sch.id');
      setPassword('Password123!');
    }
  };

  return (
    <div className="w-full select-none">
      <div className="bg-white p-2 sm:p-2.5">
        {/* Brand & Tag Header */}
        <div className="flex items-start justify-between mb-1">
          <div className="inline-flex items-center gap-3">
            <span className="inline-flex items-center">
              <EdujiLogo className="w-7 h-6" />
            </span>
            <span className="text-[26px] font-extrabold text-[#0D1526] tracking-[-0.03em] leading-none">
              EdUji
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="wf">W01</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#166534]/10 text-[#166534]">
              LIVE API
            </span>
          </div>
        </div>

        {/* School Tag */}
        <div className="mt-1.5 text-[12px] font-semibold text-[#475569]">
          {schoolName} · Portal Administrasi &amp; Guru
        </div>

        {/* Title & Subtitle */}
        <h1 className="text-[24px] leading-tight font-bold text-[#0D1526] tracking-[-0.02em] mt-[22px] mb-2">
          Masuk ke Akun Anda
        </h1>
        <p className="text-[13.5px] leading-relaxed text-[#64748B] mb-[22px]">
          Silakan masukkan email atau username dan kata sandi Anda untuk mengakses portal{' '}
          <b className="font-semibold text-[#0D1526]">{schoolName}</b>.
        </p>

        {/* Notifikasi Sesi Kedaluwarsa */}
        {isSessionExpired && !validationError && (
          <div className="p-3 mb-4 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] text-[13px] flex items-center gap-2" role="alert">
            <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0" />
            <span>Sesi login Anda telah berakhir demi keamanan. Silakan masukkan kata sandi Anda kembali.</span>
          </div>
        )}

        {/* Notifikasi Pesan Kesalahan / Validasi */}
        {validationError && (
          <div className="note tone-critical mb-4" role="alert">
            {validationError}
          </div>
        )}

        {/* Notifikasi Sukses */}
        {successMessage && (
          <div className="p-3 mb-4 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] text-[13px] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          {/* Field Email / Username */}
          <div className="mb-4">
            <label
              htmlFor="identifier"
              className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1.5"
            >
              EMAIL / USERNAME
            </label>
            <input
              id="identifier"
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setValidationError(null);
              }}
              placeholder="admin atau guru@alfarih.sch.id"
              disabled={isSubmitting}
              className="w-full h-[44px] px-3.5 border border-[#CBD5E1] rounded-[8px] bg-white text-[14px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[3px] focus:ring-[#0D1526]/12 transition-all placeholder:text-[#94A3B8]"
            />
          </div>

          {/* Field Password */}
          <div className="mb-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="pw"
                className="text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155]"
              >
                KATA SANDI
              </label>
              <button
                type="button"
                onClick={() => setShowForgotModal(true)}
                className="text-[12px] font-semibold text-[#334155] hover:text-[#0D1526] transition-colors cursor-pointer"
                title="Bantuan lupa kata sandi (OQ-07)"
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
                className="w-full h-[44px] pl-3.5 pr-10 border border-[#CBD5E1] rounded-[8px] bg-white text-[14px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[3px] focus:ring-[#0D1526]/12 transition-all placeholder:text-[#94A3B8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0D1526] transition-colors p-1"
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Checkbox Ingat Saya */}
          <div className="mb-[18px]">
            <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-[#0D1526] accent-[#0D1526] cursor-pointer"
              />
              <span>
                Ingat Saya <span className="text-[12px] text-[#64748B]">(Tetap masuk di perangkat ini)</span>
              </span>
            </label>
          </div>

          {/* Tombol Masuk Utama (Live API) */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-[44px] rounded-[8px] bg-[#0D1526] border border-[#0D1526] text-white font-semibold text-[14px] flex items-center justify-center transition-all hover:bg-[#1E293B] hover:border-[#1E293B] active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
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

          {/* Tombol Isi Otomatis Kredensial untuk Kemudahan Uji Coba */}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleQuickFill('admin')}
              className="flex-1 h-[36px] rounded-[6px] bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#0D1526] text-[12px] font-medium transition-colors"
            >
              Isi Admin
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleQuickFill('teacher')}
              className="flex-1 h-[36px] rounded-[6px] bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#0D1526] text-[12px] font-medium transition-colors"
            >
              Isi Guru
            </button>
          </div>

          {/* Catatan Bantuan Admin */}
          <div className="text-center mt-[22px] text-[12.5px] text-[#64748B]">
            Butuh bantuan?{' '}
            <b className="font-semibold text-[#0D1526]">Hubungi Admin Sekolah</b>{' '}
            <span className="text-[11.5px] text-[#94A3B8]">(tanpa reset mandiri, OQ-07)</span>
          </div>
        </form>
      </div>

      {/* Modal Dialog Bantuan Lupa Kata Sandi (Kepatuhan OQ-07) */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs select-none"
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
              Sesuai dengan kebijakan operasional sekolah <b>{schoolName}</b> (aturan teknis <code>OQ-07</code>), sistem <b>tidak menyediakan fitur reset kata sandi mandiri via email</b> untuk mencegah potensi manipulasi akun penguji.
            </p>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-3 text-[13px] text-[#475569]">
              <b>Prosedur Resmi:</b> Silakan hubungi <b>Administrator Sekolah</b> di ruang server/TU untuk melakukan verifikasi identitas dan penerbitan kata sandi sementara baru.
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
