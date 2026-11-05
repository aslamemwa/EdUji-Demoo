'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { QuestionPreviewCard } from '@/components/question-editor/question-preview-card';
import { QuestionItem, QuestionType, QUESTION_TYPE_LABELS, SUBJECT_OPTIONS } from '@/types/question';
import { MOCK_QUESTIONS } from '@/lib/mock-questions';
import { isArabicText } from '@/lib/arabic';
import { Plus, Search, Eye, Edit, Trash2, Info, BookOpen, CheckCircle } from 'lucide-react';

export default function TeacherQuestionBanksPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>(MOCK_QUESTIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Semua');
  const [selectedSubject, setSelectedSubject] = useState<string>('Semua');

  // Preview & Delete Modals
  const [previewQuestion, setPreviewQuestion] = useState<QuestionItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuestionItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredQuestions = questions.filter((q) => {
    if (selectedType !== 'Semua' && q.type !== selectedType) return false;
    if (selectedSubject !== 'Semua' && q.subject !== selectedSubject) return false;
    if (
      searchQuery &&
      !q.text.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !q.subject.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleDeleteQuestion = () => {
    if (!deleteTarget) return;
    setQuestions(questions.filter((q) => q.id !== deleteTarget.id));
    setDeleteTarget(null);
    showToast(`Butir soal berhasil dihapus dari Bank Soal.`);
  };

  const typeToneMap: Record<QuestionType, 'info' | 'positive' | 'caution' | 'neutral'> = {
    pg: 'info',
    bs: 'positive',
    js: 'caution',
    es: 'neutral',
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/question-banks">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/teacher/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Bank Soal (W09)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Bank Soal Guru SDIT Al-Farih
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Repositori soal lintas mata pelajaran yang dapat dipakai ulang pada berbagai paket ujian (OQ-25).
            </p>
          </div>

          <Link
            href="/teacher/question-banks/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors self-start sm:self-auto cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>+ Buat Soal Baru</span>
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-[8px] border border-[#E3E8F0]">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari teks pertanyaan atau mapel..."
                className="w-full pl-9 pr-3.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-[#64748B]">Tipe:</span>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
              >
                <option value="Semua">Semua Tipe</option>
                <option value="pg">Pilihan Ganda</option>
                <option value="bs">Benar/Salah</option>
                <option value="js">Jawaban Singkat</option>
                <option value="es">Esai</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-[#64748B]">Mapel:</span>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium max-w-[180px]"
              >
                <option value="Semua">Semua Mapel</option>
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {(searchQuery || selectedType !== 'Semua' || selectedSubject !== 'Semua') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedType('Semua');
                  setSelectedSubject('Semua');
                }}
                className="text-[12px] text-[#1D4ED8] hover:underline font-medium ml-1"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="text-[12.5px] text-[#64748B] font-medium">
            Menampilkan <span className="font-mono font-bold text-[#0D1526]">{filteredQuestions.length}</span> dari {questions.length} butir soal
          </div>
        </div>

        {/* Tabel Data Bank Soal */}
        <DataTable
          headers={['PERTANYAAN', 'TIPE SOAL', 'MATA PELAJARAN', 'POIN', 'DIPAKAI DI', 'AKSI']}
          isEmpty={filteredQuestions.length === 0}
          emptyMessage="Tidak ada butir soal yang cocok dengan filter pencarian saat ini."
        >
          {filteredQuestions.map((q) => {
            const isArabic = isArabicText(q.text);
            return (
              <tr key={q.id} className="hover:bg-[#F8FAFC] transition-colors">
                <td className="px-3.5 py-3.5 max-w-md">
                  <div className="flex flex-col gap-1">
                    <span
                      dir={isArabic ? 'rtl' : 'ltr'}
                      className={`text-[13.5px] font-medium text-[#0D1526] line-clamp-2 ${
                        isArabic ? 'font-serif text-[15px] font-semibold' : ''
                      }`}
                    >
                      {q.text}
                    </span>
                    {isArabic && (
                      <span className="text-[10.5px] text-[#15803D] font-medium">
                        (Aksara Arab RTL)
                      </span>
                    )}
                  </div>
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap">
                  <StatusBadge
                    tone={typeToneMap[q.type]}
                    label={QUESTION_TYPE_LABELS[q.type]}
                  />
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap text-[13px] text-[#334155] font-medium">
                  {q.subject}
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap font-mono font-bold text-[13.5px] text-[#0D1526]">
                  {q.points} pt
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap text-[12.5px] text-[#64748B]">
                  <span className="font-mono font-semibold text-[#0D1526]">{q.usedInExamsCount}</span> ujian
                </td>

                <td className="px-3.5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewQuestion(q)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded transition-colors"
                      title="Pratinjau tampilan siswa"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Pratinjau</span>
                    </button>

                    <Link
                      href={`/teacher/question-banks/${q.id}/edit`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors"
                      title="Edit butir soal"
                    >
                      <Edit className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(q)}
                      className="p-1 text-[#DC2626] hover:bg-[#FEF2F2] rounded transition-colors"
                      title="Hapus butir soal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTable>

        {/* Informasi Baseline OQ-25 */}
        <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12.5px] text-[#475569] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#0D1526]">Aturan Penggunaan Butir Soal (Baseline OQ-25):</span>
            <p className="mt-0.5 text-[#64748B]">
              Soal pada Bank Soal dapat dilampirkan ke berbagai wadah ujian. Soal yang telah digunakan pada ujian aktif memiliki label counter &quot;Dipakai di N ujian&quot; untuk mencegah modifikasi yang berpotensi merusak validitas lembar jawaban siswa yang sedang berjalan.
            </p>
          </div>
        </div>

        {/* Modal Pratinjau Keterbacaan Siswa */}
        {previewQuestion && (
          <ModalDialog
            isOpen={true}
            onClose={() => setPreviewQuestion(null)}
            title={`Pratinjau Butir Soal — ${previewQuestion.subject}`}
            maxWidth="max-w-2xl"
          >
            <div className="space-y-4">
              <QuestionPreviewCard question={previewQuestion} />
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewQuestion(null)}
                  className="px-4 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Konfirmasi Hapus Soal */}
        {deleteTarget && (
          <ModalDialog
            isOpen={true}
            onClose={() => setDeleteTarget(null)}
            title="Hapus Butir Soal dari Bank Soal?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Apakah Anda yakin ingin menghapus butir soal berikut dari katalog repositori:
              </p>
              <div className="p-3 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[13px] font-medium text-[#0D1526]">
                &ldquo;{deleteTarget.text}&rdquo;
              </div>
              {deleteTarget.usedInExamsCount > 0 && (
                <div className="p-2.5 bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] rounded-[6px] text-[12px]">
                  Peringatan: Butir soal ini tercatat digunakan pada {deleteTarget.usedInExamsCount} paket ujian.
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeleteQuestion}
                  className="px-3.5 py-1.5 rounded-[6px] bg-[#DC2626] text-white text-[13px] font-semibold hover:bg-[#B91C1C]"
                >
                  Ya, Hapus Soal
                </button>
              </div>
            </div>
          </ModalDialog>
        )}
      </div>
    </AppShell>
  );
}
