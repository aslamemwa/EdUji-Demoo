'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ExcelPreviewModal } from '@/components/grading/excel-preview-modal';
import {
  StudentExamResult,
  INITIAL_STUDENT_RESULTS,
  GradingItem,
  INITIAL_GRADING_ITEMS,
  SCHOOL_METADATA,
} from '@/lib/mock-grading';
import {
  Activity,
  FileSpreadsheet,
  CheckCircle2,
  FileSearch,
  Eye,
  Send,
  AlertTriangle,
  Info,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export default function TeacherResultsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<StudentExamResult[]>(INITIAL_STUDENT_RESULTS);
  const [gradingItems, setGradingItems] = useState<GradingItem[]>(INITIAL_GRADING_ITEMS);
  const [filterTag, setFilterTag] = useState<'Semua' | 'review' | 'done' | 'rem'>('Semua');

  // Modals state
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Hitung pending and done items
  const totalPending = gradingItems.filter((x) => x.status === 'NEEDS_REVIEW').length;
  const totalDone = gradingItems.filter((x) => x.status === 'DONE').length;

  // Enriched rows dengan penghitungan kepatuhan D-47
  const enrichedStudents = students.map((s) => {
    const studentGrading = gradingItems.filter((g) => g.student === s.studentName);
    const pendingCount = studentGrading.filter((g) => g.status === 'NEEDS_REVIEW').length;
    const manualPoints = studentGrading.reduce(
      (sum, g) => sum + (g.status === 'DONE' && g.score !== null ? g.score : 0),
      0
    );

    const isPending = pendingCount > 0;
    const finalScore = isPending ? null : s.baseObjectiveScore + manualPoints;
    const statusType: 'review' | 'done' | 'rem' = s.isRemedial
      ? 'rem'
      : isPending
      ? 'review'
      : 'done';

    return {
      ...s,
      pendingCount,
      manualPoints,
      isPending,
      finalScore,
      computedFilterTag: statusType,
    };
  });

  const filteredStudents = enrichedStudents.filter((s) => {
    if (filterTag === 'Semua') return true;
    return s.computedFilterTag === filterTag;
  });

  const handlePublish = () => {
    setIsPublishModalOpen(false);
    setIsPublished(true);
    showToast('Hasil ujian berhasil dipublikasikan ke siswa!');
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/results">
      <div className="space-y-6">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase">
                Layar W15
              </span>
              <span className="text-[12px] text-[#64748B]">
                Rekap Nilai dan Hasil Ujian
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Rekapitulasi Nilai & Publikasi Hasil
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Ringkasan nilai otomatis, status pemeriksaan guru, dan nilai akhir siswa SDIT Al-Farih
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/teacher/monitoring"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Live Monitor</span>
            </Link>

            <Link
              href="/teacher/grading"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <FileSearch className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Periksa Jawaban Manual</span>
              {totalPending > 0 && (
                <span className="px-1.5 py-0.2 bg-[#FEF3C7] text-[#92400E] font-bold text-[10px] rounded-full">
                  {totalPending}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsExcelModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#16A34A] rounded-[4px] hover:bg-[#15803D] transition-colors shadow-sm"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Pratinjau Excel (D-65)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPublishModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isPublished ? 'Hasil Dipublikasikan' : 'Publikasi Hasil…'}</span>
            </button>
          </div>
        </div>

        {/* Ringkasan Konteks & Status Pemeriksaan */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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
              Total Siswa Terdaftar
            </div>
            <div className="text-[14px] font-bold text-[#0D1526] mt-0.5">
              3 <span className="text-[12px] font-normal text-[#64748B]">siswa mengirim</span>
            </div>
            <div className="text-[11px] text-[#16A34A] font-medium">100% lembar jawaban diterima</div>
          </div>

          <div
            className={`p-3 rounded-[6px] border ${
              totalPending > 0
                ? 'bg-[#FEF3C7] border-[#FDE68A]'
                : 'bg-white border-[#CBD5E1]'
            }`}
          >
            <div className="text-[11px] font-semibold text-[#92400E] uppercase tracking-wide">
              Perlu Diperiksa
            </div>
            <div className="text-[14px] font-bold text-[#B45309] mt-0.5">
              {totalPending} <span className="text-[12px] font-normal text-[#92400E]">butir soal</span>
            </div>
            <div className="text-[11px] text-[#92400E]">
              {totalPending > 0 ? 'Nilai akhir masih tertunda' : 'Semua pemeriksaan selesai'}
            </div>
          </div>

          <div
            className={`p-3 rounded-[6px] border ${
              totalDone > 0
                ? 'bg-[#DCFCE7] border-[#BBF7D0]'
                : 'bg-white border-[#CBD5E1]'
            }`}
          >
            <div className="text-[11px] font-semibold text-[#166534] uppercase tracking-wide">
              Selesai Dinilai
            </div>
            <div className="text-[14px] font-bold text-[#15803D] mt-0.5">
              {totalDone} <span className="text-[12px] font-normal text-[#166534]">butir soal</span>
            </div>
            <div className="text-[11px] text-[#15803D]">
              {totalPending === 0 ? 'Siap dipublikasikan' : 'Sebagian nilai terekam'}
            </div>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterTag('Semua')}
            className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
              filterTag === 'Semua'
                ? 'bg-[#0D1526] text-white'
                : 'bg-white text-[#475569] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            Semua Siswa ({enrichedStudents.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTag('review')}
            className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
              filterTag === 'review'
                ? 'bg-[#D97706] text-white'
                : 'bg-white text-[#92400E] border border-[#FDE68A] hover:bg-[#FEF3C7]'
            }`}
          >
            Perlu diperiksa ({enrichedStudents.filter((s) => s.computedFilterTag === 'review').length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTag('done')}
            className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
              filterTag === 'done'
                ? 'bg-[#16A34A] text-white'
                : 'bg-white text-[#166534] border border-[#BBF7D0] hover:bg-[#DCFCE7]'
            }`}
          >
            Selesai dinilai ({enrichedStudents.filter((s) => s.computedFilterTag === 'done').length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTag('rem')}
            className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
              filterTag === 'rem'
                ? 'bg-[#2563EB] text-white'
                : 'bg-white text-[#1D4ED8] border border-[#BFDBFE] hover:bg-[#EFF6FF]'
            }`}
          >
            Percobaan Remedial ({enrichedStudents.filter((s) => s.computedFilterTag === 'rem').length})
          </button>
        </div>

        {/* Tabel Rekap Nilai Siswa */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                  <th className="py-3 px-4 font-semibold">Siswa & Rombel</th>
                  <th className="py-3 px-4 font-semibold text-center w-28">Percobaan</th>
                  <th className="py-3 px-4 font-semibold text-center w-48">Nilai Sementara (Auto)</th>
                  <th className="py-3 px-4 font-semibold text-center w-40">Status Penilaian</th>
                  <th className="py-3 px-4 font-semibold text-center w-44">Nilai Akhir</th>
                  <th className="py-3 px-4 font-semibold text-right w-44">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredStudents.length > 0 ? (
                  filteredStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#0D1526]">{s.studentName}</div>
                        <div className="text-[11px] text-[#64748B]">
                          Kelas {s.cls} · {s.examTitle}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-mono font-medium text-[#0D1526]">Ke-{s.attempt}</span>
                        {s.isRemedial && (
                          <div className="mt-0.5">
                            <span className="text-[10px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] px-1.5 py-0.2 rounded border border-[#BFDBFE]">
                              Remedial
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-mono font-bold text-[#0D1526]">
                          {s.baseObjectiveScore} / {s.maxScore}
                        </span>
                        <div className="text-[11px] text-[#64748B]">(Nilai otomatis objektif)</div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {s.isPending ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                            <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                            <span>Perlu diperiksa ({s.pendingCount})</span>
                          </span>
                        ) : s.manualPoints > 0 || s.pendingCount === 0 ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                            <span>Selesai dinilai</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#64748B]">Otomatis</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {s.isPending ? (
                          <div>
                            <span className="text-[12px] font-medium text-[#D97706] italic">
                              Belum Final
                            </span>
                            <div className="text-[11px] text-[#94A3B8]">(menunggu pemeriksaan)</div>
                          </div>
                        ) : (
                          <div>
                            <span className="font-mono font-bold text-[15px] text-[#16A34A]">
                              {s.finalScore} / {s.maxScore}
                            </span>
                            <div className="text-[11px] text-[#64748B] font-medium">(Nilai Akhir)</div>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {s.isPending ? (
                            <Link
                              href="/teacher/grading"
                              className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2563EB] rounded hover:bg-[#1D4ED8] transition-colors"
                            >
                              Beri nilai
                            </Link>
                          ) : (
                            <Link
                              href="/teacher/grading"
                              className="px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                            >
                              Ubah nilai
                            </Link>
                          )}

                          <Link
                            href={`/teacher/results/detail?student=${encodeURIComponent(
                              s.studentName
                            )}`}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                          >
                            Detail
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#64748B]">
                      Tidak ada siswa pada filter ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Banner Kepatuhan D-47 */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
          <div className="text-[12.5px] text-[#334155] leading-relaxed">
            <b>Kepatuhan Arsitektur D-47 (Pemisahan Tiga Komponen Penilaian):</b> Nilai Sementara
            Otomatis, Status Pemeriksaan Manual, dan Nilai Akhir dipisahkan secara tegas. Jawaban
            esai atau isian singkat yang belum diperiksa guru <u>tidak pernah dianggap bernilai 0</u> secara
            diam-diam, dan kolom Nilai Akhir siswa tetap bertuliskan <b>Belum Final</b> hingga seluruh
            pemeriksaan manual selesai.
          </div>
        </div>

        {/* Modal Pratinjau Excel Resmi SDIT Al-Farih (D-65) */}
        <ExcelPreviewModal
          isOpen={isExcelModalOpen}
          onClose={() => setIsExcelModalOpen(false)}
          examTitle="Ulangan IPAS Siklus Air"
          subject="IPAS"
          cls="5A"
          students={students}
          gradingItems={gradingItems}
        />

        {/* Modal Publikasi Nilai */}
        <ModalDialog
          isOpen={isPublishModalOpen}
          onClose={() => setIsPublishModalOpen(false)}
          title="Publikasikan Hasil Ujian ke Siswa"
          maxWidth="max-w-md"
        >
          <div className="space-y-4 text-[#0D1526]">
            {totalPending > 0 ? (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] flex items-start gap-2.5 text-[12.5px] text-[#991B1B]">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] flex-shrink-0 mt-0.5" />
                <div>
                  <b>Perhatian:</b> Masih terdapat <b>{totalPending} jawaban</b> yang berstatus{' '}
                  <i>Perlu diperiksa</i>. Nilai siswa yang bersangkutan akan terlihat sebagai{' '}
                  <b>Belum Final</b> oleh siswa.
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px] flex items-start gap-2.5 text-[12.5px] text-[#166534]">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] flex-shrink-0 mt-0.5" />
                <div>
                  Seluruh 8 butir jawaban esai/manual telah selesai dinilai. Nilai akhir seluruh siswa
                  sudah berstatus <b>Final (100%)</b> dan siap dipublikasikan.
                </div>
              </div>
            )}

            <p className="text-[13px] text-[#475569] leading-relaxed">
              Apakah Anda yakin ingin memublikasikan hasil ujian <b>Ulangan IPAS Siklus Air</b> untuk{' '}
              <b>Kelas 5A</b>? Siswa dapat melihat skor dan rincian evaluasi setelah dipublikasikan.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setIsPublishModalOpen(false)}
                className="px-3 py-1.5 text-[13px] font-medium text-[#475569] hover:bg-[#F8FAFC] rounded"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handlePublish}
                className="px-4 py-1.5 text-[13px] font-semibold text-white bg-[#2563EB] rounded hover:bg-[#1D4ED8] transition-colors"
              >
                Konfirmasi Publikasi
              </button>
            </div>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
