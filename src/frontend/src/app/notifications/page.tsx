'use client';

import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { Bell, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';

export default function NotificationsPage() {
  const notifs = [
    {
      id: 'n1',
      title: 'Ujian Baru Siap Digunakan',
      desc: 'Paket Ujian Penilaian Harian PAI Bab 1 telah disiapkan oleh Guru.',
      time: '10 menit lalu',
      read: false,
      tone: 'info' as const,
    },
    {
      id: 'n2',
      title: 'Jawaban Esai Membutuhkan Koreksi',
      desc: '12 lembar jawaban esai Kelas 5A membutuhkan pemeriksaan nilai.',
      time: '35 menit lalu',
      read: false,
      tone: 'caution' as const,
    },
    {
      id: 'n3',
      title: 'Akses Kelas Dibuka Admin',
      desc: 'Admin membuka gerbang akses ujian untuk Kelas 4A.',
      time: '1 jam lalu',
      read: true,
      tone: 'positive' as const,
    },
    {
      id: 'n4',
      title: 'Pemberitahuan Sistem Sesi',
      desc: 'Sesi operasional sekolah akan terkunci otomatis pukul 16.00 WITA.',
      time: '3 jam lalu',
      read: true,
      tone: 'neutral' as const,
    },
  ];

  return (
    <AppShell initialRole="teacher" currentPath="/notifications">
      <div className="flex flex-col gap-5 max-w-[860px]">
        {/* Header Halaman */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-[20px] font-semibold text-[#0F172A] tracking-[-0.01em]">
              Pusat Notifikasi
            </h1>
            <span className="font-mono text-[11px] font-medium text-[#64748B] bg-[#F1F5F9] border border-[#E2E8F0] rounded px-1.5 py-0.5">
              W22
            </span>
          </div>
          <p className="text-[13.5px] text-[#475569]">
            Pemberitahuan penting operasional ujian sekolah, lembar jawaban, dan penguncian sesi.
          </p>
        </div>

        {/* Daftar Notifikasi */}
        <div className="bg-white border border-[#E3E8F0] rounded-[8px] divide-y divide-[#E3E8F0] overflow-hidden">
          {notifs.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start gap-3.5 transition-colors ${
                n.read ? 'bg-white hover:bg-[#F8FAFC]' : 'bg-[#F8FAFC] hover:bg-[#F1F5F9]'
              }`}
            >
              <div className="mt-0.5 flex-none">
                <StatusBadge tone={n.tone} label="" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[14px] font-semibold text-[#0F172A] truncate">
                    {n.title}
                  </h2>
                  <span className="font-mono text-[11.5px] text-[#64748B] whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#94A3B8]" />
                    {n.time}
                  </span>
                </div>
                <p className="text-[13px] text-[#475569] mt-0.5">{n.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
