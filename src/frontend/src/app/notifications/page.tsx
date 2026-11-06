'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import {
  INITIAL_NOTIFICATIONS,
  NotificationItem,
} from '@/lib/mock-system';
import {
  Send,
  FileSearch,
  Clock,
  RotateCcw,
  ShieldAlert,
  Unlock,
  Bell,
  AlertCircle,
  Activity,
  CheckCircle2,
  Users,
  Shield,
} from 'lucide-react';

export default function NotificationsPage() {
  const router = useRouter();
  const [role, setRole] = useState<'teacher' | 'admin'>('teacher');
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [filterUnreadOnly, setFilterUnreadOnly] = useState(false);

  // Initialize notifications from localStorage if available, or INITIAL_NOTIFICATIONS
  useEffect(() => {
    try {
      const stored = localStorage.getItem('eduji_notifications');
      if (stored) {
        setNotifs(JSON.parse(stored));
      } else {
        setNotifs(INITIAL_NOTIFICATIONS);
      }
      const storedRole = localStorage.getItem('eduji_current_role');
      if (storedRole === 'admin' || storedRole === 'teacher') {
        setRole(storedRole);
      }
    } catch {
      setNotifs(INITIAL_NOTIFICATIONS);
    }
  }, []);

  // Save to localStorage on change
  const saveNotifs = (updated: NotificationItem[]) => {
    setNotifs(updated);
    try {
      localStorage.setItem('eduji_notifications', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Filter for role
  const mineNotifs = notifs.filter((n) => n.roles.includes(role));
  const unreadCount = mineNotifs.filter((n) => !n.read).length;
  const displayList = mineNotifs.filter((n) => !filterUnreadOnly || !n.read);

  // Action: Mark single notification read
  const handleMarkRead = (id: string, targetUrl?: string) => {
    const updated = notifs.map((n) => (n.id === id ? { ...n, read: true } : n));
    saveNotifs(updated);
    if (targetUrl) {
      router.push(targetUrl);
    }
  };

  // Action: Mark all read for current role
  const handleMarkAllRead = () => {
    const updated = notifs.map((n) =>
      n.roles.includes(role) ? { ...n, read: true } : n
    );
    saveNotifs(updated);
  };

  // Icon mapping matching prototype KIND_ICON
  const getKindIcon = (kind: string) => {
    switch (kind) {
      case 'Jawaban dikirim':
        return <Send className="w-4 h-4 text-[#2563EB]" />;
      case 'Perlu diperiksa':
        return <FileSearch className="w-4 h-4 text-[#D97706]" />;
      case 'Pengecualian':
        return <Clock className="w-4 h-4 text-[#475569]" />;
      case 'Remedial':
        return <RotateCcw className="w-4 h-4 text-[#059669]" />;
      case 'Keamanan':
        return <ShieldAlert className="w-4 h-4 text-[#DC2626]" />;
      case 'Akses ujian':
        return <Unlock className="w-4 h-4 text-[#3B82F6]" />;
      case 'Aktivitas ujian':
        return <Activity className="w-4 h-4 text-[#6366F1]" />;
      case 'Jawaban terlambat':
        return <Clock className="w-4 h-4 text-[#EA580C]" />;
      default:
        return <Bell className="w-4 h-4 text-[#64748B]" />;
    }
  };

  return (
    <AppShell initialRole={role} currentPath="/notifications">
      <div className="space-y-4 max-w-[920px]">
        {/* Page Header (H.head W22) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W22</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Notifikasi
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              <b className="num font-mono">{unreadCount}</b> belum dibaca
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Role switch toggle for previewing perspective */}
            <div className="inline-flex items-center rounded-[6px] border border-[#CBD5E1] p-0.5 bg-[#F8FAFC] text-[12px]">
              <button
                type="button"
                onClick={() => setRole('teacher')}
                className={`px-2.5 py-1 rounded-[4px] font-medium transition-colors flex items-center gap-1.5 ${
                  role === 'teacher'
                    ? 'bg-white text-[#0D1526] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0D1526]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Peran Guru</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`px-2.5 py-1 rounded-[4px] font-medium transition-colors flex items-center gap-1.5 ${
                  role === 'admin'
                    ? 'bg-white text-[#0D1526] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0D1526]'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Peran Admin</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
              className="px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[6px] hover:bg-[#F8FAFC] transition-colors flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Tandai semua dibaca</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="filters flex items-center justify-between py-1">
          <label className="inl text-[13px] text-[#334155] select-none cursor-pointer">
            <input
              type="checkbox"
              checked={filterUnreadOnly}
              onChange={(e) => setFilterUnreadOnly(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#0D1526] focus:ring-0 mr-2"
            />
            <span>Tampilkan hanya yang belum dibaca</span>
          </label>
        </div>

        {/* Notifications List */}
        {displayList.length > 0 ? (
          <div className="divide-y divide-[#E3E8F0] border border-[#CBD5E1] rounded-[8px] overflow-hidden bg-white shadow-sm">
            {displayList.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  !n.read ? 'bg-[#F0FDF4]/40 hover:bg-[#F0FDF4]/60' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
                    {getKindIcon(n.kind)}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <b className="text-[13.5px] font-semibold text-[#0D1526]">{n.t}</b>
                      {!n.read && (
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] px-1.5 py-0.5 rounded">
                          <AlertCircle className="w-3 h-3 text-[#1D4ED8]" />
                          <span>Baru</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[12.5px] text-[#475569] mt-0.5">
                      {n.d}
                    </div>
                    <div className="text-[11.5px] text-[#64748B] mt-0.5 font-mono">
                      {n.kind} · {n.time}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center pl-11 sm:pl-0">
                  {!n.read && (
                    <button
                      type="button"
                      className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                      onClick={() => handleMarkRead(n.id)}
                    >
                      Tandai dibaca
                    </button>
                  )}
                  <button
                    type="button"
                    className="px-2.5 py-1 text-[12px] font-semibold text-[#0D1526] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors shadow-xs"
                    onClick={() => handleMarkRead(n.id, n.to)}
                  >
                    Buka detail
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="center py-12 text-center bg-white border border-[#E3E8F0] rounded-[8px] p-6">
            <h3 className="text-[15px] font-semibold text-[#0D1526]">
              {filterUnreadOnly
                ? 'Tidak ada notifikasi yang belum dibaca.'
                : 'Belum ada notifikasi.'}
            </h3>
            {!filterUnreadOnly && (
              <p className="text-[13px] text-[#64748B] mt-1">
                Pemberitahuan muncul saat ada kejadian yang relevan dengan peranmu.
              </p>
            )}
          </div>
        )}

        {/* Architecture Note R-08 */}
        <p className="meta text-[12px] text-[#64748B] leading-relaxed pt-2">
          Ini notifikasi contoh (simulasi). Rekomendasi arsitektur (R-08): polling server sekitar tiap 20 detik; prototipe ini belum melakukan polling karena belum ada server.
        </p>
      </div>
    </AppShell>
  );
}