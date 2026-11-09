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
        const derivedRole: UserRole = user.role === 'ADMIN' ? 'admin' : 'teacher';
        setRole(derivedRole);

        // Route Guard: Cegah Guru masuk ke rute Admin dan sebaliknya
        if (typeof window !== 'undefined') {
          const path = window.location.pathname;
          if (user.role === 'TEACHER' && path.startsWith('/admin')) {
            router.replace('/teacher/dashboard');
          } else if (user.role === 'ADMIN' && path.startsWith('/teacher')) {
            if (path === '/teacher/monitoring') {
              router.replace('/admin/live-monitoring');
            } else {
              router.replace('/admin/dashboard');
            }
          }
        }
      }
    });

    // Inisialisasi pemulihan sesi jika access token belum dimuat
    if (!authStore.getAccessToken()) {
      authService.initSession().catch(() => {});
    }

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentUser = authStore.getCurrentUser();
      if (currentUser) {
        const derivedRole: UserRole = currentUser.role === 'ADMIN' ? 'admin' : 'teacher';
        setRole(derivedRole);
        const path = window.location.pathname;
        if (currentUser.role === 'TEACHER' && path.startsWith('/admin')) {
          router.replace('/teacher/dashboard');
          return;
        } else if (currentUser.role === 'ADMIN' && path.startsWith('/teacher')) {
          if (path === '/teacher/monitoring') {
            router.replace('/admin/live-monitoring' + (window.location.search || ''));
          } else {
            router.replace('/admin/dashboard');
          }
          return;
        }
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get('expand') === '1') {
        setCollapsed(false);
      }
      // Calculate unread count
      try {
        const storedNotifs = localStorage.getItem('eduji_notifications');
        const notifs: NotificationItem[] = storedNotifs
          ? JSON.parse(storedNotifs)
          : INITIAL_NOTIFICATIONS;
        const currentActiveRole = currentUser
          ? (currentUser.role === 'ADMIN' ? 'admin' : 'teacher')
          : initialRole;
        const un = notifs.filter(
          (n) => n.roles.includes(currentActiveRole as 'teacher' | 'admin') && !n.read
        ).length;
        setUnreadCount(un);
      } catch {
        // ignore
      }
    }
  }, [initialRole, router]);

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
    // Role murni mengikuti akun yang sedang login, tidak bisa ditukar sembarangan di mode produksi
    setRole(newRole);
    const target = newRole === 'admin' ? '/admin/dashboard' : '/teacher/dashboard';
    setActivePath(target);
    router.push(target);
  };

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#F3F5F9] text-[#0F172A] font-sans">
      {/* Bagian Atas Web: Terkunci Permanen di Puncak Layar (Anti-Scroll di HP & Desktop) */}
      <div className="relative z-50 flex-none w-full bg-white shadow-xs">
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
      </div>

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

        {/* Sidebar Mobile Drawer (< 1024px, Z-Index 60 di atas sticky header) */}
        {mobileDrawer && (
          <div
            className="fixed inset-0 bg-[#0D1526]/70 backdrop-blur-md transition-all z-[60] lg:hidden"
            onClick={() => setMobileDrawer(false)}
          >
            <div
              className="absolute left-0 top-0 bottom-0 w-[260px] max-w-[85vw] bg-white shadow-2xl z-[60] flex flex-col transition-transform duration-200 ease-out"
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

        {/* Main Content Area: Pengguliran Murni di Dalam Elemen Ini */}
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden outline-none bg-[#F3F5F9] bg-canvas-ornament touch-scroll scroll-smooth overscroll-y-contain"
        >
          <div className="p-3.5 sm:p-5 md:px-7 md:py-6 pb-12 pb-safe max-w-[1280px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
