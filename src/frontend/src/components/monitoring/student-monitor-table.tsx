'use client';

import React from 'react';
import { ExamParticipant } from '@/lib/mock-exams';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ShieldAlert, FileCheck, Clock, CheckCircle } from 'lucide-react';

interface StudentMonitorTableProps {
  participants: ExamParticipant[];
  tab: 'all' | 'working' | 'submitted';
}

export function StudentMonitorTable({ participants, tab }: StudentMonitorTableProps) {
  const filtered = participants.filter((p) => {
    if (tab === 'working') return p.status === 'IN_PROGRESS';
    if (tab === 'submitted') return p.status === 'SUBMITTED';
    return true;
  });

  return (
    <DataTable
      headers={['NAMA SISWA', 'STATUS PENGERJAAN', 'SOAL TERJAWAB', 'WAKTU TERIMA', 'CATATAN KEAMANAN / PEMERIKSAAN']}
      isEmpty={filtered.length === 0}
      emptyMessage="Tidak ada siswa pada kelompok filter ini."
    >
      {filtered.map((p) => {
        const pct = Math.round((p.answeredCount / p.totalQuestions) * 100);

        return (
          <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors">
            <td className="px-3.5 py-3.5">
              <div className="font-semibold text-[#0D1526]">{p.studentName}</div>
              <div className="font-mono text-[12px] text-[#64748B]">{p.studentId} · Kelas {p.classGroup}</div>
            </td>

            <td className="px-3.5 py-3.5 whitespace-nowrap">
              {p.status === 'IN_PROGRESS' && (
                <StatusBadge tone="positive" label="Sedang Mengerjakan" />
              )}
              {p.status === 'SUBMITTED' && (
                <StatusBadge tone="info" label="Selesai Mengirim" />
              )}
              {p.status === 'DISCONNECTED' && (
                <StatusBadge tone="neutral" label="Koneksi Terputus" />
              )}
            </td>

            <td className="px-3.5 py-3.5 whitespace-nowrap font-mono font-medium text-[13px] text-[#0D1526]">
              {p.answeredCount} dari {p.totalQuestions} ({pct}%)
            </td>

            <td className="px-3.5 py-3.5 whitespace-nowrap text-[12.5px] text-[#64748B]">
              {p.submittedAt ? (
                <div className="flex items-center gap-1.5 text-[#0D1526] font-medium font-mono">
                  <CheckCircle className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>{p.submittedAt}</span>
                </div>
              ) : (
                <span className="text-[#94A3B8]">— (Belum mengirim)</span>
              )}
            </td>

            <td className="px-3.5 py-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {p.securityEvent && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                    <ShieldAlert className="w-3 h-3 text-[#B45309]" />
                    <span>{p.securityEvent}</span>
                  </span>
                )}

                {p.needsReview && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded border border-[#BFDBFE]">
                    <FileCheck className="w-3 h-3 text-[#1D4ED8]" />
                    <span>Esai menunggu skor (D-16)</span>
                  </span>
                )}

                {p.isLate && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] bg-[#F8FAFC] px-2 py-0.5 rounded border border-[#CBD5E1]">
                    <Clock className="w-3 h-3 text-[#64748B]" />
                    <span>LATE</span>
                  </span>
                )}

                {!p.securityEvent && !p.needsReview && !p.isLate && (
                  <span className="text-[#94A3B8] text-[12px]">—</span>
                )}
              </div>
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
}
