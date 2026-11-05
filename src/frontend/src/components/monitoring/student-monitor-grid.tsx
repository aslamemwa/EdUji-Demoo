'use client';

import React from 'react';
import { StudentParticipant } from '@/lib/mock-monitoring';
import { StatusBadge } from '@/components/ui/status-badge';
import { ShieldAlert, CheckCircle2, WifiOff } from 'lucide-react';

interface StudentMonitorGridProps {
  participants: StudentParticipant[];
  onSelectStudent?: (student: StudentParticipant) => void;
}

export function StudentMonitorGrid({ participants, onSelectStudent }: StudentMonitorGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
      {participants.map((p) => {
        const pct = Math.round((p.answeredCount / p.totalQuestions) * 100);

        const statusTone =
          p.status === 'IN_PROGRESS'
            ? 'positive'
            : p.status === 'SUBMITTED'
            ? 'info'
            : p.status === 'DISCONNECTED'
            ? 'neutral'
            : 'neutral';

        const statusLabel =
          p.status === 'IN_PROGRESS'
            ? 'Sedang Mengerjakan'
            : p.status === 'SUBMITTED'
            ? 'Selesai Mengirim'
            : p.status === 'DISCONNECTED'
            ? 'Koneksi Terputus'
            : 'Belum Memulai';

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
                <StatusBadge tone={statusTone} label={statusLabel} />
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

            {/* Indikator Keamanan */}
            <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] space-y-1">
              {p.securityEvent && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{p.securityEvent}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
