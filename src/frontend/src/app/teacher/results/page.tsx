'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import {
  GradingItem,
  INITIAL_GRADING_ITEMS,
  INITIAL_STUDENT_RESULTS,
} from '@/lib/mock-grading';
import { ExcelPreviewModal } from '@/components/grading/excel-preview-modal';
import {
  Activity,
  FileSearch,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Check,
  Info,
  FileSpreadsheet,
} from 'lucide-react';

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const role = searchParams.get('role');
  const isAdmin = role === 'admin';

  const [gradingItems, setGradingItems] = useState<GradingItem[]>(INITIAL_GRADING_ITEMS);
  const [filterTag, setFilterTag] = useState<'Semua' | 'review' | 'done' | 'rem'>('Semua');
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);

  // Sync state dari localStorage bila ada update dari /teacher/grading
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_grading_items');
        if (stored) {
          const parsed = JSON.parse(stored) as GradingItem[];
          setGradingItems(parsed);
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Hitung pending dan score per siswa dinamis sesuai prototype pages-2.js:181-189
  const dItems = gradingItems.filter((x) => x.student === 'Siswa Contoh D');
  const dPend = dItems.filter((x) => x.status === 'NEEDS_REVIEW').length;
  const dScore =
    dPend === 0 ? 60 + dItems.reduce((a, b) => a + (b.score || 0), 0) : null;

  const gItems = gradingItems.filter((x) => x.student === 'Siswa Contoh G');
  const gPend = gItems.filter((x) => x.status === 'NEEDS_REVIEW').length;
  const gScore =
    gPend === 0 ? 55 + gItems.reduce((a, b) => a + (b.score || 0), 0) : null;

  const totalPend = gradingItems.filter((x) => x.status === 'NEEDS_REVIEW').length;
  const totalDone = gradingItems.filter((x) => x.status === 'DONE').length;

  const rows = [
    {
      student: 'Siswa Contoh D',
      meta: 'Kelas 5A · Ulangan IPAS Siklus Air',
      attempt: 'Ke-1',
      autoScore: '60 / 100',
      autoMeta: '(Nilai sementara otomatis)',
      pendingCount: dPend,
      finalScore: dScore,
      filter: dPend > 0 ? ('review' as const) : ('done' as const),
      hasGradingAction: true,
    },
    {
      student: 'Siswa Contoh G',
      meta: 'Kelas 5A · Ulangan IPAS Siklus Air',
      attempt: 'Ke-1',
      autoScore: '55 / 100',
      autoMeta: '(Nilai sementara otomatis)',
      pendingCount: gPend,
      finalScore: gScore,
      filter: gPend > 0 ? ('review' as const) : ('done' as const),
      hasGradingAction: true,
    },
    {
      student: 'Siswa Contoh H',
      meta: 'Kelas 5A · Ulangan IPAS Siklus Air',
      attempt: 'Ke-1',
      autoScore: '75 / 100',
      autoMeta: '(Nilai sementara otomatis)',
      pendingCount: 0,
      finalScore: 90,
      filter: 'done' as const,
      hasGradingAction: false,
    },
    {
      student: 'Siswa Contoh B',
      meta: 'Kelas 4A · Latihan Matematika Bab Pecahan',
      attempt: 'Ke-1',
      autoScore: '85 / 100',
      autoMeta: '(Nilai sementara otomatis)',
      pendingCount: 0,
      finalScore: 85,
      filter: 'done' as const,
      isAutoOnly: true,
      hasGradingAction: false,
    },
    {
      student: 'Siswa Contoh C',
      meta: 'Kelas 4A · Latihan Matematika Bab Pecahan',
      attempt: 'Ke-2',
      isRemedial: true,
      autoScore: '90 / 100',
      autoMeta: '(Nilai sementara otomatis)',
      pendingCount: 0,
      finalScore: 90,
      filter: 'rem' as const,
      isAutoOnly: true,
      hasGradingAction: false,
    },
  ];

  const filteredRows = rows.filter((r) => {
    if (filterTag === 'Semua') return true;
    return r.filter === filterTag;
  });

  const chips = [
    { id: 'Semua' as const, label: `Semua Siswa (${rows.length})` },
    { id: 'review' as const, label: 'Perlu diperiksa' },
    { id: 'done' as const, label: 'Selesai dinilai' },
    { id: 'rem' as const, label: 'Percobaan Remedial' },
  ];

  const monUrl = isAdmin ? '/teacher/monitoring?role=admin' : '/teacher/monitoring';
  const monLabelText = isAdmin ? 'Pemantauan dan Hasil Ujian' : 'Hasil dan Penilaian';

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/teacher/results">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase font-mono">
                W13
              </span>
              <span className="text-[12px] text-[#64748B]">
                Rekap Nilai dan Hasil Ujian
              </span>
              <span className="text-[11px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded uppercase">
                Contoh
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Rekap Nilai dan Hasil Ujian
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Ringkasan nilai otomatis, status pemeriksaan guru, dan nilai akhir siswa SDIT Al-Farih
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Link
              href={monUrl}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Kembali ke {monLabelText}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsExcelModalOpen(true)}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#166534] bg-[#F0FDF4] border border-[#BBF7D0] rounded-[4px] hover:bg-[#DCFCE7] transition-colors shadow-xs"
              title="Ekspor Rekap Nilai ke Excel / CSV (D-20, D-65)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>Ekspor Excel</span>
            </button>

            {!isAdmin && (
              <>
                <Link
                  href="/teacher/grading"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  <FileSearch className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Periksa Jawaban Manual</span>
                </Link>

                <Link
                  href="/teacher/publication"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                >
                  <span>Publikasi & Ekspor…</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Summary Metric Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="region" aria-label="Ringkasan penilaian">
          <div className="p-3 bg-white border border-[#CBD5E1] rounded-[6px]">
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Ujian & Kelas
            </div>
            <div className="text-[14px] font-bold text-[#0D1526] mt-0.5 truncate">
              Ulangan IPAS Siklus Air
            </div>
            <div className="text-[11px] text-[#64748B]">Kelas 5A · IPAS</div>
          </div>

          <div className="p-3 bg-white border border-[#CBD5E1] rounded-[6px]">
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Sudah Mengerjakan
            </div>
            <div className="text-[14px] font-bold text-[#0D1526] mt-0.5 font-mono">
              3 siswa
            </div>
            <div className="text-[11px] text-[#64748B]">Sudah mengirim jawaban</div>
          </div>

          <div className={`p-3 bg-white border rounded-[6px] ${totalPend > 0 ? 'border-[#F59E0B] bg-[#FFFBEB]' : 'border-[#CBD5E1]'}`}>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Perlu Diperiksa
            </div>
            <div className={`text-[14px] font-bold mt-0.5 font-mono ${totalPend > 0 ? 'text-[#B45309]' : 'text-[#0D1526]'}`}>
              {totalPend} jawaban
            </div>
            <div className="text-[11px] text-[#64748B]">
              {totalPend > 0 ? 'Menunggu keputusan guru' : 'Semua jawaban manual telah dinilai'}
            </div>
          </div>

          <div className={`p-3 bg-white border rounded-[6px] ${totalDone > 0 ? 'border-[#10B981] bg-[#F0FDF4]' : 'border-[#CBD5E1]'}`}>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Selesai Dinilai
            </div>
            <div className={`text-[14px] font-bold mt-0.5 font-mono ${totalDone > 0 ? 'text-[#15803D]' : 'text-[#0D1526]'}`}>
              {totalDone} jawaban
            </div>
            <div className="text-[11px] text-[#64748B]">Telah diberi nilai</div>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilterTag(c.id)}
              className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
                filterTag === c.id
                  ? 'bg-[#0D1526] text-white shadow-sm'
                  : 'bg-white text-[#475569] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Results Table */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          {filteredRows.length > 0 ? (
            <div className="overflow-x-auto touch-scroll">
              <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                  <th className="py-3 px-4 font-semibold">Siswa</th>
                  <th className="py-3 px-4 font-semibold text-center w-28">Percobaan</th>
                  <th className="py-3 px-4 font-semibold text-center w-60">Nilai sementara otomatis</th>
                  <th className="py-3 px-4 font-semibold text-center w-48">Status penilaian</th>
                  <th className="py-3 px-4 font-semibold text-center w-64">Nilai akhir</th>
                  <th className="py-3 px-4 font-semibold text-right w-56">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredRows.map((r, idx) => (
                  <tr key={idx} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0D1526]">{r.student}</div>
                      <div className="text-[11px] text-[#64748B]">{r.meta}</div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1">
                        <span className="font-mono font-semibold text-[13px]">{r.attempt}</span>
                        {r.isRemedial && (
                          <span className="text-[10px] font-bold text-[#0284C7] bg-[#E0F2FE] border border-[#BAE6FD] px-1.5 py-0.5 rounded">
                            Remedial
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="font-mono font-bold text-[#0D1526] text-[13.5px]">
                        {r.autoScore}
                      </div>
                      <div className="text-[10.5px] text-[#64748B]">{r.autoMeta}</div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {r.isAutoOnly ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                          <Check className="w-3 h-3 text-[#16A34A]" />
                          <span>Dinilai otomatis</span>
                        </span>
                      ) : r.pendingCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                          <FileSearch className="w-3 h-3 text-[#D97706]" />
                          <span>Perlu diperiksa ({r.pendingCount})</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                          <Check className="w-3 h-3 text-[#16A34A]" />
                          <span>Selesai dinilai</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {r.finalScore === null ? (
                        <span className="text-[12px] text-[#64748B] italic">
                          Belum Final (menunggu pemeriksaan)
                        </span>
                      ) : (
                        <div>
                          <b className="font-mono font-bold text-[14px] text-[#0D1526]">
                            {r.finalScore} / 100
                          </b>{' '}
                          <span className="text-[11px] text-[#64748B]">(Nilai Akhir)</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isAdmin && r.hasGradingAction && (
                          <Link
                            href={`/teacher/grading?student=${encodeURIComponent(r.student)}`}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors ${
                              r.pendingCount > 0
                                ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                                : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            {r.pendingCount > 0 ? 'Beri nilai' : 'Ubah nilai'}
                          </Link>
                        )}
                        <Link
                          href={`/teacher/results/detail?student=${encodeURIComponent(r.student)}${isAdmin ? '&role=admin' : ''}`}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                        >
                          Lihat Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          ) : (
            <div className="p-8 text-center text-[#64748B]">
              <h2 className="text-[15px] font-bold text-[#0D1526]">Tidak ada siswa pada filter ini.</h2>
            </div>
          )}
        </div>

        {/* Baseline D-47 Note */}
        <p className="text-[12.5px] text-[#64748B] leading-relaxed">
          Tiga komponen penilaian dipisahkan dengan jelas (D-47): jawaban esai atau isian singkat yang belum diperiksa tidak pernah dianggap bernilai 0 secara diam-diam dan Nilai Akhir tetap tertulis <b>Belum Final</b> hingga seluruh pemeriksaan manual selesai.
        </p>

        {/* Open Note OQ-18 / OQ-12 */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#0D1526]">Catatan Terbuka OQ-18 / OQ-12:</span>{' '}
            Siapa yang berwenang memublikasikan hasil (Guru vs Admin) dan apakah nilai sementara otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan.
          </div>
        </div>
        {/* Modal Pratinjau & Ekspor Excel (D-20, D-65) */}
        <ExcelPreviewModal
          isOpen={isExcelModalOpen}
          onClose={() => setIsExcelModalOpen(false)}
          examTitle="Ulangan IPAS Siklus Air & Cuaca"
          subject="IPAS"
          cls="5A"
          students={INITIAL_STUDENT_RESULTS}
          gradingItems={gradingItems}
        />
      </div>
    </AppShell>
  );
}

export default function TeacherResultsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat rekap hasil ujian...</div>}>
      <ResultsContent />
    </Suspense>
  );
}
