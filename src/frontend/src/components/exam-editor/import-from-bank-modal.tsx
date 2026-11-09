'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { QuestionItem, QUESTION_TYPE_LABELS, SUBJECT_OPTIONS } from '@/types/question';
import { getMockQuestions } from '@/lib/mock-questions';
import { questionsService } from '@/lib/api/services/questions.service';
import { authService } from '@/lib/api/services/auth.service';
import { authStore } from '@/lib/api/auth-store';
import {
  downloadQuestionExcelTemplate,
  parseQuestionsFromFile,
  ParsedQuestionResult,
} from '@/lib/question-import';
import {
  Search,
  Filter,
  CheckCircle2,
  Upload,
  FileSpreadsheet,
  Download,
  AlertCircle,
  FileText,
  Loader2,
} from 'lucide-react';

interface ImportFromBankModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachedQuestionIds: string[];
  onImport: (selectedQuestions: QuestionItem[]) => void;
  defaultSubject?: string;
  initialTab?: 'bank' | 'file';
}

export function ImportFromBankModal({
  isOpen,
  onClose,
  attachedQuestionIds,
  onImport,
  defaultSubject,
  initialTab = 'bank',
}: ImportFromBankModalProps) {
  const [activeTab, setActiveTab] = useState<'bank' | 'file'>(initialTab);

  // Tab 1: Bank Soal state (Realtime dari Database PostgreSQL + Cache Lokal)
  const [bankQuestions, setBankQuestions] = useState<QuestionItem[]>(() => getMockQuestions());
  const [isLoadingBank, setIsLoadingBank] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>(defaultSubject || 'Semua');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    async function loadBankQuestions() {
      setIsLoadingBank(true);
      try {
        if (!authStore.getAccessToken()) {
          await authService.initSession().catch(() => {});
        }
        const data = await questionsService.getQuestions();
        const mockList = getMockQuestions();
        if (data && data.length > 0 && isMounted) {
          const mapped: QuestionItem[] = data.map((q: any) => ({
            id: q.id,
            subject: q.subject,
            type: (q.type?.toLowerCase() === 'multiple_choice' ? 'pg' :
                   q.type?.toLowerCase() === 'true_false' ? 'bs' :
                   q.type?.toLowerCase() === 'short_answer' ? 'js' :
                   q.type?.toLowerCase() === 'essay' ? 'es' : q.type?.toLowerCase() || 'pg') as any,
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

          const dbIds = new Set(mapped.map((m) => m.id));
          const extraMocks = mockList.filter((m) => !dbIds.has(m.id) && m.text.trim().length > 0);
          setBankQuestions([...mapped, ...extraMocks]);
        }
      } catch (err) {
        console.warn('Bank questions API unreachable, fallback to mock:', err);
      } finally {
        if (isMounted) setIsLoadingBank(false);
      }
    }
    loadBankQuestions();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  const allSubjectOptions = Array.from(
    new Set([
      ...SUBJECT_OPTIONS,
      ...bankQuestions.map((q) => q.subject).filter(Boolean),
    ])
  );

  // Tab 2: File Upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<ParsedQuestionResult | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const filteredQuestions = bankQuestions.filter((q) => {
    if (selectedSubject !== 'Semua' && q.subject !== selectedSubject) return false;
    if (searchQuery && !q.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const selectedCount = Object.keys(selectedIds).filter((id) => selectedIds[id]).length;

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDoImportBank = () => {
    const toImport = bankQuestions.filter(
      (q) => selectedIds[q.id] && !attachedQuestionIds.includes(q.id)
    );
    onImport(toImport);
    setSelectedIds({});
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setFileError(null);
    setIsParsing(true);

    try {
      const res = await parseQuestionsFromFile(file, defaultSubject || 'Matematika');
      setParsedResult(res);
      if (res.questions.length === 0 && res.errors.length > 0) {
        setFileError(res.errors[0]);
      }
    } catch (err: any) {
      setFileError(`Gagal membaca berkas: ${err.message}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleDoImportFile = () => {
    if (!parsedResult || parsedResult.questions.length === 0) return;
    onImport(parsedResult.questions);
    setParsedResult(null);
    setSelectedFileName(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Unggah & Impor Soal Ujian"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Navigation Tabs */}
        <div className="flex border-b border-[#E2E8F0] -mx-4 sm:-mx-5 px-4 sm:px-5 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`pb-2.5 text-[13px] font-semibold transition-all border-b-2 ${
              activeTab === 'bank'
                ? 'border-[#0D1526] text-[#0D1526]'
                : 'border-transparent text-[#64748B] hover:text-[#0D1526]'
            }`}
          >
            Pilih dari Bank Soal ({bankQuestions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('file')}
            className={`pb-2.5 text-[13px] font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'file'
                ? 'border-[#0D1526] text-[#0D1526]'
                : 'border-transparent text-[#64748B] hover:text-[#0D1526]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-[#15803D]" />
            <span>Unggah Berkas Excel / CSV</span>
          </button>
        </div>

        {/* TAB 1: BANK SOAL */}
        {activeTab === 'bank' && (
          <div className="space-y-4">
            <p className="text-[13px] text-[#475569]">
              Pilih butir soal dari repositori Bank Soal SDIT Al-Farih untuk disematkan ke dalam wadah ujian ini.
            </p>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari teks soal bank..."
                  className="w-full pl-9 pr-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#64748B]" />
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="px-2.5 py-1.5 text-[12.5px] border border-[#CBD5E1] rounded-[6px] bg-white font-medium text-[#0D1526] focus:outline-none focus:border-[#0D1526]"
                >
                  <option value="Semua">Semua Mata Pelajaran</option>
                  {allSubjectOptions.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* List of Questions */}
            <div className="max-h-80 overflow-y-auto divide-y divide-[#E3E8F0] border border-[#E3E8F0] rounded-[6px]">
              {isLoadingBank ? (
                <div className="p-8 text-center text-[#64748B] text-[13px] flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1D4ED8]" />
                  <span>Memuat butir soal dari Bank Soal...</span>
                </div>
              ) : filteredQuestions.length === 0 ? (
                <div className="p-8 text-center text-[#64748B] text-[13px]">
                  Tidak ada butir soal yang cocok dengan filter pencarian.
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  const isAttached = attachedQuestionIds.includes(q.id);
                  const isSelected = !!selectedIds[q.id];
                  const isArabic = /[\u0600-\u06FF]/.test(q.text);

                  return (
                    <label
                      key={q.id}
                      className={`flex items-start gap-3 p-3 text-[13px] transition-colors ${
                        isAttached
                          ? 'bg-[#F8FAFC] opacity-55 cursor-not-allowed select-none'
                          : isSelected
                          ? 'bg-[#F0FDF4] cursor-pointer'
                          : 'hover:bg-[#F8FAFC] cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={isAttached}
                        checked={isAttached || isSelected}
                        onChange={() => !isAttached && handleToggle(q.id)}
                        className="mt-1 w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1]"
                        aria-label={`Pilih butir soal ${q.id}`}
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-[#0D1526] text-[12.5px]">
                            {q.subject}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#334155]">
                            {QUESTION_TYPE_LABELS[q.type]}
                          </span>
                          <span className="text-[11.5px] font-mono font-bold text-[#15803D]">
                            {q.points} Poin
                          </span>
                          {isAttached && (
                            <span className="text-[11px] text-[#64748B] italic">
                              (Sudah terpasang di ujian ini)
                            </span>
                          )}
                        </div>
                        <p
                          dir={isArabic ? 'rtl' : 'ltr'}
                          className={`text-[#334155] line-clamp-2 ${
                            isArabic ? 'font-arabic text-right leading-relaxed text-[14px]' : ''
                          }`}
                        >
                          {q.text}
                        </p>
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            {/* Footer Bank Actions */}
            <div className="flex items-center justify-between pt-2">
              <div className="text-[12.5px] text-[#64748B]">
                {selectedCount > 0 ? (
                  <span className="font-medium text-[#0D1526]">
                    {selectedCount} soal baru dipilih
                  </span>
                ) : (
                  <span>Pilih soal yang ingin disematkan</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={selectedCount === 0}
                  onClick={handleDoImportBank}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
                  <span>Impor ke Ujian ({selectedCount})</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD BERKAS EXCEL / CSV */}
        {activeTab === 'file' && (
          <div className="space-y-4">
            {/* Download Template Banner */}
            <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[8px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[13px] font-bold text-[#166534] flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" />
                  <span>Format Resmi Excel SDIT Al-Farih</span>
                </div>
                <p className="text-[12px] text-[#15803D]">
                  Mendukung 4 tipe soal: Pilihan Ganda (PG), Benar/Salah (BS), Isian Singkat (JS), dan Uraian (ES).
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadQuestionExcelTemplate(defaultSubject || 'Ujian')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-[#166534] bg-white border border-[#86EFAC] rounded-[6px] hover:bg-[#DCFCE7] transition-colors shadow-2xs shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Format Template (.xlsx)</span>
              </button>
            </div>

            {/* Dropzone File Upload */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#CBD5E1] hover:border-[#0D1526] bg-[#F8FAFC] hover:bg-white rounded-[8px] p-6 text-center cursor-pointer transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-white border border-[#CBD5E1] flex items-center justify-center text-[#0D1526] shadow-2xs">
                  {isParsing ? (
                    <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
                  ) : (
                    <Upload className="w-5 h-5 text-[#0D1526]" />
                  )}
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-[#0D1526]">
                    {selectedFileName || 'Klik untuk memilih berkas Excel atau CSV'}
                  </p>
                  <p className="text-[12px] text-[#64748B] mt-0.5">
                    Format yang didukung: .xlsx, .xls, .csv (Maksimal 10 MB)
                  </p>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {fileError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] flex items-start gap-2 text-[12.5px] text-[#991B1B]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC2626]" />
                <span>{fileError}</span>
              </div>
            )}

            {/* Parsed Result Preview */}
            {parsedResult && parsedResult.questions.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-[13px] font-bold text-[#0D1526] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    <span>{parsedResult.questions.length} butir soal siap diimpor</span>
                  </div>
                  {parsedResult.errors.length > 0 && (
                    <span className="text-[11.5px] text-[#B45309] font-medium">
                      ({parsedResult.errors.length} baris diabaikan karena format tidak lengkap)
                    </span>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-[#E3E8F0] border border-[#E3E8F0] rounded-[6px] bg-white">
                  {parsedResult.questions.map((q, idx) => (
                    <div key={q.id || idx} className="p-3 text-[12.5px] space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#0D1526]">#{idx + 1}</span>
                        <span className="px-2 py-0.2 bg-[#F1F5F9] border border-[#CBD5E1] text-[11px] font-semibold rounded text-[#334155]">
                          {QUESTION_TYPE_LABELS[q.type]}
                        </span>
                        <span className="text-[11.5px] text-[#15803D] font-bold font-mono">
                          {q.points} Poin
                        </span>
                        <span className="text-[11.5px] text-[#64748B]">· {q.subject}</span>
                      </div>
                      <p className="text-[#1E293B] font-medium line-clamp-2">{q.text}</p>
                      {q.type === 'pg' && q.options && (
                        <div className="text-[11px] text-[#64748B] flex items-center gap-2 flex-wrap">
                          <span>Opsi: {q.options.join(' | ')}</span>
                          <span className="text-[#15803D] font-bold">
                            (Kunci: Opsi {String.fromCharCode(65 + (q.correctOptionIndex || 0))})
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer File Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!parsedResult || parsedResult.questions.length === 0}
                onClick={handleDoImportFile}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
                <span>
                  Masukkan {parsedResult?.questions.length || 0} Soal ke Ujian
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
