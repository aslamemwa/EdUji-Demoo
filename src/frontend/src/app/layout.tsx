import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Amiri } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-amiri',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#0D1526',
};

export const metadata: Metadata = {
  title: {
    default: 'EdUji — Platform Ujian Sekolah',
    template: '%s · EdUji — SDIT Al-Farih',
  },
  description: 'Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} ${amiri.variable}`}
    >
      <body className="antialiased bg-[#F3F5F9] text-[#0F172A] font-sans">
        {children}
      </body>
    </html>
  );
}
