'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { EdujiLogo } from '@/components/layout/header';

export type LoginDemoState = 'normal' | 'loading' | 'error' | 'nonaktif' | 'offline';

interface LoginFormProps {
  schoolName?: string;
}

export function LoginForm({ schoolName = 'SDIT Al-Farih' }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('pengguna.contoh@example.test');
  const [password, setPassword] = useState('contoh-bukan-sandi-asli');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [demoState, setDemoState] = useState<LoginDemoState>('normal');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const chips: [LoginDemoState, string][] = [
    ['normal', 'Normal'],
    ['loading', 'Loading'],
    ['error', 'Kredensial salah'],
    ['nonaktif', 'Akun nonaktif'],
    ['offline', 'Offline'],
  ];

  const isDisabled = demoState === 'loading' || demoState === 'offline' || isSubmitting;

  const handleLogin = (role: 'admin' | 'teacher') => {
    setValidationError(null);

    // Validasi form lokal reaktif
    if (!email.trim() || !password.trim()) {
      setValidationError('Email dan kata sandi wajib diisi.');
      return;
    }

    if (demoState === 'error') {
      setValidationError('Email atau kata sandi tidak cocok.');
      return;
    }

    if (demoState === 'nonaktif') {
      setValidationError('Akunmu dinonaktifkan. Hubungi Admin sekolah.');
      return;
    }

    if (demoState === 'offline') {
      setValidationError('Tidak ada koneksi. Masuk membutuhkan koneksi ke server.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      // Simulasi berhasil masuk ke dashboard sesuai peran
      router.push(role === 'admin' ? '/?role=admin' : '/?role=teacher');
    }, 500);
  };

  return (
    <div className="w-full max-w-[420px] mx-auto select-none">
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
            <span className="sample">SIMULASI</span>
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
          Silakan masukkan email dan kata sandi Anda untuk mengakses dashboard{' '}
          <b className="font-semibold text-[#0D1526]">{schoolName}</b>.
        </p>

        {/* Pesan Kesalahan / Validasi Semantik */}
        {validationError && (
          <div className="note tone-critical mb-4" role="alert">
            {validationError}
          </div>
        )}

        {demoState === 'error' && !validationError && (
          <div className="note tone-critical mb-4" role="alert">
            Email atau kata sandi tidak cocok.
          </div>
        )}

        {demoState === 'nonaktif' && !validationError && (
          <div className="note tone-critical mb-4" role="alert">
            Akunmu dinonaktifkan. Hubungi Admin sekolah.
          </div>
        )}

        {demoState === 'offline' && !validationError && (
          <div className="note tone-caution mb-4" role="alert">
            Tidak ada koneksi. Masuk membutuhkan koneksi ke server.
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={(e) => e.preventDefault()}>
          {/* Field Email (mb-4 = 16px) */}
          <div className="mb-4">
            <label
              htmlFor="em"
              className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1.5"
            >
              EMAIL
            </label>
            <input
              id="em"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setValidationError(null);
              }}
              placeholder="nama@sekolah.sch.id"
              className="w-full h-[44px] px-3.5 border border-[#CBD5E1] rounded-[8px] bg-white text-[14px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[3px] focus:ring-[#0D1526]/12 transition-all placeholder:text-[#94A3B8]"
            />
          </div>

          {/* Field Password (mb-3.5 = 14px) */}
          <div className="mb-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="pw"
                className="text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155]"
              >
                KATA SANDI
              </label>
              <span
                className="text-[12px] font-semibold text-[#334155] cursor-help"
                title="Hubungi Admin sekolah. Tidak ada reset mandiri (OQ-07)."
              >
                Lupa Kata Sandi?
              </span>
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

          {/* Checkbox Ingat Saya (mb-[18px] = 18px) */}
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

          {/* Tombol Masuk Admin (Utama, h-[44px]) */}
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => handleLogin('admin')}
            className="w-full h-[44px] rounded-[8px] bg-[#0D1526] border border-[#0D1526] text-white font-semibold text-[14px] flex items-center justify-center transition-all hover:bg-[#1E293B] hover:border-[#1E293B] active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {demoState === 'loading' || isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memeriksa…</span>
              </span>
            ) : (
              'Masuk sebagai Admin (simulasi)'
            )}
          </button>

          {/* Tombol Masuk Guru (Sekunder, mt-2 = 8px, h-[42px]) */}
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => handleLogin('teacher')}
            className="w-full h-[42px] mt-2 rounded-[8px] bg-white border border-[#CBD5E1] text-[#0D1526] font-semibold text-[13.5px] flex items-center justify-center transition-all hover:bg-[#F8FAFC] hover:border-[#94A3B8] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            Masuk sebagai Guru (simulasi)
          </button>

          {/* Simulasi Ganti Sandi Sementara (mt-1.5 = 6px) */}
          <button
            type="button"
            onClick={() => {
              setValidationError('Simulasi: alur ganti sandi sementara siap diintegrasikan pada W02.');
            }}
            className="w-full mt-1.5 py-1 text-[12px] text-[#475569] hover:text-[#0D1526] text-center transition-colors"
          >
            Simulasi: login pertama dengan sandi sementara (W02)
          </button>

          {/* Catatan Bantuan Admin (mt-[22px] = 22px) */}
          <div className="text-center mt-[22px] text-[12.5px] text-[#64748B]">
            Butuh bantuan?{' '}
            <b className="font-semibold text-[#0D1526]">Hubungi Admin Sekolah</b>{' '}
            <span className="text-[11.5px] text-[#94A3B8]">(tanpa reset mandiri, OQ-07)</span>
          </div>

          {/* Bar Kontrol State Demo (mt-5 = 20px, pt-3.5 = 14px) */}
          <div className="border-t border-dashed border-[#E2E8F0] pt-3.5 mt-5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[12px] text-[#64748B] font-medium mr-1">State:</span>
              {chips.map(([st, label]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setDemoState(st);
                    setValidationError(null);
                  }}
                  className={`text-[12px] px-2.5 py-1 rounded-[6px] border font-medium transition-colors ${
                    demoState === st
                      ? 'bg-[#0D1526] text-white border-[#0D1526]'
                      : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-[11.5px] text-[#94A3B8] text-center mt-1.5">
              Simulasi antarmuka tanpa autentikasi nyata. Angka timeout sesi belum ditetapkan (OQ-07).
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
