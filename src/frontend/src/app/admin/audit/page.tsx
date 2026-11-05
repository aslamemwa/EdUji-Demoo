'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ShieldAlert, FileText, Search, Info } from 'lucide-react';

export default function AdminAuditPage() {
  const [activeTab, setActiveTab] = useState<'audit' | 'security'>('audit');
  const [searchQuery, setSearchQuery] = useState('');

  const auditLogs = [
    {
      id: 'a1',
      serverTime: '2026-11-05 16:02:14 WITA',
      actor: 'Admin Sekolah (Aslam)',
      action: 'Penyesuaian jam penguncian operasional',
      entity: 'OperationalSession',
      detail: 'Jam penguncian diubah dari 15.30 ke 16.00 WITA',
    },
    {
      id: 'a2',
      serverTime: '2026-11-05 14:45:00 WITA',
      actor: 'Ustadz Ahmad Fauzi, S.Pd.',
      action: 'Pemeriksaan skor esai',
      entity: 'Answer',
      detail: 'Pemeriksaan manual soal nomor #9 lembar jawaban siswa',
    },
    {
      id: 'a3',
      serverTime: '2026-11-05 11:20:10 WITA',
      actor: 'Admin Sekolah (Aslam)',
      action: 'Penerbitan akun guru baru',
      entity: 'User (Teacher)',
      detail: 'Akun guru Ustadzah Halimah berhasil dibuat dengan sandi sementara',
    },
    {
      id: 'a4',
      serverTime: '2026-11-05 09:12:35 WITA',
      actor: 'Ustadzah Siti Nurhaliza, S.Si.',
      action: 'Aktivasi jadwal ujian',
      entity: 'ExamClassAccess',
      detail: 'Ujian Ulangan IPAS dibuka untuk Kelas 5A',
    },
  ];

  const securityEvents = [
    {
      id: 's1',
      receivedTime: '2026-11-05 09:42:15 WITA',
      student: 'Siswa Contoh A',
      classGroup: '4A',
      examTitle: 'Latihan Matematika Bab Pecahan',
      event: 'Perpindahan Aplikasi (Split Screen / Home)',
      tone: 'caution' as const,
      note: 'Indikasi perpindahan jendela fokus layar, bukan bukti pasti kecurangan.',
    },
    {
      id: 's2',
      receivedTime: '2026-11-05 08:55:04 WITA',
      student: 'Siswa Contoh D',
      classGroup: '5A',
      examTitle: 'Ulangan IPAS Siklus Air',
      event: 'Jawaban Terlambat (Late Receipt)',
      tone: 'neutral' as const,
      note: 'Jawaban diterima server setelah batas waktu lokal berakhir, dicatat dengan timestamp server.',
    },
  ];

  const filteredAudit = auditLogs.filter(
    (l) =>
      l.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.entity.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSecurity = securityEvents.filter(
    (s) =>
      s.student.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.classGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.examTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell initialRole="admin" currentPath="/admin/settings">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/admin/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Log Audit &amp; Keamanan (W07)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Audit Log &amp; Peristiwa Keamanan Sistem
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Jejak audit operasional append-only dan indikasi peristiwa keamanan ujian.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#F1F5F9] border border-[#E2E8F0] text-[12px] font-mono text-[#475569]">
            <span>Mode: Append-Only (Tidak Dapat Diubah)</span>
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="flex border-b border-[#CBD5E1] gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`pb-2.5 text-[13.5px] font-medium transition-colors border-b-2 -mb-[2px] cursor-pointer ${
              activeTab === 'audit'
                ? 'border-[#0D1526] text-[#0D1526] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0D1526]'
            }`}
          >
            Audit Log Sistem (Khusus Admin)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`pb-2.5 text-[13.5px] font-medium transition-colors border-b-2 -mb-[2px] cursor-pointer ${
              activeTab === 'security'
                ? 'border-[#0D1526] text-[#0D1526] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0D1526]'
            }`}
          >
            Peristiwa Keamanan Ujian (SecurityEvent)
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-[8px] border border-[#E3E8F0]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari log atau peristiwa…"
              className="w-full pl-9 pr-3.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
            />
          </div>

          <div className="text-[12px] text-[#64748B] font-medium">
            {activeTab === 'audit' ? `${filteredAudit.length} catatan log` : `${filteredSecurity.length} indikasi peristiwa`}
          </div>
        </div>

        {/* Konten Tab 1: Audit Log Sistem */}
        {activeTab === 'audit' && (
          <div className="space-y-3">
            <DataTable
              headers={['WAKTU SERVER', 'AKTOR', 'TINDAKAN', 'ENTITAS', 'ALASAN / DETAIL']}
              isEmpty={filteredAudit.length === 0}
            >
              {filteredAudit.map((log) => (
                <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-3.5 py-3 font-mono text-[12.5px] text-[#475569] whitespace-nowrap">
                    {log.serverTime}
                  </td>
                  <td className="px-3.5 py-3 font-semibold text-[#0D1526]">{log.actor}</td>
                  <td className="px-3.5 py-3 text-[#334155]">{log.action}</td>
                  <td className="px-3.5 py-3 font-mono text-[12px] text-[#64748B]">{log.entity}</td>
                  <td className="px-3.5 py-3 text-[#475569]">{log.detail}</td>
                </tr>
              ))}
            </DataTable>

            <p className="text-[12px] text-[#64748B]">
              Catatan log audit bersifat append-only. Seluruh tindakan perubahan konfigurasi, reset kata sandi, dan perubahan nilai dicatat secara permanen untuk integritas sekolah.
            </p>
          </div>
        )}

        {/* Konten Tab 2: Peristiwa Keamanan Ujian */}
        {activeTab === 'security' && (
          <div className="space-y-3">
            <DataTable
              headers={['WAKTU TERIMA', 'SISWA', 'KELAS', 'UJIAN', 'PERISTIWA', 'KETERANGAN']}
              isEmpty={filteredSecurity.length === 0}
            >
              {filteredSecurity.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-3.5 py-3 font-mono text-[12.5px] text-[#475569] whitespace-nowrap">
                    {ev.receivedTime}
                  </td>
                  <td className="px-3.5 py-3 font-semibold text-[#0D1526]">{ev.student}</td>
                  <td className="px-3.5 py-3 font-mono text-[13px] text-[#334155]">Kelas {ev.classGroup}</td>
                  <td className="px-3.5 py-3 text-[#475569]">{ev.examTitle}</td>
                  <td className="px-3.5 py-3">
                    <StatusBadge tone={ev.tone} label={ev.event} />
                  </td>
                  <td className="px-3.5 py-3 text-[12.5px] text-[#64748B]">{ev.note}</td>
                </tr>
              ))}
            </DataTable>

            <div className="p-3.5 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] text-[12.5px] text-[#B45309] flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <b>Prinsip Keamanan D-15:</b> Indikasi perpindahan jendela (mis. pembukaan aplikasi kalkulator atau notifikasi sistem di HP siswa) dicatat sebagai <i>SecurityEvent</i> dengan nada kehati-hatian (*caution*), bukan bukti pasti kecurangan yang langsung membatalkan ujian siswa.
              </span>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
