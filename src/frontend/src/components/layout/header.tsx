'use client';

import React from 'react';
import Link from 'next/link';
import { PanelLeft, School, Bell, User, LockOpen, ChevronDown } from 'lucide-react';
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
  const displayName = userName || (role === 'admin' ? 'Administrator' : 'Dewan Guru');

  return (
    <header className="sticky top-0 z-50 h-[52px] bg-white/95 backdrop-blur-[8px] border-b border-[#E3E8F0] flex items-center gap-2.5 px-4 flex-none select-none shadow-xs">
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

      {/* Sisi Kanan: Status Sesi Operasional, Bell Notifikasi Borderless, & Profil Modern Ala Dribbble */}
      <div className="flex items-center gap-2 sm:gap-3 flex-none">
        {role === 'admin' && (
          <div className="hidden sm:inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0F172A]">
            <LockOpen className="w-3.5 h-3.5 text-[#15803D] flex-none" />
            <span>Sesi operasional aktif</span>
            <small className="text-[#64748B] text-[11px] font-normal hidden lg:inline">
              · kunci 16.00 WITA
            </small>
          </div>
        )}

        {/* Lonceng Notifikasi Borderless Modern */}
        <Link
          href="/notifications"
          className="relative inline-flex items-center justify-center w-8 h-8 rounded-full text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0D1526] transition-colors"
          aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
          title="Notifikasi"
        >
          <Bell className="w-[18px] h-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-[#2563EB] text-white border-2 border-white rounded-full font-mono text-[9.5px] font-bold leading-none min-w-[15px] h-[15px] px-0.5 flex items-center justify-center shadow-xs">
              {unreadCount}
            </span>
          )}
        </Link>

        {/* Profil Modern Ala Dribbble: Avatar Bulat + Nama & Role 2 Baris */}
        <Link
          href="/account"
          className="inline-flex items-center gap-2 py-1 px-1.5 sm:px-2 rounded-full hover:bg-[#F1F5F9] transition-colors group select-none"
          title="Pengaturan Akun Pribadi"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1E40AF] to-[#3B82F6] text-white font-semibold text-[12px] flex items-center justify-center ring-2 ring-white shadow-xs shrink-0">
            {role === 'admin'
              ? 'AD'
              : displayName
                  .replace(/^(Ustadz|Ustadzah|Pak|Bu|Ibu|Bpk)\.?\s+/i, '')
                  .trim()
                  .slice(0, 2)
                  .toUpperCase() || 'GR'}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-[12.5px] font-semibold text-[#0D1526] leading-tight line-clamp-1 max-w-[160px]">
              {displayName}
            </span>
            <span className="text-[10.5px] font-semibold text-[#2563EB] leading-tight">
              {role === 'admin' ? 'Administrator' : 'Guru'}
            </span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#94A3B8] hidden sm:block group-hover:text-[#475569] transition-colors" />
        </Link>
      </div>
    </header>
  );
}
