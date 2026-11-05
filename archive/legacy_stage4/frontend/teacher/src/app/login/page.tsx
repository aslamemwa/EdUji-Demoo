'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/lib/auth-context';
import { ADMIN_PORTAL_URL } from '@/lib/use-auth-guard';
import { getErrorMessage } from '@/lib/utils';
import { Spinner } from '@/components/ui/states';

function EdujiLogoSvg() {
  return (
    <svg
      className="eduji-logo-svg login-svg"
      viewBox="0 0 30 26"
      width="28"
      height="24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="0" y="1" width="28" height="5.5" rx="1" fill="#0D1526" />
      <rect x="0" y="10.25" width="17.5" height="5.5" rx="1" fill="#0D1526" />
      <rect x="0" y="19.5" width="12.5" height="5.5" rx="1" fill="#0D1526" />
    </svg>
  );
}

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Nama pengguna wajib diisi.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

type LoginForm = z.infer<typeof loginSchema>;

function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/';
  return next;
}

function LoginContent() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const nextPath = safeNextPath(searchParams.get('next'));

  useEffect(() => {
    if (!isLoading && user?.role === 'TEACHER') router.replace(nextPath);
    if (!isLoading && user?.role === 'ADMIN') setAdminNotice(true);
  }, [isLoading, user, router, nextPath]);

  const onSubmit = async (values: LoginForm) => {
    setError(null);
    setAdminNotice(false);
    try {
      const loggedIn = await login(values);
      if (loggedIn.role === 'TEACHER') {
        router.replace(nextPath);
      } else {
        setAdminNotice(true);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Nama pengguna atau kata sandi tidak cocok.'));
    }
  };

  return (
    <div className="auth min-h-screen flex items-center justify-center p-4 bg-[var(--bg-canvas)]">
      <div className="auth-shell w-full max-w-[420px]">
        <div className="card auth-card bg-white p-6 sm:p-8 rounded-xl border border-[var(--border)] shadow-sm">
          {/* Header Brand Stage 3 */}
          <div className="flex items-start justify-between mb-1">
            <div className="login-brand inline-flex items-center gap-3">
              <div className="eduji-mark inline-flex items-center">
                <EdujiLogoSvg />
              </div>
              <span className="eduji-wordmark text-[26px] font-extrabold text-[#0D1526] tracking-tight leading-none">
                EdUji
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10.5px] font-mono bg-slate-100 text-slate-600 border border-slate-300 rounded px-1.5 py-0.5 font-semibold">
                W01
              </span>
            </div>
          </div>

          <div className="login-school-tag mt-1.5 text-xs font-semibold text-slate-600">
            SDIT Al-Farih · Portal Guru
          </div>

          <h1 className="text-2xl font-bold text-[#0D1526] tracking-tight mt-5 mb-2 leading-snug">
            Masuk ke Akun Anda
          </h1>
          <p className="sub text-[13.5px] leading-relaxed text-slate-500 mb-5">
            Silakan masukkan nama pengguna dan kata sandi Anda untuk mengakses dashboard <b>SDIT Al-Farih</b>.
          </p>

          {/* Alert Status */}
          {error && (
            <div
              className="note tone-critical border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] rounded-lg p-3 text-sm mb-4"
              role="alert"
            >
              {error}
            </div>
          )}

          {adminNotice && (
            <div
              className="note tone-caution border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] rounded-lg p-3 text-sm mb-4"
              role="alert"
            >
              Akun Anda berperan Administrator. Portal ini khusus Dewan Guru.{' '}
              <a
                href={ADMIN_PORTAL_URL}
                className="font-semibold underline ml-1 hover:text-[#92400E]"
              >
                Buka Portal Admin
              </a>
              .
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="field-grp mb-4">
              <label htmlFor="username" className="login-label mb-1.5">
                NAMA PENGGUNA
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                placeholder="nama@sekolah.sch.id atau username"
                className="nucleus-field"
                disabled={isSubmitting}
                {...register('username')}
              />
              {errors.username && (
                <p className="mt-1 text-xs text-[#B91C1C] font-medium">{errors.username.message}</p>
              )}
            </div>

            <div className="field-grp mb-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="login-label mb-0">
                  KATA SANDI
                </label>
                <span
                  className="login-forgot text-xs font-semibold text-slate-700 cursor-help"
                  title="Hubungi Admin sekolah. Tidak ada reset mandiri (PRD OQ-07)."
                >
                  Lupa Kata Sandi?
                </span>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="nucleus-field"
                disabled={isSubmitting}
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-[#B91C1C] font-medium">{errors.password.message}</p>
              )}
            </div>

            <label className="login-remember mb-4 flex items-center gap-2 cursor-pointer text-[13px] font-medium text-slate-600">
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded border-slate-300 accent-[#0D1526]"
              />
              <span>
                Ingat Saya <span className="meta text-xs text-slate-400">(Tetap masuk di perangkat ini)</span>
              </span>
            </label>

            <button
              type="submit"
              className="btn primary login-btn-main w-full flex items-center justify-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner className="h-4 w-4 text-white" /> Memeriksa…
                </>
              ) : (
                'Masuk ke Portal Guru'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)]">
          <Spinner className="h-5 w-5 text-slate-600" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
