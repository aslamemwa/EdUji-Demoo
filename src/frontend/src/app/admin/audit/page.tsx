'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_SECURITY_EVENTS,
  AuditLogItem,
  SecurityEventItem,
} from '@/lib/mock-system';
import { Search, ArrowLeft, ShieldAlert, Info, AlertTriangle, Clock } from 'lucide-react';

function AuditContent() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role');
  const isAdmin = role !== 'teacher'; // Default admin kecuali secara eksplisit role=teacher

  const [activeTab, setActiveTab] = useState<'audit' | 'security'>('audit');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAudit = INITIAL_AUDIT_LOGS.filter(
    (l) =>
      l.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.entity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.detail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSecurity = INITIAL_SECURITY_EVENTS.filter(
    (s) =>
      s.student.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.classGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.examTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.note.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/admin/audit">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#CBD5E1] gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              {isAdmin ? 'Audit Log & Peristiwa Keamanan' : 'Peristiwa Keamanan Ujian'}
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Jejak audit operasional dan indikasi keamanan pengerjaan ujian
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#F1F5F9] border border-[#E2E8F0] text-[12px] font-mono text-[#475569]">
              <span>Mode: Append-Only (Hanya Tambah)</span>
            </div>
            {isAdmin && (
              <Link
                href="/admin/settings"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Pengaturan</span>
              </Link>
            )}
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="flex border-b border-[#CBD5E1] gap-4 sm:gap-6 overflow-x-auto touch-scroll no-scrollbar whitespace-nowrap">
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`pb-2.5 text-[13.5px] font-medium transition-colors border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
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
            className={`pb-2.5 text-[13.5px] font-medium transition-colors border-b-2 -mb-[2px] cursor-pointer shrink-0 ${
              activeTab === 'security'
                ? 'border-[#0D1526] text-[#0D1526] font-semibold'
                : 'border-transparent text-[#64748B] hover:text-[#0D1526]'
            }`}
          >
            Peristiwa Keamanan Ujian (SecurityEvent)
          </button>
        </div>

        {/* Konten Tab 1: Audit Log Sistem */}
        {activeTab === 'audit' && (
          !isAdmin ? (
            <div className="p-6 bg-white border border-[#CBD5E1] rounded-[8px] text-center space-y-2">
              <ShieldAlert className="w-10 h-10 text-[#D97706] mx-auto" />
              <h2 className="text-[16px] font-bold text-[#0D1526]">Akses Terbatas</h2>
              <p className="text-[13px] text-[#64748B] max-w-md mx-auto">
                Audit Log sistem global hanya dapat diakses oleh Admin. Guru dapat meninjau tab Peristiwa Keamanan ujian.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-[8px] border border-[#CBD5E1]">
                <div className="relative flex-1 w-full sm:max-w-sm">
                  <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari log atau aktor…"
                    className="w-full pl-9 pr-3.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:border-[#0D1526]"
                  />
                </div>
                <div className="text-[12px] text-[#64748B] font-medium">
                  {filteredAudit.length} catatan log
                </div>
              </div>

              {/* Tabel Log */}
              <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
                <div className="overflow-x-auto overflow-y-auto max-h-[60vh] touch-scroll relative">
                  <table className="w-full text-left text-[13px] border-collapse">
                    <thead className="sticky top-0 z-10 bg-[#F8FAFC] shadow-[0_1px_0_0_#CBD5E1]">
                      <tr className="bg-[#F8FAFC] text-[#334155]">
                        <th className="py-2.5 px-4 font-semibold w-48 bg-[#F8FAFC]">Waktu Server</th>
                        <th className="py-2.5 px-4 font-semibold w-56 bg-[#F8FAFC]">Aktor</th>
                        <th className="py-2.5 px-4 font-semibold bg-[#F8FAFC]">Tindakan</th>
                        <th className="py-2.5 px-4 font-semibold w-44 font-mono text-[12px] bg-[#F8FAFC]">Entitas</th>
                        <th className="py-2.5 px-4 font-semibold bg-[#F8FAFC]">Alasan / Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {filteredAudit.map((log) => (
                        <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="px-4 py-2.5 font-mono text-[12px] text-[#475569] whitespace-nowrap">
                            {log.serverTime}
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-[#0D1526]">{log.actor}</td>
                          <td className="px-4 py-2.5 text-[#334155]">{log.action}</td>
                          <td className="px-4 py-2.5 font-mono text-[12px] text-[#64748B]">{log.entity}</td>
                          <td className="px-4 py-2.5 text-[#475569]">{log.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="text-[12px] text-[#64748B] pt-1">
                AuditLog bersifat append-only (hanya tambah, tidak dapat dihapus atau diubah melalui antarmuka).
              </p>
            </div>
          )
        )}

        {/* Konten Tab 2: Peristiwa Keamanan Ujian */}
        {activeTab === 'security' && (
          <div className="space-y-3">
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-[8px] border border-[#CBD5E1]">
              <div className="relative flex-1 w-full sm:max-w-sm">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama siswa atau kelas…"
                  className="w-full pl-9 pr-3.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:border-[#0D1526]"
                />
              </div>
              <div className="text-[12px] text-[#64748B] font-medium">
                {filteredSecurity.length} indikasi peristiwa
              </div>
            </div>

            {/* Tabel Peristiwa */}
            <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
              <div className="overflow-x-auto overflow-y-auto max-h-[60vh] touch-scroll relative">
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead className="sticky top-0 z-10 bg-[#F8FAFC] shadow-[0_1px_0_0_#CBD5E1]">
                    <tr className="bg-[#F8FAFC] text-[#334155]">
                      <th className="py-2.5 px-4 font-semibold w-48 bg-[#F8FAFC]">Waktu Terima</th>
                      <th className="py-2.5 px-4 font-semibold w-48 bg-[#F8FAFC]">Siswa</th>
                      <th className="py-2.5 px-4 font-semibold w-24 text-center bg-[#F8FAFC]">Kelas</th>
                      <th className="py-2.5 px-4 font-semibold bg-[#F8FAFC]">Ujian</th>
                      <th className="py-2.5 px-4 font-semibold w-52 text-center bg-[#F8FAFC]">Peristiwa</th>
                      <th className="py-2.5 px-4 font-semibold bg-[#F8FAFC]">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredSecurity.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-4 py-2.5 font-mono text-[12px] text-[#475569] whitespace-nowrap">
                          {ev.receivedTime}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-[#0D1526]">{ev.student}</td>
                        <td className="px-4 py-2.5 text-center font-mono font-bold text-[12px] text-[#334155]">
                          {ev.classGroup}
                        </td>
                        <td className="px-4 py-2.5 text-[#475569]">{ev.examTitle}</td>
                        <td className="px-4 py-2.5 text-center">
                          {ev.tone === 'caution' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                              <AlertTriangle className="w-3 h-3 text-[#D97706]" />
                              <span>{ev.event}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#475569] bg-[#F1F5F9] border border-[#CBD5E1] px-2 py-0.5 rounded">
                              <Clock className="w-3 h-3 text-[#64748B]" />
                              <span>{ev.event}</span>
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-[12.5px] text-[#64748B]">{ev.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Catatan Pengawasan Keamanan */}
            <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#0D1526]">Catatan Pengawasan Keamanan:</span>{' '}
                Mekanisme teknis deteksi perpindahan aplikasi pada Android dicatat untuk telaah pengawas/guru dan merupakan indikasi pengawasan aktivitas pengerjaan siswa.
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function AdminAuditPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat audit log...</div>}>
      <AuditContent />
    </Suspense>
  );
}
