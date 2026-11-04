'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  BookOpen,
  ClipboardList,
  LayoutDashboard,
  RotateCcw,
  Send,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function EdujiLogoSvg({ className = 'w-6 h-5' }: { className?: string }) {
  return (
    <svg
      className={cn('login-svg flex-none', className)}
      viewBox="0 0 30 26"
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

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/bank-soal', label: 'Bank Soal', icon: BookOpen },
  { href: '/wadah-ujian', label: 'Wadah Ujian', icon: ClipboardList },
  { href: '/pemantauan', label: 'Pemantauan & Hasil', icon: Activity },
  { href: '/publikasi', label: 'Publikasi & Ekspor', icon: Send },
  { href: '/remedial', label: 'Izin Remedial', icon: RotateCcw },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href === '/pemantauan') return pathname.startsWith('/pemantauan') || pathname.startsWith('/penilaian');
  return pathname.startsWith(href);
}

interface SidebarProps {
  schoolName: string;
  isCollapsed: boolean;
}

export function Sidebar({ schoolName, isCollapsed }: SidebarProps) {
  const pathname = usePathname() || '/';

  return (
    <aside
      className={cn(
        'hidden shrink-0 flex-col border-r border-[var(--border)] bg-white transition-[width] duration-150 ease-in-out lg:flex select-none',
        isCollapsed ? 'w-[60px]' : 'w-[264px]',
      )}
    >
      {/* Brand & Identity Stage 3 */}
      <div
        className={cn(
          'flex flex-col border-b border-[var(--border)] transition-all',
          isCollapsed ? 'items-center px-2 py-3.5' : 'px-5 py-4',
        )}
      >
        <div className="flex items-center gap-2.5">
          <EdujiLogoSvg className="h-5 w-6 text-[#0D1526]" />
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-base font-extrabold leading-none text-[#0D1526] tracking-tight">
                EdUji
              </p>
              <p className="text-[11.5px] text-slate-500 font-medium truncate mt-1">
                {schoolName}
              </p>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <span className="mt-2.5 inline-block self-start rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-700">
            Portal Guru
          </span>
        )}
      </div>

      {/* Navigasi Utama */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3" aria-label="Navigasi utama">
        {!isCollapsed && (
          <div className="px-2 pb-1.5 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Menu Utama
          </div>
        )}
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isRouteActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              title={isCollapsed ? label : undefined}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'group flex items-center gap-2.5 rounded-md text-[13.5px] font-medium transition-colors',
                isCollapsed ? 'h-9 w-full justify-center px-0' : 'px-3 py-2',
                active
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 flex-none transition-colors',
                  active ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-900',
                )}
              />
              {!isCollapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer Catatan Kewenangan */}
      <div
        className={cn(
          'border-t border-[var(--border)] text-slate-400 transition-all',
          isCollapsed ? 'py-3 text-center text-[10px]' : 'px-4 py-3 text-xs leading-relaxed',
        )}
      >
        {isCollapsed ? (
          <span title="Penilaian & publikasi nilai adalah kewenangan Guru (D-50)">D-50</span>
        ) : (
          'Penilaian & publikasi nilai adalah kewenangan Guru (D-50).'
        )}
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname() || '/';
  return (
    <nav
      className="flex gap-1 overflow-x-auto border-b border-[var(--border)] bg-white px-3 py-2 lg:hidden select-none"
      aria-label="Navigasi Guru Mobile"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
              active ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600 hover:bg-slate-50',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
