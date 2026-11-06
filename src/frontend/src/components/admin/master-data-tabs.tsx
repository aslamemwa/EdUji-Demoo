'use client';

import React from 'react';
import Link from 'next/link';

interface MasterDataTabsProps {
  activeTab: 'teachers' | 'classes' | 'students' | 'subjects';
}

export function MasterDataTabs({ activeTab }: MasterDataTabsProps) {
  const tabs = [
    { id: 'teachers', label: 'Akun Guru', href: '/admin/teachers' },
    { id: 'classes', label: 'Kelas & Rombel (3A–6B)', href: '/admin/classes' },
    { id: 'students', label: 'Roster Siswa', href: '/admin/students' },
    { id: 'subjects', label: 'Mata Pelajaran', href: '/admin/subjects' },
  ];

  return (
    <div className="flex border-b border-[#E3E8F0] gap-4 sm:gap-6 text-[13.5px] font-medium pt-1 overflow-x-auto touch-scroll">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`pb-2.5 relative transition-colors whitespace-nowrap shrink-0 ${
              isActive
                ? 'text-[#0D1526] font-semibold'
                : 'text-[#64748B] hover:text-[#0D1526]'
            }`}
          >
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
            )}
          </Link>
        );
      })}
    </div>
  );
}
