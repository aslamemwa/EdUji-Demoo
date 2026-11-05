import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'EdUji — Platform Ujian Sekolah',
  description: 'Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased bg-[#F3F5F9] text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}
