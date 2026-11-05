'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  GradingItem,
  INITIAL_GRADING_ITEMS,
  INITIAL_STUDENT_RESULTS,
  StudentExamResult,
} from '@/lib/mock-grading';
import {
  ArrowLeft,
  CheckCircle2,
  FileSearch,
  Clock,
  Check,
  AlertTriangle,
  BookOpen,
  User,
  Info,
} from 'lucide-react';

export default function TeacherResultDetailPage() {
  const [curStudent, setCurStudent] = useState<string>('Siswa Contoh D');
  const [gradingItems, setGradingItems] = useState<GradingItem[]>(INITIAL_GRADING_ITEMS);

  // Sync dari localStorage jika ada
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_grading_items');
        if (stored) {
          setGradingItems(JSON.parse(stored) as GradingItem[]);
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Sync URL search params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      const s = p.get('student');
      if (s) setCurStudent(s);
    }
  }, []);

  const studentObj =
    INITIAL_STUDENT_RESULTS.find((s) => s.studentName === curStudent) ||
    INITIAL_STUDENT_RESULTS[0];

  const studentItems = gradingItems.filter((i) => i.student === curStudent);
  const pendingCount = studentItems.filter((i) => i.status === 'NEEDS_REVIEW').length;
  const doneCount = studentItems.filter((i) => i.status === 'DONE').length;
  const manualPoints = studentItems.reduce(
    (sum, i) => sum + (i.status === 'DONE' && i.score !== null ? i.score : 0),
    0
  );

  const isFinal = pendingCount === 0;
  const finalScore = isFinal ? studentObj.baseObjectiveScore + manualPoints : null;
  const isLate = curStudent === 'Siswa Contoh D' || studentItems.some((i) => i.late);

  const availableStudents = ['Siswa Contoh D', 'Siswa Contoh G', 'Siswa Contoh H'];

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/results">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase">
                Layar W14
              </span>
              <span className="text-[12px] text-[#64748B]">
                Rincian Jawaban Siswa
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Rincian Jawaban & Penilaian Siswa
            </h1>
            <p className="text-[13px] text-[#64748B]">
              {curStudent} · Kelas 5A · Ulangan IPAS Siklus Air · Percobaan ke-1
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/teacher/results"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Tabel Rekap Nilai</span>
            </Link>

            <Link
              href="/teacher/grading"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
            >
              <FileSearch className="w-3.5 h-3.5" />
              <span>Periksa Jawaban Manual</span>
            </Link>
          </div>
        </div>

        {/* Student Selector Chips */}
        <div>
          <div className="text-[12px] font-semibold text-[#64748B] mb-2 uppercase tracking-wide">
            Pilih Siswa:
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {availableStudents.map((sn) => {
              const pending = gradingItems.filter(
                (i) => i.student === sn && i.status === 'NEEDS_REVIEW'
              ).length;
              const isSelected = curStudent === sn;
              return (
                <button
                  key={sn}
                  type="button"
                  onClick={() => setCurStudent(sn)}
                  className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
                    isSelected
                      ? 'bg-[#0D1526] text-white shadow-sm'
                      : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {sn} ({pending > 0 ? `${pending} perlu diperiksa` : 'Selesai dinilai'})
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel Ringkasan Status Siswa */}
        <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] grid grid-cols-2 md:grid-cols-4 gap-4 shadow-sm">
          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Status Percobaan</div>
            <div className="mt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                <Check className="w-3.5 h-3.5" />
                <span>SUBMITTED (Terkirim)</span>
              </span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-1 font-mono">Pukul {studentObj.submittedAt}</div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Nilai Sementara Otomatis</div>
            <div className="text-[16px] font-bold font-mono text-[#0D1526] mt-0.5">
              {studentObj.baseObjectiveScore} / 100
            </div>
            <div className="text-[11px] text-[#64748B]">10 soal pilihan ganda / objektif</div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Pemeriksaan Manual</div>
            <div className="mt-1">
              {pendingCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded">
                  <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>{pendingCount} butir perlu dinilai</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                  <span>Selesai ({doneCount} butir)</span>
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              Skor manual: +{manualPoints} poin
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Nilai Akhir (D-47)</div>
            <div className="mt-0.5">
              {isFinal ? (
                <div className="text-[18px] font-bold font-mono text-[#16A34A]">
                  {finalScore} / 100
                </div>
              ) : (
                <div>
                  <span className="text-[13px] font-bold text-[#D97706] italic">
                    Belum Final
                  </span>
                  <div className="text-[11px] text-[#94A3B8]">menunggu pemeriksaan guru</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Banner Keterlambatan D-43 */}
        {isLate ? (
          <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] flex items-center gap-2.5 text-[12.5px] text-[#991B1B]">
            <Clock className="w-4 h-4 text-[#DC2626] flex-shrink-0" />
            <div>
              <b>Status Keterlambatan (D-43):</b> Lembar ujian diterima server setelah batas waktu toleransi
              (14.20 WITA). Diskresi penilaian penuh diserahkan kepada guru pengampu.
            </div>
          </div>
        ) : (
          <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px] flex items-center gap-2 text-[12.5px] text-[#166534]">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] flex-shrink-0" />
            <div>Lembar ujian diterima server tepat waktu sebelum toleransi berakhir.</div>
          </div>
        )}

        {/* Daftar Rincian Butir Soal Manual */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#0D1526]">
              Daftar Butir Jawaban Siswa ({studentItems.length} butir)
            </h2>
            <Link
              href="/teacher/grading"
              className="text-[12px] font-semibold text-[#2563EB] hover:underline"
            >
              Buka Form Koreksi Guru →
            </Link>
          </div>

          <div className="space-y-3">
            {studentItems.map((q) => (
              <div
                key={q.id}
                className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] space-y-3 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-mono font-bold px-2 py-0.5 bg-[#F1F5F9] text-[#0D1526] rounded">
                      Soal {q.qNo}
                    </span>
                    <span className="text-[12px] font-semibold text-[#475569]">
                      {q.qTypeLabel} (Maks. {q.max} poin)
                    </span>
                  </div>
                  <div>
                    {q.status === 'DONE' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                        <Check className="w-3.5 h-3.5" />
                        <span>Nilai: {q.score} / {q.max}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded">
                        <FileSearch className="w-3.5 h-3.5" />
                        <span>Perlu diperiksa</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-[13px] text-[#0D1526] font-medium leading-relaxed">
                  {q.prompt}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[6px]">
                    <div className="text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wide mb-1">
                      Jawaban Siswa:
                    </div>
                    <div className="text-[13px] font-semibold text-[#0D1526] font-mono">
                      “{q.answer}”
                    </div>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px]">
                    <div className="text-[11px] font-bold text-[#475569] uppercase tracking-wide mb-1">
                      Kunci / Pedoman Guru:
                    </div>
                    <div className="text-[12.5px] text-[#334155]">
                      {q.qType === 'js'
                        ? (q.keys && q.keys.length > 0 ? q.keys.join(' / ') : q.key)
                        : q.guide}
                    </div>
                  </div>
                </div>

                {q.note && (
                  <div className="p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-[12px] text-[#475569]">
                    <b>Catatan Guru:</b> <i>&quot;{q.note}&quot;</i>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
