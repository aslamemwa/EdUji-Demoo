'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge, StatusTone } from '@/components/ui/status-badge';
import { Search, ArrowLeft } from 'lucide-react';

interface AuditLogItem {
  id: string;
  serverTime: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
}

interface SecurityEventItem {
  id: string;
  receivedTime: string;
  student: string;
  classGroup: string;
  examTitle: string;
  event: string;
  tone: StatusTone;
  note: string;
}

const AUDIT_LOGS_SAMPLE: AuditLogItem[] = [
  {
    id: 'a1',
    serverTime: '2026-11-06 08:31:00 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Konfigurasi jam penguncian operasional',
    entity: 'OperationalSession',
    detail: 'Penyesuaian jam penguncian 16.00 WITA (D-07)',
  },
  {
    id: 'a2',
    serverTime: '2026-11-06 09:12:35 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Buka akses ujian kelas',
    entity: 'ExamClassAccess',
    detail: 'Ujian Ulangan Harian dibuka untuk Kelas 4A',
  },
  {
    id: 'a3',
    serverTime: '2026-11-06 09:45:10 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Pemindahan rombel siswa (T-04)',
    entity: 'Student',
    detail: 'Pemindahan siswa Ahmad Fauzi dari Kelas 3A ke 3B',
  },
  {
    id: 'a4',
    serverTime: '2026-11-06 11:20:10 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Penerbitan akun guru baru',
    entity: 'User (Teacher)',
    detail: 'Akun guru Ustadzah Halimah dibuat dengan sandi sementara (R-07)',
  },
  {
    id: 'a5',
    serverTime: '2026-11-06 14:45:00 WITA',
    actor: 'Ustadzah Maryam, S.Pd.',
    action: 'Pemeriksaan & simpan skor esai',
    entity: 'Answer',
    detail: 'Pemeriksaan manual soal nomor #9 lembar jawaban siswa',
  },
];

const SECURITY_EVENTS_SAMPLE: SecurityEventItem[] = [
  {
    id: 's1',
    receivedTime: '2026-11-06 09:20:14 WITA',
    student: 'Siswa Contoh A',
    classGroup: '4A',
    examTitle: 'Latihan Matematika Bab Pecahan',
    event: 'Perpindahan Aplikasi',
    tone: 'caution',
    note: 'Indikasi perpindahan fokus layar, bukan bukti pasti kecurangan',
  },
  {
    id: 's2',
    receivedTime: '2026-11-06 09:35:50 WITA',
    student: 'Siswa Contoh D',
    classGroup: '5B',
    examTitle: 'Penilaian Harian IPAS Siklus Air',
    event: 'Perpindahan Aplikasi',
    tone: 'caution',
    note: 'Indikasi keluar dari aplikasi selama 4 detik (mis. notifikasi sistem HP)',
  },
  {
    id: 's3',
    receivedTime: '2026-11-06 10:02:11 WITA',
    student: 'Siswa Contoh C',
    classGroup: '6A',
    examTitle: 'Try Out Ujian Madrasah',
    event: 'Jawaban Terlambat',
    tone: 'neutral',
    note: 'Jawaban diterima server setelah batas waktu lokal berakhir, dicatat dengan timestamp server',
  },
];

export default function AdminAuditPage() {
  const [activeTab, setActiveTab] = useState<'audit' | 'security'>('audit');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAudit = AUDIT_LOGS_SAMPLE.filter(
    (l) =>
      l.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.entity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.detail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSecurity = SECURITY_EVENTS_SAMPLE.filter(
    (s) =>
      s.student.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.classGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.examTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.note.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell initialRole="admin" currentPath="/admin/audit">
      <div className="space-y-6">
        {/* Page Header (H.head W21) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W21</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Audit Log &amp; Peristiwa Keamanan
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Jejak audit operasional dan indikasi keamanan pengerjaan ujian
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#F1F5F9] border border-[#E2E8F0] text-[12px] font-mono text-[#475569]">
              <span>Mode: Append-Only (Hanya Tambah)</span>
            </div>
            <Link href="/admin/settings" className="btn ghost">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Pengaturan</span>
            </Link>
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
              headers={['Waktu Server', 'Aktor', 'Tindakan', 'Entitas', 'Alasan / Detail']}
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

            <p className="meta" style={{ marginTop: '8px' }}>
              AuditLog bersifat append-only (hanya tambah, tidak dapat dihapus atau diubah melalui antarmuka).
            </p>
          </div>
        )}

        {/* Konten Tab 2: Peristiwa Keamanan Ujian */}
        {activeTab === 'security' && (
          <div className="space-y-3">
            <DataTable
              headers={['Waktu Terima', 'Siswa', 'Kelas', 'Ujian', 'Peristiwa', 'Keterangan']}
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

            <div className="open">
              <b className="t">TERBUKA · OQ-17</b>
              Mekanisme teknis deteksi perpindahan aplikasi pada Android belum ditetapkan. Indikasi ini dicatat untuk telaah pengawas/guru dan bukan bukti pasti kecurangan yang langsung membatalkan ujian.
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
