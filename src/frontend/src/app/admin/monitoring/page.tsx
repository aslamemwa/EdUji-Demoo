'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { MOCK_EXAMS, MOCK_PARTICIPANTS_4A } from '@/lib/mock-exams';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Activity,
  Shield,
  Users,
  Wifi,
  WifiOff,
  CheckCircle2,
  Lock,
  Unlock,
  AlertTriangle,
  ArrowRight,
  Info,
} from 'lucide-react';

export default function AdminMonitoringPage() {
  const [selectedClass, setSelectedClass] = useState('4A');
  const [exams, setExams] = useState(MOCK_EXAMS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleAccess = (examId: string, cls: string) => {
    setExams(
      exams.map((e) => {
        if (e.id !== examId) return e;
        const currentStatus = e.accessMap[cls]?.status || 'NOT_OPEN';
        const nextStatus: 'OPEN' | 'ACCESS_CLOSED' = currentStatus === 'OPEN' ? 'ACCESS_CLOSED' : 'OPEN';
        showToast(
          `Akses LAN Kelas ${cls} untuk "${e.title}" diubah menjadi ${
            nextStatus === 'OPEN' ? 'DIBUKA' : 'DITUTUP'
          }.`
        );
        return {
          ...e,
          accessMap: {
            ...e.accessMap,
            [cls]: {
              ...e.accessMap[cls],
              status: nextStatus,
            },
          },
        };
      })
    );
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/monitoring">
      <div className="space-y-6">
        {/* Toast */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#0D1526] bg-[#E2E8F0] px-2 py-0.5 rounded uppercase">
                Portal Admin
              </span>
              <span className="text-[12px] text-[#64748B]">Kontrol Akses & Pemantauan LAN</span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Kontrol Akses Jaringan Ujian & Pemantauan
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Admin Sekolah membuka dan menutup akses jaringan LAN per rombel kelas pada hari pelaksanaan (D-40)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/teacher/monitoring"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Buka Monitor Guru</span>
            </Link>
          </div>
        </div>

        {/* Notice D-40 */}
        <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[6px] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#1D4ED8] flex-shrink-0 mt-0.5" />
          <div className="text-[12.5px] text-[#1E3A8A] leading-relaxed">
            <b>Kepatuhan Arsitektur D-40 (Pemisahan Tanggung Jawab Guru vs Admin):</b> Guru hanya menyusun paket
            ujian dan menandai <b>SIAP DIGUNAKAN</b>. Hak membuka akses IP/LAN ruang ujian bagi siswa SDIT
            Al-Farih sepenuhnya berada di bawah kendali Admin Sekolah pada tabel di bawah ini.
          </div>
        </div>

        {/* Table Exam Access Matrix */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="p-3.5 bg-[#F8FAFC] border-b border-[#CBD5E1] flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#0D1526]">
              Status Gerbang Akses LAN per Paket Ujian
            </h2>
            <div className="text-[12px] text-[#64748B]">
              Total <b>{exams.length}</b> paket ujian terdaftar
            </div>
          </div>

          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                <th className="py-3 px-4 font-semibold">Paket Ujian</th>
                <th className="py-3 px-4 font-semibold">Guru Pengampu</th>
                <th className="py-3 px-4 font-semibold text-center w-36">Kelas Sasaran</th>
                <th className="py-3 px-4 font-semibold text-center w-48">Status Gerbang LAN</th>
                <th className="py-3 px-4 font-semibold text-right w-52">Kontrol Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {exams.map((e) => {
                const targetCls = e.classes[0] || '4A';
                const acc = e.accessMap[targetCls];
                const isOpen = acc?.status === 'OPEN';

                return (
                  <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0D1526]">{e.title}</div>
                      <div className="text-[11px] text-[#64748B]">
                        {e.subject} · Durasi {e.durationMinutes} menit (Toleransi {e.lateToleranceMinutes} menit)
                      </div>
                    </td>

                    <td className="py-3 px-4 text-[#475569]">{e.teacherName}</td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        {e.classes.map((c) => (
                          <span
                            key={c}
                            className="text-[10px] font-mono font-semibold px-1.5 py-0.2 bg-[#F1F5F9] text-[#334155] rounded border border-[#E2E8F0]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {isOpen ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                          <Unlock className="w-3.5 h-3.5" />
                          <span>AKSES TERBUKA</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] bg-[#F1F5F9] border border-[#E2E8F0] px-2 py-0.5 rounded">
                          <Lock className="w-3.5 h-3.5" />
                          <span>GERBANG TERTUTUP</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAccess(e.id, targetCls)}
                          className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold rounded transition-colors ${
                            isOpen
                              ? 'bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA] hover:bg-[#FECACA]'
                              : 'bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0] hover:bg-[#BBF7D0]'
                          }`}
                        >
                          {isOpen ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          <span>{isOpen ? 'Tutup Akses' : 'Buka Akses'}</span>
                        </button>

                        <Link
                          href={`/teacher/monitoring?exam=${e.id}&class=${targetCls}`}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                        >
                          Monitor
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
