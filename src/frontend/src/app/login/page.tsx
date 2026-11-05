import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';

export const metadata: Metadata = {
  title: 'Masuk ke Akun Anda · EdUji — SDIT Al-Farih',
  description: 'Portal Masuk Bersama Administrasi & Guru EdUji CBT Offline-First SDIT Al-Farih',
};

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-6">
      <LoginForm schoolName="SDIT Al-Farih" />
    </main>
  );
}
