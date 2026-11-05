'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import { Users, GraduationCap, FileCheck, Clock, AlertCircle, ArrowRight, ShieldCheck, KeyRound, ShieldAlert } from 'lucide-react';

export default function AdminDashboardPage() {
  const [sessionStatus] = useState<'OPEN' | 'LOCKED'>('OPEN');

  const classesData = [
    {
      id: 'c-4a',
      cls: 'Kelas 4A',
      examTitle: 'Latihan Matematika Bab Pecahan',
      status: 'OPEN',
      submitted: 28,
      total: 30,
      pct: 93,
    },
    {
      id: 'c-5a',
      cls: 'Kelas 5A',
      examTitle: 'Ulangan IPAS Siklus Air & Cuaca',
      status: 'OPEN',
      submitted: 15,
      total: 32,
      pct: 47,
    },
    {
      id: 'c-6b',
      cls: 'Kelas 6B',
      examTitle: 'Evaluasi Bahasa Arab Mufradat',
      status: 'NOT_OPEN',
      submitted: 0,
      total: 28,
      pct: 0,
    },
  ];

  return (
    <AppShell initialRole="admin" currentPath="/admin/dashboard">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/admin/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Dashboard Admin (W02)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Dashboard Administrasi Sekolah
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Ringkasan operasional SDIT Al-Farih · Tahun Ajaran 2026/2027
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Kontrol Sesi</span>
            </Link>
            <Link
              href="/admin/audit"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
              <span>Log Audit</span>
            </Link>
          </div>
        </div>

        {/* Operational Session Banner (.ses-card) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3.5 bg-white border border-[#E3E8F0] rounded-[8px] gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] text-[12px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
              <span>Sesi Operasional Terbuka (16.00 WITA)</span>
            </span>
            <span className="text-[12.5px] text-[#64748B]">
              Berlaku untuk seluruh kelas · tidak memutus siswa yang sedang mengerjakan (D-07, D-43)
            </span>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-[6px] border border-[#CBD5E1] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] self-start sm:self-auto shrink-0 transition-colors"
          >
            Pengaturan sesi
          </Link>
        </div>

        {/* Perlu Tindakan Operasional (.todo) */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#B45309]" />
              <h2 className="text-[13.5px] font-bold text-[#0D1526]">Perlu Tindakan Operasional</h2>
            </div>
            <span className="text-[12px] text-[#64748B]">2 butir operasional menunggu tindak lanjut</span>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <div className="flex items-center gap-2.5 text-[#334155]">
                <span className="w-7 h-7 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <KeyRound className="w-3.5 h-3.5" />
                </span>
                <span>1 ujian sudah disiapkan Guru dan menunggu dibuka aksesnya (Kelas 6B)</span>
              </div>
              <Link
                href="/admin/classes"
                className="px-2.5 py-1 text-[12px] font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-[4px] shrink-0 transition-colors"
              >
                Atur akses
              </Link>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3 text-[13px]">
              <div className="flex items-center gap-2.5 text-[#334155]">
                <span className="w-7 h-7 rounded-[6px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </span>
                <span>1 indikasi keamanan ujian tercatat (indikasi perpindahan aplikasi, bukan bukti pasti kecurangan)</span>
              </div>
              <Link
                href="/admin/audit"
                className="px-2.5 py-1 text-[12px] font-medium text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] rounded-[4px] shrink-0 transition-colors"
              >
                Lihat catatan
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Kartu Metrik Utama */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Total Siswa Terdaftar</div>
              <div className="text-[20px] font-bold text-[#0D1526] font-mono">248 <span className="text-[13px] font-normal text-[#475569]">Siswa</span></div>
              <div className="text-[11.5px] text-[#15803D] font-medium">8 Rombel Aktif (3A–6B)</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Staf Guru</div>
              <div className="text-[20px] font-bold text-[#0D1526] font-mono">18 <span className="text-[13px] font-normal text-[#475569]">Akun</span></div>
              <div className="text-[11.5px] text-[#64748B]">Semua akun aktif</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Ujian Berjalan Hari Ini</div>
              <div className="text-[20px] font-bold text-[#0D1526] font-mono">2 <span className="text-[13px] font-normal text-[#475569]">Ujian</span></div>
              <div className="text-[11.5px] text-[#B45309] font-medium">62 siswa sedang mengerjakan</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Sesi Operasional (D-07)</div>
              <div className="text-[14px] font-bold text-[#15803D] flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                <span>{sessionStatus === 'OPEN' ? 'Terbuka' : 'Terkunci'}</span>
              </div>
              <div className="text-[11.5px] text-[#64748B] font-mono">Kunci otomatis: 16.00 WITA</div>
            </div>
          </div>
        </div>

        {/* Kartu Status Ujian Berjalan per Rombel */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#0D1526]">
                Pemantauan Ujian per Kelas (Live Progress)
              </h2>
              <p className="text-[12.5px] text-[#64748B]">
                Pantau laju pengumpulan lembar jawaban siswa tanpa timer sinkron detik (kepatuhan D-07).
              </p>
            </div>
            <Link
              href="/admin/monitoring"
              className="text-[13px] font-medium text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat Detail Pemantauan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classesData.map((item) => (
              <div
                key={item.id}
                className="p-4 border border-[#E3E8F0] rounded-[8px] bg-[#F8FAFC] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 bg-white border border-[#CBD5E1] rounded text-[11.5px] font-semibold text-[#334155]">
                      {item.cls}
                    </span>
                    <StatusBadge
                      tone={item.status === 'OPEN' ? 'positive' : 'neutral'}
                      label={item.status === 'OPEN' ? 'Ujian Dibuka' : 'Siap Dibuka'}
                    />
                  </div>

                  <h3 className="font-semibold text-[13.5px] text-[#0D1526] line-clamp-1 mb-1">
                    {item.examTitle}
                  </h3>
                  <div className="text-[12px] text-[#64748B] mb-3">
                    {item.status === 'OPEN' ? 'Dibuka hari ini · Server LAN aktif' : 'Telah disiapkan oleh Guru'}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11.5px] font-medium text-[#475569] mb-1">
                    <span>{item.submitted} dari {item.total} siswa mengumpulkan</span>
                    <span className="font-mono font-bold">{item.pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#15803D] rounded-full transition-all duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Informasi Aturan Penguncian Global (D-07 & D-43) */}
        <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#475569] flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#0D1526]">Pemberitahuan Sistem (Baseline D-07 & D-43):</span>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              Jam penguncian operasional pukul 16.00 WITA secara otomatis membatasi siswa baru untuk memulai ujian. Siswa yang saat itu sedang mengerjakan (<code>IN_PROGRESS</code>) tidak akan terputus paksa dan seluruh lembar jawaban lokal Room DB di HP siswa tetap aman disinkronisasi.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
