'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { StudentMonitorGrid } from '@/components/monitoring/student-monitor-grid';
import { StudentMonitorTable } from '@/components/monitoring/student-monitor-table';
import { MOCK_EXAMS, MOCK_PARTICIPANTS_4A } from '@/lib/mock-exams';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Activity,
  Users,
  CheckCircle,
  WifiOff,
  ShieldAlert,
  ArrowRight,
  LayoutGrid,
  List,
  Info,
} from 'lucide-react';

const MASTER_CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

export default function TeacherMonitoringPage() {
  const masterClasses = MASTER_CLASSES;

  const [selectedClass, setSelectedClass] = useState('4A');
  const [selectedExamId, setSelectedExamId] = useState('e1');
  const [activeTab, setActiveTab] = useState<'grid' | 'working' | 'submitted'>('grid');

  // URL search params sync on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      const c = p.get('class');
      const e = p.get('exam');
      if (c && MASTER_CLASSES.includes(c)) setSelectedClass(c);
      if (e) setSelectedExamId(e);
    }
  }, []);

  const currentExam = MOCK_EXAMS.find((e) => e.id === selectedExamId) || MOCK_EXAMS[0];
  const participants = MOCK_PARTICIPANTS_4A;

  const inProgressCount = participants.filter((p) => p.status === 'IN_PROGRESS').length;
  const submittedCount = participants.filter((p) => p.status === 'SUBMITTED').length;
  const disconnectedCount = participants.filter((p) => p.status === 'DISCONNECTED').length;
  const securityCount = participants.filter((p) => p.securityEvent).length;

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/monitoring">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/teacher/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Live Monitoring (W13)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Pemantauan Ujian Langsung (Live Monitor)
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Pantau laju pengerjaan peserta ujian secara riil tanpa klaim timer detik (kepatuhan D-07).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/teacher/grading"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <span>Hasil &amp; Nilai</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
            </Link>
          </div>
        </div>

        {/* Konteks Pilihan: Kelas & Ujian */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-[10px] border border-[#E3E8F0] shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="monClsSelect" className="text-[12.5px] font-semibold text-[#0D1526]">
                Pilih Kelas:
              </label>
              <select
                id="monClsSelect"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
              >
                {masterClasses.map((c) => (
                  <option key={c} value={c}>
                    Kelas {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="monExamSelect" className="text-[12.5px] font-semibold text-[#0D1526]">
                Paket Ujian:
              </label>
              <select
                id="monExamSelect"
                value={selectedExamId}
                onChange={(e) => setSelectedExamId(e.target.value)}
                className="px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium max-w-xs"
              >
                {MOCK_EXAMS.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} ({e.subject})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#64748B]">Status Akses Kelas:</span>
            <StatusBadge tone="positive" label="Ujian Dibuka Admin" />
          </div>
        </div>

        {/* 4 Kartu Metrik Live Monitoring */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-3.5 bg-white border border-[#E3E8F0] rounded-[8px] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-[#64748B]">Sedang Mengerjakan</div>
              <div className="text-[18px] font-bold text-[#0D1526] font-mono">{inProgressCount} Siswa</div>
            </div>
          </div>

          <div className="p-3.5 bg-white border border-[#E3E8F0] rounded-[8px] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-[#64748B]">Selesai Mengirim</div>
              <div className="text-[18px] font-bold text-[#0D1526] font-mono">{submittedCount} Siswa</div>
            </div>
          </div>

          <div className="p-3.5 bg-white border border-[#E3E8F0] rounded-[8px] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#F8FAFC] border border-[#CBD5E1] text-[#64748B] flex items-center justify-center shrink-0">
              <WifiOff className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-[#64748B]">Koneksi Terputus</div>
              <div className="text-[18px] font-bold text-[#64748B] font-mono">{disconnectedCount} Siswa</div>
            </div>
          </div>

          <div className="p-3.5 bg-white border border-[#E3E8F0] rounded-[8px] flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[11.5px] font-medium text-[#64748B]">Indikasi Keamanan</div>
              <div className="text-[18px] font-bold text-[#B45309] font-mono">{securityCount} Kejadian</div>
            </div>
          </div>
        </div>

        {/* Tab View Switcher (Grid Kartu vs Tabel Rinci) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E3E8F0] gap-3 pt-1">
          <div className="flex gap-6 text-[13.5px] font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('grid')}
              className={`pb-2.5 relative flex items-center gap-1.5 transition-colors ${
                activeTab === 'grid'
                  ? 'text-[#0D1526] font-semibold'
                  : 'text-[#64748B] hover:text-[#0D1526]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Grid Peserta Rombel</span>
              {activeTab === 'grid' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('working')}
              className={`pb-2.5 relative flex items-center gap-1.5 transition-colors ${
                activeTab === 'working'
                  ? 'text-[#0D1526] font-semibold'
                  : 'text-[#64748B] hover:text-[#0D1526]'
              }`}
            >
              <Activity className="w-4 h-4 text-[#15803D]" />
              <span>Sedang Mengerjakan ({inProgressCount})</span>
              {activeTab === 'working' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('submitted')}
              className={`pb-2.5 relative flex items-center gap-1.5 transition-colors ${
                activeTab === 'submitted'
                  ? 'text-[#0D1526] font-semibold'
                  : 'text-[#64748B] hover:text-[#0D1526]'
              }`}
            >
              <CheckCircle className="w-4 h-4 text-[#1D4ED8]" />
              <span>Selesai Mengirim ({submittedCount})</span>
              {activeTab === 'submitted' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D1526] rounded-t-sm" />
              )}
            </button>
          </div>

          <div className="text-[12px] text-[#64748B] pb-2 font-mono">
            {currentExam.title} · {currentExam.durationMinutes} Menit
          </div>
        </div>

        {/* Konten Tab Aktif */}
        {activeTab === 'grid' && (
          <StudentMonitorGrid participants={participants} />
        )}

        {activeTab !== 'grid' && (
          <StudentMonitorTable participants={participants} tab={activeTab} />
        )}

        {/* Penegasan Kepatuhan Mutlak D-07 & OQ-17 */}
        <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12.5px] text-[#475569] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#0D1526]">
              Aturan Pemantauan Tanpa Sinkronisasi Timer Detik (Baseline D-07):
            </span>
            <p className="mt-0.5 text-[#64748B]">
              Sistem CBT offline-first SDIT Al-Farih tidak memaksakan *countdown timer* detik serempak pada layar pemantauan guru. Durasi ujian dihitung secara lokal di Room DB masing-masing perangkat Android siswa. Server lokal LAN mencatat status pengerjaan, penerimaan jawaban, dan mencatat peristiwa perpindahan aplikasi sebagai indikasi teknis, bukan bukti pasti kecurangan (OQ-17).
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
