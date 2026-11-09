'use client';

import React from 'react';
import Link from 'next/link';
import {
  Home,
  Lock,
  BarChart3,
  School,
  Sliders,
  FileText,
  CheckSquare,
  Send,
  Bell,
  PanelLeft,
  Activity,
  History,
} from 'lucide-react';
import { UserRole, NavItem } from '@/types/navigation';
import { cn } from '@/lib/utils';

interface SidebarProps {
  role: UserRole;
  collapsed: boolean;
  activePath: string;
  onNavigate: (href: string) => void;
  onToggleCollapse: () => void;
}

export function Sidebar({
  role,
  collapsed,
  activePath,
  onNavigate,
  onToggleCollapse,
}: SidebarProps) {
  const adminNavItems: NavItem[] = [
    {
      id: 'admin-dash',
      label: 'Dashboard',
      href: '/admin/dashboard',
      iconName: 'home',
      match: ['/admin/dashboard', '/dashboard'],
    },
    {
      id: 'admin-access',
      label: 'Kontrol Akses Ujian',
      href: '/admin/monitoring',
      iconName: 'lockOpen',
      match: ['/admin/monitoring', '/admin/access', '/exams/access'],
    },
    {
      id: 'admin-mon',
      label: 'Pemantauan dan Hasil Ujian',
      href: '/admin/live-monitoring',
      iconName: 'chart',
      match: ['/admin/live-monitoring', '/teacher/monitoring', '/monitoring'],
    },
    {
      id: 'admin-master',
      label: 'Data Sekolah',
      href: '/admin/classes',
      iconName: 'school',
      match: ['/admin/classes', '/admin/teachers', '/admin/students', '/master'],
    },
    {
      id: 'admin-settings',
      label: 'Pengaturan',
      href: '/admin/settings',
      iconName: 'sliders',
      match: ['/admin/settings', '/admin/audit', '/audit', '/settings', '/account'],
    },
  ];

  const teacherNavItems: NavItem[] = [
    {
      id: 'teacher-dash',
      label: 'Dashboard',
      href: '/teacher/dashboard',
      iconName: 'home',
      match: ['/teacher/dashboard', '/dashboard'],
    },
    {
      id: 'teacher-exams',
      label: 'Ujian dan Soal',
      href: '/teacher/exams',
      iconName: 'file',
      match: ['/teacher/exams', '/teacher/question-banks', '/exams', '/questions'],
    },
    {
      id: 'teacher-mon',
      label: 'Pemantauan Ujian',
      href: '/teacher/monitoring',
      iconName: 'activity',
      match: ['/teacher/monitoring', '/monitoring'],
    },
    {
      id: 'teacher-results',
      label: 'Hasil dan Penilaian',
      href: '/teacher/results',
      iconName: 'checkSq',
      match: [
        '/teacher/results',
        '/teacher/grading',
        '/teacher/results/detail',
      ],
    },
    {
      id: 'teacher-pub',
      label: 'Publikasi Hasil',
      href: '/teacher/publication',
      iconName: 'send',
      match: ['/teacher/publication', '/publication'],
    },
    {
      id: 'teacher-remedial',
      label: 'Izin Remedial',
      href: '/teacher/remedial',
      iconName: 'history',
      match: ['/teacher/remedial', '/remedial'],
    },
    {
      id: 'teacher-notif',
      label: 'Notifikasi',
      href: '/notifications',
      iconName: 'bell',
      badge: 2,
      match: ['/notifications'],
    },
  ];

  const items = role === 'admin' ? adminNavItems : teacherNavItems;

  const renderIcon = (name: NavItem['iconName'], isActive: boolean) => {
    const iconClass = cn('w-4 h-4 flex-none', isActive ? 'text-[#3B5BDB]' : 'text-[#64748B]');
    switch (name) {
      case 'home':
        return <Home className={iconClass} />;
      case 'lockOpen':
        return <Lock className={iconClass} />;
      case 'chart':
        return <BarChart3 className={iconClass} />;
      case 'activity':
        return <Activity className={iconClass} />;
      case 'history':
        return <History className={iconClass} />;
      case 'school':
        return <School className={iconClass} />;
      case 'sliders':
        return <Sliders className={iconClass} />;
      case 'file':
        return <FileText className={iconClass} />;
      case 'checkSq':
        return <CheckSquare className={iconClass} />;
      case 'send':
        return <Send className={iconClass} />;
      case 'bell':
        return <Bell className={iconClass} />;
      default:
        return <Home className={iconClass} />;
    }
  };

  const collapseLabel = collapsed ? 'Perluas navigasi' : 'Ciutkan navigasi';

  return (
    <aside
      className={cn(
        'h-full flex flex-col justify-between bg-white border-r border-[#E3E8F0] p-2 transition-all duration-150 select-none overflow-y-auto overflow-x-hidden',
        collapsed ? 'w-[60px] items-center' : 'w-[240px]'
      )}
      aria-label="Navigasi utama"
    >
      {/* Daftar Item Navigasi */}
      <div className="flex-1 flex flex-col gap-0.5 w-full">
        {items.map((item) => {
          const isActive =
            item.match.some((m) => activePath === m || activePath.startsWith(m + '/')) ||
            activePath === item.href;

          return (
            <Link
              key={item.id}
              href={item.href}
              prefetch={true}
              onClick={() => onNavigate(item.href)}
              title={item.label}
              className={cn(
                'flex items-center gap-2.5 w-full rounded-[6px] text-[13.5px] leading-5 transition-colors font-medium text-left',
                collapsed ? 'justify-center p-2 h-9 w-[42px] mx-auto' : 'px-2.5 py-1.5',
                isActive
                  ? 'bg-[#EDF2FF] text-[#2B44B8] font-semibold shadow-[inset_3px_0_0_#3B5BDB]'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
              )}
            >
              <span
                className="flex items-center justify-center flex-none"
                aria-hidden="true"
              >
                {renderIcon(item.iconName, isActive)}
              </span>

              {!collapsed && (
                <span className="flex-1 min-w-0 truncate text-[13.5px]">{item.label}</span>
              )}

              {!collapsed && item.badge !== undefined && item.badge > 0 && (
                <span className="font-mono text-[11px] font-semibold bg-[#EDF2FF] text-[#2B44B8] border border-[#BFDBFE] rounded-full px-1.5 leading-4">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Tombol Collapse di Footer */}
      <div className="pt-2 border-t border-[#E3E8F0] w-full">
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapseLabel}
          aria-label={collapseLabel}
          className={cn(
            'flex items-center gap-2.5 w-full rounded-[6px] text-[13.5px] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors',
            collapsed ? 'justify-center p-2 h-9 w-[42px] mx-auto' : 'px-2.5 py-1.5'
          )}
        >
          <span className="flex items-center justify-center flex-none text-[#64748B]">
            <PanelLeft className="w-4 h-4" />
          </span>
          {!collapsed && (
            <span className="flex-1 min-w-0 truncate text-[13px]">{collapseLabel}</span>
          )}
        </button>
      </div>
    </aside>
  );
}
