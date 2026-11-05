'use client';

import React, { useState, useEffect } from 'react';
import { Header } from './header';
import { Sidebar } from './sidebar';
import { UserRole } from '@/types/navigation';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children?: React.ReactNode;
  initialRole?: UserRole;
  currentPath?: string;
}

export function AppShell({
  children,
  initialRole = 'admin',
  currentPath = '/dashboard',
}: AppShellProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [collapsed, setCollapsed] = useState<boolean>(true); // default ringkas (icon-rail) di desktop
  const [mobileDrawer, setMobileDrawer] = useState<boolean>(false);
  const [activePath, setActivePath] = useState<string>(currentPath);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roleParam = params.get('role');
      if (roleParam === 'teacher' || roleParam === 'admin') {
        setRole(roleParam);
        setActivePath(roleParam === 'admin' ? '/admin/dashboard' : '/teacher/dashboard');
      }
      if (params.get('expand') === '1') {
        setCollapsed(false);
      }
    }
  }, []);

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileDrawer((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  const handleNavigate = (path: string) => {
    setActivePath(path);
    setMobileDrawer(false);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setActivePath(newRole === 'admin' ? '/admin/dashboard' : '/teacher/dashboard');
  };

  return (
    <div className="h-screen h-[100dvh] flex flex-col overflow-hidden bg-[#F3F5F9] text-[#0F172A] font-sans">
      {/* Header Global (Tinggi 52px) */}
      <Header
        role={role}
        appName="EdUji"
        schoolName="SDIT Al-Farih"
        onToggleSidebar={handleToggleSidebar}
        onRoleChange={handleRoleChange}
      />

      {/* Kontainer Layout Bawah: Sidebar + Area Utama */}
      <div className="flex-1 min-h-0 flex relative">
        {/* Sidebar Desktop (Icon-Rail 60px / Expanded 240px) */}
        <div className="hidden lg:flex h-full flex-none">
          <Sidebar
            role={role}
            collapsed={collapsed}
            activePath={activePath}
            onNavigate={handleNavigate}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
          />
        </div>

        {/* Sidebar Mobile Drawer (< 1024px) */}
        {mobileDrawer && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 lg:hidden"
            onClick={() => setMobileDrawer(false)}
          >
            <div
              className="absolute left-0 top-0 bottom-0 w-[240px] bg-white shadow-lg z-50"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar
                role={role}
                collapsed={false}
                activePath={activePath}
                onNavigate={handleNavigate}
                onToggleCollapse={() => setMobileDrawer(false)}
              />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden outline-none bg-[#F3F5F9]"
        >
          <div className="p-5 md:px-7 md:py-6 pb-10 max-w-[1280px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
