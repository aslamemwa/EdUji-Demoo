'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiClient } from '@/lib/api-client';
import { LogOut, Bell, ShieldCheck, Clock } from 'lucide-react';
import { OperationalSession } from '@/types';

export function Header() {
  const { user, logout } = useAuth();
  const [session, setSession] = useState<OperationalSession | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        const res: any = await apiClient.get('/operational-session');
        if (res?.success) {
          setSession(res.data);
        }
      } catch {
        // Fallback
      }
    }
    loadSession();
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm z-10">
      {/* Left: School & System Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span>SDIT Al-Farih</span>
          <span>/</span>
          <span className="text-slate-800 font-semibold">Portal Administrator</span>
        </div>
      </div>

      {/* Right: Operational Status, Notification Placeholder, & User Profile */}
      <div className="flex items-center gap-5">
        {/* Operational Session Status Indicator */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-slate-600 font-medium">Batas Sesi:</span>
          <span className="font-semibold text-slate-800">{session?.lock_time ? session.lock_time.substring(0, 5) + ' WITA' : '16:00 WITA'}</span>
          {session?.is_manually_closed ? (
            <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
              DARURAT DITUTUP
            </span>
          ) : session?.is_open ? (
            <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              TERBUKA
            </span>
          ) : (
            <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
              TERKUNCI
            </span>
          )}
        </div>

        {/* Static Notification Placeholder (F-10 / D-66: Realtime Notification deferred to Phase C) */}
        <div className="relative text-slate-400 hover:text-slate-600 cursor-pointer p-1.5 rounded-lg hover:bg-slate-100 transition-colors" title="Pusat Notifikasi (Fase C)">
          <Bell className="w-4 h-4" />
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* User Profile & Logout */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 font-bold text-xs">
            {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-slate-800 leading-tight">
              {user?.full_name || 'Administrator'}
            </div>
            <div className="text-[10px] text-emerald-700 font-medium leading-tight flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600 inline" />
              Administrator Sistem
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="ml-2 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Keluar (Logout)"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
