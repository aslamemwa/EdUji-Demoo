'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, BookOpen, ClipboardList, GraduationCap, LayoutDashboard, RotateCcw, Send } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/bank-soal', label: 'Bank Soal', icon: BookOpen },
  { href: '/wadah-ujian', label: 'Wadah Ujian', icon: ClipboardList },
  { href: '/pemantauan', label: 'Pemantauan & Hasil', icon: Activity },
  { href: '/publikasi', label: 'Publikasi & Ekspor', icon: Send },
  { href: '/remedial', label: 'Izin Remedial', icon: RotateCcw },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href === '/pemantauan') return pathname.startsWith('/pemantauan') || pathname.startsWith('/penilaian');
  return pathname.startsWith(href);
}

export function Sidebar({ schoolName }: { schoolName: string }) {
  const pathname = usePathname() || '/';

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
      <div className="border-b border-slate-200 px-5 py-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            {/* Identitas produk dikunci sistem (D-61). */}
            <p className="text-lg font-bold leading-tight text-slate-900">EdUji</p>
            <p className="text-xs text-slate-500">{schoolName}</p>
          </div>
        </div>
        <span className="mt-3 inline-block rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
          Portal Guru
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Navigasi utama">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-5 py-4 text-xs text-slate-400">
        Penilaian &amp; publikasi nilai adalah kewenangan Guru (D-50).
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname() || '/';
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 lg:hidden" aria-label="Navigasi">
      {NAV_ITEMS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium',
            isActive(pathname, href) ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600',
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
