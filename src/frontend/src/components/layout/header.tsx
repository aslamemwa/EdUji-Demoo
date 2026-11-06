'use client';

import React from 'react';
import Link from 'next/link';
import { PanelLeft, School, Bell, User, LockOpen } from 'lucide-react';
import { UserRole } from '@/types/navigation';

export function EdujiLogo({ className = 'w-7 h-6' }: { className?: string }) {
  return (
    <svg
      className={className}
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

interface HeaderProps {
  appName?: string;
  schoolName?: string;
  role: UserRole;
  userName?: string;
  unreadCount?: number;
  onToggleSidebar: () => void;
  onRoleChange?: (newRole: UserRole) => void;
}

export function Header({
  appName = 'EdUji',
  schoolName = 'SDIT Al-Farih',
  role,
  userName,
  unreadCount = 2,
  onToggleSidebar,
  onRoleChange,
}: HeaderProps) {
  const displayName = userName || (role === 'admin' ? 'Admin Contoh' : 'Guru Contoh');

  return (
    <header className="h-[52px] bg-white/95 backdrop-blur-[8px] border-b border-[#E3E8F0] flex items-center gap-2.5 px-4 relative flex-none z-40 select-none">
      {/* Tombol Panel / Burger */}
      <button
        type="button"
        onClick={onToggleSidebar}
        className="inline-flex items-center justify-center w-8 h-8 p-0 border border-[#E3E8F0] bg-white text-[#475569] rounded-[6px] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] hover:border-[#CBD5E1]"
        aria-label="Buka atau tutup menu navigasi"
        title="Buka atau tutup menu"
      >
        <PanelLeft className="w-4 h-4" />
      </button>

      {/* Identitas Aplikasi & Sekolah */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="inline-flex items-center gap-1.5 font-semibold text-[14px] tracking-[-0.01em] text-[#0F172A] whitespace-nowrap shrink-0">
          <span className="w-auto h-6 inline-flex items-center justify-center shrink-0">
            <EdujiLogo className="w-[22px] h-[18px]" />
          </span>
          <span className="font-semibold text-[14px] text-[#0F172A]">{appName}</span>
        </div>

        <span className="hidden sm:inline text-[#CBD5E1] text-[14px] select-none shrink-0" aria-hidden="true">
          |
        </span>

        <div className="hidden sm:inline-flex items-center gap-1.5 font-medium text-[13.5px] text-[#475569] min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">
          <span className="w-6 h-6 rounded-[6px] inline-flex items-center justify-center shrink-0 overflow-hidden bg-[#F1F5F9] border border-[#E3E8F0] text-[#64748B]">
            <School className="w-3.5 h-3.5 text-[#64748B]" />
          </span>
          <span className="truncate">{schoolName}</span>
        </div>
      </div>

      {/* Sisi Kanan: Status Sesi Operasional (Format .st Bersih — ICONS.lockOpen), Bell Notifikasi, Profil Akun */}
      <div className="flex items-center gap-3 flex-none">
        {role === 'admin' && (
          <div className="hidden sm:inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0F172A]">
            <LockOpen className="w-3.5 h-3.5 text-[#15803D] flex-none" />
            <span>Sesi operasional aktif</span>
            <small className="text-[#64748B] text-[11.5px] font-normal hidden lg:inline">
              · kunci 16.00 WITA (contoh)
            </small>
          </div>
        )}

        <Link
          href="/notifications"
          className="relative inline-flex items-center justify-center w-[34px] h-[34px] bg-white border border-[#E3E8F0] rounded-[6px] text-[#334155] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
          title="Notifikasi"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <i className="absolute -top-1 -right-1 bg-[#3B5BDB] text-white border-[1.5px] border-white rounded-full font-mono text-[10px] font-semibold not-italic leading-[14px] min-w-[17px] h-[17px] px-1 text-center">
              {unreadCount}
            </i>
          )}
        </Link>

        <div className="flex items-center rounded-[6px] border border-[#E3E8F0] bg-white overflow-hidden shadow-xs">
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 h-[34px] px-2.5 text-[#1E293B] text-[13px] font-medium transition-colors hover:bg-[#F8FAFC]"
            title="Pengaturan Akun Pribadi (W23)"
          >
            <User className="w-4 h-4 text-[#475569]" />
            <span className="hidden md:inline">{displayName}</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onRoleChange) {
                onRoleChange(role === 'admin' ? 'teacher' : 'admin');
              }
            }}
            className="h-[34px] px-2 text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] border-l border-[#E3E8F0] transition-colors"
            title="Klik untuk beralih mode simulasi (Admin ↔ Guru)"
          >
            <span className="font-mono text-[10.5px] font-semibold text-[#475569] bg-[#F1F5F9] border border-[#CBD5E1] rounded px-1.5 leading-4">
              {role.toUpperCase()}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
