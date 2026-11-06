'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { EdujiLogo } from '@/components/layout/header';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password.trim()) {
      setError('Kata sandi baru tidak boleh kosong.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Kedua kata sandi belum sama.');
      return;
    }

    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter sesuai panduan keamanan (SECURITY.md).');
      return;
    }

    setIsSaved(true);
    setTimeout(() => {
      router.push('/teacher/dashboard');
    }, 450);
  };

  return (
    <main className="min-h-screen min-h-[100dvh] bg-white flex items-center justify-center py-6 sm:py-8 px-3.5 sm:px-6">
      <div className="w-full max-w-[420px] mx-auto select-none">
        <div className="bg-white p-2 sm:p-2.5">
          {/* Header Row: Logo & Workflow Badges */}
          <div className="flex items-start justify-between mb-4">
            <div className="inline-flex items-center gap-3">
              <span className="inline-flex items-center">
                <EdujiLogo className="w-7 h-6" />
              </span>
              <span className="text-[26px] font-extrabold text-[#0D1526] tracking-[-0.03em] leading-none">
                EdUji
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="wf">W02</span>
              <span className="sample">SIMULASI</span>
            </div>
          </div>

          <h1 className="text-[22px] leading-tight font-bold text-[#0D1526] tracking-[-0.02em] mb-2">
            Buat kata sandi baru
          </h1>
          <p className="text-[13px] leading-relaxed text-[#64748B] mb-5">
            Kamu masuk menggunakan kata sandi sementara dari Admin. Buat kata sandi baru terlebih dahulu; halaman lain terkunci sampai selesai.
          </p>

          {error && (
            <div className="note tone-critical mb-4" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="p1"
                className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1.5"
              >
                Kata sandi baru
              </label>
              <div className="relative">
                <input
                  id="p1"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Minimal 8 karakter"
                  className="w-full h-[44px] pl-3.5 pr-10 border border-[#CBD5E1] rounded-[8px] bg-white text-[14px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[3px] focus:ring-[#0D1526]/12 transition-all placeholder:text-[#94A3B8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0D1526] p-1"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="p2"
                className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1.5"
              >
                Ulangi kata sandi baru
              </label>
              <input
                id="p2"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Ketik ulang kata sandi baru"
                className="w-full h-[44px] px-3.5 border border-[#CBD5E1] rounded-[8px] bg-white text-[14px] text-[#0D1526] focus:outline-none focus:border-[#0D1526] focus:ring-[3px] focus:ring-[#0D1526]/12 transition-all placeholder:text-[#94A3B8]"
              />
            </div>

            <p className="text-[12px] text-[#64748B] pt-0.5">
              Aturan kompleksitas kata sandi mengacu pada <code className="text-[#0D1526] font-mono text-[11.5px]">SECURITY.md</code>.
            </p>

            <div className="flex items-center justify-between pt-3 gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#475569] hover:bg-[#F8FAFC] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali</span>
              </Link>

              <button
                type="submit"
                disabled={isSaved}
                className="px-4 py-2 rounded-[6px] bg-[#0D1526] border border-[#0D1526] text-white font-semibold text-[13px] hover:bg-[#1E293B] hover:border-[#1E293B] transition-all disabled:opacity-60 cursor-pointer"
              >
                {isSaved ? 'Menyimpan…' : 'Simpan & Lanjut'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
