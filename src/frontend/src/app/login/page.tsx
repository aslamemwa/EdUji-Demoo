import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';

export const metadata: Metadata = {
  title: 'Masuk ke Akun Anda · EdUji — SDIT Al-Farih',
  description: 'Portal Masuk Bersama Administrasi & Guru EdUji CBT Offline-First SDIT Al-Farih',
};

export default function LoginPage() {
  return (
    <main className="min-h-screen min-h-[100dvh] bg-[#F3F5F9] bg-canvas-ornament flex items-center justify-center py-6 sm:py-8 px-3.5 sm:px-6">
      <div className="w-full max-w-[420px] mx-auto">
        <LoginForm schoolName="SDIT Al-Farih" />
      </div>
    </main>
  );
}
