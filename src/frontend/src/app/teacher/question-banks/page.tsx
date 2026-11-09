'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { StatusBadge, StatusTone } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { QuestionPreviewModal } from '@/components/question-editor/question-preview-modal';
import { QuestionItem, QuestionType, QUESTION_TYPE_LABELS, SUBJECT_OPTIONS } from '@/types/question';
import { questionsService } from '@/lib/api/services/questions.service';
import { authService } from '@/lib/api/services/auth.service';
import { authStore } from '@/lib/api/auth-store';
import { getMockQuestions } from '@/lib/mock-questions';
import { isArabicText } from '@/lib/arabic';
import { ImportFromBankModal } from '@/components/exam-editor/import-from-bank-modal';
import { Plus, Search, Eye, Edit, Trash2, CheckCircle, Loader2, ArrowLeft, Upload } from 'lucide-react';

export default function TeacherQuestionBanksPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('Semua');
  const [selectedSubject, setSelectedSubject] = useState<string>('Semua');

  // Preview & Delete Modals
  const [previewQuestion, setPreviewQuestion] = useState<QuestionItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<QuestionItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const handleImportQuestions = async (imported: QuestionItem[]) => {
    let successCount = 0;
    for (const q of imported) {
      try {
        await questionsService.createQuestion({
          subject: q.subject,
          type: q.type,
          text: q.text,
          points: q.points || 5,
          options: q.optionsDetail || q.options,
          correctOptionIndex: q.correctOptionIndex,
          correctBool: q.correctBool,
          keys: q.keys,
          rubric: q.rubric,
        });
        successCount++;
      } catch (err) {
        console.warn('Failed to save imported question to database:', err);
      }
    }
    showToast(`${successCount} soal berhasil diunggah dan disimpan ke Bank Soal.`);
    await fetchQuestions();
  };

  const fetchQuestions = async () => {
    setIsLoading(true);
    try {
      if (!authStore.getAccessToken()) {
        await authService.initSession().catch(() => {});
      }
      const data = await questionsService.getQuestions();
      const mockList = getMockQuestions();
      if (data && data.length > 0) {
        const mapped: QuestionItem[] = data.map((q: any) => ({
          id: q.id,
          subject: q.subject,
          type: (q.type?.toLowerCase() === 'multiple_choice' ? 'pg' :
                 q.type?.toLowerCase() === 'true_false' ? 'bs' :
                 q.type?.toLowerCase() === 'short_answer' ? 'js' :
                 q.type?.toLowerCase() === 'essay' ? 'es' : q.type?.toLowerCase() || 'pg') as QuestionType,
          text: q.text || q.content,
          points: Number(q.points || q.weight) || 1,
          required: true,
          usedInExamsCount: Number(q.usedInExamsCount) || 0,
          options: Array.isArray(q.options) ? q.options.map((opt: any) => typeof opt === 'string' ? opt : opt.content || opt.optionText || '') : [],
          optionsDetail: q.optionsDetail,
          correctOptionIndex: q.correctOptionIndex,
          correctBool: q.correctBool,
          keys: q.keys,
          rubric: q.rubric,
          attachmentRef: q.attachmentRef || q.mediaUrl || null,
          attachmentWidthPct: q.attachmentWidthPct ? Number(q.attachmentWidthPct) : 100,
          attachmentAlign: q.attachmentAlign || 'center',
          createdAt: q.createdAt || q.created_at,
        }));

        // Gabungkan juga butir soal mock buatan lokal yang belum ada di backend
        const dbIds = new Set(mapped.map((m) => m.id));
        const extraMocks = mockList.filter((m) => !dbIds.has(m.id) && m.text.trim().length > 0);
        setQuestions([...mapped, ...extraMocks]);
      } else {
        setQuestions(mockList);
      }
    } catch (err) {
      console.warn('API questions unreachable, fallback to initial state:', err);
      setQuestions(getMockQuestions());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const allSubjectList = Array.from(
    new Set([
      ...SUBJECT_OPTIONS,
      ...questions.map((q) => q.subject).filter(Boolean),
    ])
  );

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

  const handleDeleteQuestion = async () => {
    if (!deleteTarget) return;
    try {
      await questionsService.deleteQuestion(deleteTarget.id);
      await fetchQuestions();
      setDeleteTarget(null);
      showToast(`Butir soal berhasil dihapus dari Bank Soal.`);
    } catch (err: any) {
      console.error('Delete question error:', err);
      showToast(err.response?.data?.message || 'Gagal menghapus soal.');
    }
  };

  const typeToneMap: Record<QuestionType, StatusTone> = {
    pg: 'info',
    bs: 'positive',
    js: 'caution',
    es: 'neutral',
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/question-banks">
      <div className="space-y-4">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Breadcrumb / Back Link */}
        <div>
          <Link
            href="/teacher/exams"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#64748B] hover:text-[#0D1526] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Ujian dan Soal</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Bank Soal
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Repositori butir soal lintas mata pelajaran yang dapat dipakai ulang dalam berbagai ujian
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[#BBF7D0] bg-[#F0FDF4] text-[13px] font-semibold text-[#166534] hover:bg-[#DCFCE7] transition-colors shadow-2xs w-full sm:w-auto"
            >
              <Upload className="w-3.5 h-3.5 text-[#16A34A]" />
              <span>Impor Soal dari Excel</span>
            </button>
            <Link
              href="/teacher/exams/new"
              className="btn primary w-full sm:w-auto justify-center"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Buat Ujian / Soal Baru</span>
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-[8px] border border-[#E3E8F0]">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
            <div className="relative flex-1 max-w-xs w-full sm:w-auto">
              <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari teks pertanyaan…"
                aria-label="Cari soal"
                className="w-full pl-8 pr-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-[#64748B]">Tipe:</span>
              <select
                aria-label="Filter Tipe Soal"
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
                aria-label="Filter Mata Pelajaran"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium max-w-[180px]"
              >
                <option value="Semua">Semua Mapel</option>
                {allSubjectList.map((s) => (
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
                Hapus Filter
              </button>
            )}
          </div>

          <div className="text-[12px] text-[#64748B]">
            Menampilkan <span className="font-mono font-bold text-[#0D1526]">{filteredQuestions.length}</span> dari{' '}
            <span className="font-mono font-bold text-[#0D1526]">{questions.length}</span> butir soal terdaftar
          </div>
        </div>

        {/* Tabel Data Bank Soal (Sentence Case Headers sesuai Prototipe W06) */}
        <DataTable
          headers={['Pertanyaan', 'Tipe Soal', 'Mata Pelajaran', 'Poin', 'Dipakai di', 'Aksi']}
          isEmpty={filteredQuestions.length === 0}
          emptyMessage="Tidak ada soal yang cocok dengan filter. Coba kata kunci lain atau tampilkan seluruh tipe soal."
        >
          {filteredQuestions.map((q) => {
            const isArabic = isArabicText(q.text);
            return (
              <tr key={q.id} className="hover:bg-[#F8FAFC] transition-colors">
                <td className="px-3.5 py-3 max-w-md">
                  <div className="flex flex-col gap-0.5">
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

                <td className="px-3.5 py-3 whitespace-nowrap">
                  <StatusBadge
                    tone={typeToneMap[q.type]}
                    label={QUESTION_TYPE_LABELS[q.type]}
                  />
                </td>

                <td className="px-3.5 py-3 whitespace-nowrap text-[13px] text-[#334155] font-medium">
                  {q.subject}
                </td>

                <td className="px-3.5 py-3 whitespace-nowrap font-mono font-bold text-[13px] text-[#0D1526]">
                  {q.points} pt
                </td>

                <td className="px-3.5 py-3 whitespace-nowrap text-[12.5px] text-[#475569]">
                  <span className="font-mono font-semibold text-[#0D1526]">{q.usedInExamsCount}</span> ujian
                </td>

                <td className="px-3.5 py-3 whitespace-nowrap">
                  <div className="td-acts">
                    <button
                      type="button"
                      onClick={() => setPreviewQuestion(q)}
                      className="btn ghost text-[12px] h-[28px] px-2.5 inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Pratinjau</span>
                    </button>

                    <Link
                      href={`/teacher/question-banks/${q.id}/edit`}
                      className="btn ghost text-[12px] h-[28px] px-2.5 inline-flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(q)}
                      className="btn ghost text-[12px] h-[28px] px-2 text-[#DC2626] hover:bg-[#FEF2F2]"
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

        {/* Petunjuk Penggunaan Bank Soal */}
        <div className="open">
          <b className="t">PETUNJUK REPOSITORI SOAL</b>
          Soal yang telah digunakan dalam paket ujian aktif ditandai dengan jumlah pemakaian demi menjaga integritas data evaluasi akademik.
        </div>

        {/* Modal Konfirmasi Hapus Soal */}
        <ModalDialog
          isOpen={deleteTarget !== null}
          onClose={() => setDeleteTarget(null)}
          title="Hapus Butir Soal?"
          actions={
            <>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteQuestion}
                className="btn danger"
              >
                Hapus Soal
              </button>
            </>
          }
        >
          <div className="space-y-2 text-[13px] text-[#334155]">
            <p>
              Apakah Anda yakin ingin menghapus butir soal ini dari Bank Soal?
            </p>
            {deleteTarget && (
              <div className="p-3 rounded-[6px] bg-[#F8FAFC] border border-[#CBD5E1] font-medium text-[#0D1526]">
                &ldquo;{deleteTarget.text}&rdquo;
              </div>
            )}
            {deleteTarget && deleteTarget.usedInExamsCount > 0 && (
              <p className="text-[12px] text-[#B45309] font-medium">
                Peringatan: Butir soal ini tercatat telah digunakan pada {deleteTarget.usedInExamsCount} paket ujian.
              </p>
            )}
          </div>
        </ModalDialog>

        {/* Modal Pratinjau Keterbacaan Soal (W08) */}
        <QuestionPreviewModal
          isOpen={previewQuestion !== null}
          onClose={() => setPreviewQuestion(null)}
          question={previewQuestion}
        />

        {/* Modal Unggah Berkas Soal Excel/CSV */}
        <ImportFromBankModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          attachedQuestionIds={[]}
          onImport={handleImportQuestions}
          initialTab="file"
        />
      </div>
    </AppShell>
  );
}
