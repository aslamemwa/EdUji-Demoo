'use client';

import React from 'react';
import { ExamParticipant } from '@/lib/mock-exams';
import { ShieldAlert, CheckCircle, WifiOff, FileCheck, Clock } from 'lucide-react';

interface StudentMonitorGridProps {
  participants: ExamParticipant[];
  onSelectStudent?: (student: ExamParticipant) => void;
}

export function StudentMonitorGrid({ participants, onSelectStudent }: StudentMonitorGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
      {participants.map((p) => {
        const pct = Math.round((p.answeredCount / p.totalQuestions) * 100);

        const statusBadge = () => {
          switch (p.status) {
            case 'IN_PROGRESS':
              return (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] text-[11.5px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#15803D] animate-pulse" />
                  <span>Sedang Mengerjakan</span>
                </span>
              );
            case 'SUBMITTED':
              return (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-[11.5px] font-semibold">
                  <CheckCircle className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>Selesai Mengirim</span>
                </span>
              );
            case 'DISCONNECTED':
              return (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#F8FAFC] text-[#64748B] border border-[#CBD5E1] text-[11.5px] font-semibold">
                  <WifiOff className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Koneksi Terputus</span>
                </span>
              );
            default:
              return (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] text-[11.5px] font-medium">
                  <span>Belum Memulai</span>
                </span>
              );
          }
        };

        return (
          <div
            key={p.id}
            onClick={() => onSelectStudent?.(p)}
            className={`p-3.5 bg-white border rounded-[8px] transition-all shadow-xs flex flex-col justify-between ${
              p.securityEvent
                ? 'border-[#FDE68A] hover:border-[#B45309]'
                : p.status === 'IN_PROGRESS'
                ? 'border-[#E3E8F0] hover:border-[#0D1526]'
                : 'border-[#E3E8F0] hover:border-[#94A3B8]'
            } ${onSelectStudent ? 'cursor-pointer' : ''}`}
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="font-mono text-[11.5px] text-[#64748B] font-semibold">
                  {p.studentId}
                </span>
                {statusBadge()}
              </div>

              <h4 className="font-bold text-[13.5px] text-[#0D1526] line-clamp-1 mb-1">
                {p.studentName}
              </h4>

              {/* Progress Terjawab */}
              <div className="mt-2.5">
                <div className="flex justify-between text-[11px] font-medium text-[#475569] mb-1">
                  <span>Terjawab:</span>
                  <span className="font-mono font-bold text-[#0D1526]">
                    {p.answeredCount} / {p.totalQuestions} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      p.status === 'SUBMITTED' ? 'bg-[#1D4ED8]' : 'bg-[#15803D]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Badges Peringatan / Keterangan Tambahan */}
            <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] space-y-1">
              {p.securityEvent && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{p.securityEvent}</span>
                </div>
              )}

              {p.needsReview && (
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded border border-[#BFDBFE]">
                  <FileCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Esai menunggu skor (D-16)</span>
                </div>
              )}

              {p.isLate && (
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B] bg-[#F8FAFC] px-2 py-0.5 rounded border border-[#CBD5E1]">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Diterima terlambat (LATE)</span>
                </div>
              )}

              {!p.securityEvent && !p.needsReview && !p.isLate && (
                <div className="text-[11px] text-[#94A3B8] italic">
                  {p.status === 'SUBMITTED'
                    ? `Terkumpul ${p.submittedAt || ''}`
                    : 'Pengerjaan normal'}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
