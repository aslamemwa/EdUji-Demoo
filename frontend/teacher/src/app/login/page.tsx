'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { ADMIN_PORTAL_URL } from '@/lib/use-auth-guard';
import { getErrorMessage } from '@/lib/utils';
import { Alert, Spinner } from '@/components/ui/states';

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
      setError(getErrorMessage(err, 'Nama pengguna atau kata sandi salah.'));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-indigo-50 p-4">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">EdUji — Portal Guru</h1>
          <p className="mt-1 text-sm text-slate-500">Masuk untuk mengelola soal, ujian, dan penilaian.</p>
        </div>

        {error && <Alert variant="error" className="mb-4">{error}</Alert>}
        {adminNotice && (
          <Alert variant="warning" className="mb-4">
            Akun Anda berperan Administrator. Portal ini khusus Dewan Guru.{' '}
            <a href={ADMIN_PORTAL_URL} className="font-semibold underline">Buka Portal Admin</a>.
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="username" className="label">Nama pengguna</label>
            <input id="username" autoComplete="username" className="input" {...register('username')} />
            {errors.username && <p className="mt-1 text-xs text-rose-600">{errors.username.message}</p>}
          </div>
          <div>
            <label htmlFor="password" className="label">Kata sandi</label>
            <input id="password" type="password" autoComplete="current-password" className="input" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? <Spinner /> : <LogIn className="h-4 w-4" />} Masuk
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Spinner className="h-5 w-5" /></div>}>
      <LoginContent />
    </Suspense>
  );
}
