'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Radio,
  Clock,
  Building2,
  GraduationCap,
  BookOpen,
  Users,
  UserCheck,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: 'RINGKASAN',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    ],
  },
  {
    title: 'OPERASIONAL UJIAN',
    items: [
      { name: 'Kontrol Akses Ujian', href: '/kontrol-akses', icon: Radio, badge: 'W11' },
      { name: 'Sesi Operasional', href: '/sesi-operasional', icon: Clock },
    ],
  },
  {
    title: 'MASTER DATA',
    items: [
      { name: 'Profil Sekolah', href: '/profil-sekolah', icon: Building2 },
      { name: 'Rombel Kelas', href: '/rombel', icon: GraduationCap, badge: '8 Rombel' },
      { name: 'Mata Pelajaran', href: '/mata-pelajaran', icon: BookOpen },
      { name: 'Roster Siswa', href: '/siswa', icon: Users },
      { name: 'Pengguna Staf', href: '/staf', icon: UserCheck },
    ],
  },
  {
    title: 'AUDIT & KEAMANAN',
    items: [
      { name: 'Log Audit Sistem', href: '/audit-log', icon: ShieldAlert },
      { name: 'Insiden Keamanan', href: '/keamanan', icon: AlertTriangle },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800 bg-slate-950">
        <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white text-lg shadow-sm">
          EJ
        </div>
        <div>
          <div className="text-base font-bold text-white tracking-tight leading-none flex items-center gap-1.5">
            EduJi
            <span className="text-[10px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded">
              ADMIN
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 font-medium">SDIT Al-Farih</p>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
        {navSections.map((section) => (
          <div key={section.title}>
            <div className="px-3 mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              {section.title}
            </div>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                        isActive
                          ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-slate-400')} />
                        <span>{item.name}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={cn(
                            'text-[10px] px-1.5 py-0.5 rounded font-semibold',
                            isActive
                              ? 'bg-emerald-700 text-emerald-100'
                              : 'bg-slate-800 text-slate-400 border border-slate-700',
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer System Info */}
      <div className="p-4 border-t border-slate-800 text-[11px] text-slate-400 bg-slate-950/50">
        <div className="flex items-center justify-between">
          <span>Server Mandiri</span>
          <span className="text-emerald-400 font-medium">Online</span>
        </div>
        <div className="mt-1 text-slate-400">WITA (Asia/Makassar)</div>
      </div>
    </aside>
  );
}
