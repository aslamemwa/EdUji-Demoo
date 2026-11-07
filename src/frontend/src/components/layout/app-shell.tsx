'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from './header';
import { Sidebar } from './sidebar';
import { ConnectivityBanner } from './connectivity-banner';
import { UserRole } from '@/types/navigation';
import { cn } from '@/lib/utils';
import { NotificationItem, INITIAL_NOTIFICATIONS } from '@/lib/mock-system';
import { authStore } from '@/lib/api/auth-store';
import { authService } from '@/lib/api/services/auth.service';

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
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(initialRole);
  const [userName, setUserName] = useState<string>('');
  const [collapsed, setCollapsed] = useState<boolean>(true); // default ringkas (icon-rail) di desktop
  const [mobileDrawer, setMobileDrawer] = useState<boolean>(false);
  const [activePath, setActivePath] = useState<string>(currentPath);
  const [unreadCount, setUnreadCount] = useState<number>(2);

  useEffect(() => {
    // Berlangganan ke auth store untuk pembaruan profil user riil
    const unsubscribe = authStore.subscribe((user) => {
      if (user) {
        setUserName(user.fullName);
        if (user.role === 'ADMIN') setRole('admin');
        else if (user.role === 'TEACHER') setRole('teacher');
      }
    });

    // Inisialisasi pemulihan sesi jika access token belum dimuat
    if (!authStore.getAccessToken()) {
      authService.initSession().catch(() => {});
    }

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const roleParam = params.get('role');
      if (roleParam === 'teacher' || roleParam === 'admin') {
        setRole(roleParam);
      } else {
        const storedRole = localStorage.getItem('eduji_current_role');
        if (storedRole === 'admin' || storedRole === 'teacher') {
          setRole(storedRole as UserRole);
        }
      }
      if (params.get('expand') === '1') {
        setCollapsed(false);
      }
      // Calculate unread count
      try {
        const storedNotifs = localStorage.getItem('eduji_notifications');
        const notifs: NotificationItem[] = storedNotifs
          ? JSON.parse(storedNotifs)
          : INITIAL_NOTIFICATIONS;
        const targetRole = roleParam || localStorage.getItem('eduji_current_role') || initialRole;
        const un = notifs.filter(
          (n) => n.roles.includes(targetRole as 'teacher' | 'admin') && !n.read
        ).length;
        setUnreadCount(un);
      } catch {
        // ignore
      }
    }
  }, [initialRole]);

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
    router.push(path);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_current_role', newRole);
      } catch {
        // ignore
      }
    }
    const target = newRole === 'admin' ? '/admin/dashboard' : '/teacher/dashboard';
    setActivePath(target);
    router.push(target);
  };

  return (
    <div className="h-screen h-[100dvh] flex flex-col overflow-hidden bg-[#F3F5F9] text-[#0F172A] font-sans">
      {/* Banner Ketahanan Jaringan & Konektivitas */}
      <ConnectivityBanner />

      {/* Header Global (Tinggi 52px) */}
      <Header
        role={role}
        userName={userName || undefined}
        appName="EdUji"
        schoolName="SDIT Al-Farih"
        unreadCount={unreadCount}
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
              className="absolute left-0 top-0 bottom-0 w-[260px] max-w-[85vw] bg-white shadow-2xl z-50 flex flex-col transition-transform duration-200 ease-out"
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
          className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden outline-none bg-[#F3F5F9] touch-scroll"
        >
          <div className="p-3.5 sm:p-5 md:px-7 md:py-6 pb-12 pb-safe max-w-[1280px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
