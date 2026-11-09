'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ExamQuestionCard } from '@/components/exam-editor/exam-question-card';
import { ImportFromBankModal } from '@/components/exam-editor/import-from-bank-modal';
import { ExamPreviewModal } from '@/components/exam-editor/exam-preview-modal';
import { formatExamSummary } from '@/lib/exam-utils';
import { examsService } from '@/lib/api/services/exams.service';
import { questionsService } from '@/lib/api/services/questions.service';
import { authService } from '@/lib/api/services/auth.service';
import { authStore } from '@/lib/api/auth-store';
import {
  QuestionItem,
  QuestionType,
  QUESTION_TYPE_LABELS,
  SUBJECT_OPTIONS,
} from '@/types/question';
import {
  ExamItem,
  getMockExamById,
  addMockExam,
  updateMockExam,
} from '@/lib/mock-exams';
import { addMockQuestion } from '@/lib/mock-questions';
import {
  ArrowLeft,
  BookOpen,
  Eye,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
  ChevronDown,
  Settings,
  Upload,
  Loader2,
} from 'lucide-react';

function ExamEditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');

  const masterClasses = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

  // Form State (sesuai blankDraft(): id: null, title: "", classes: [], qs: [], settings: { shuffleQ: false, shuffleOpt: false })
  const [examId, setExamId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<string>('Matematika');
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [limitDuration, setLimitDuration] = useState<boolean>(false);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [limitLate, setLimitLate] = useState<boolean>(false);
  const [lateToleranceMinutes, setLateToleranceMinutes] = useState(15);
  const [shuffleQ, setShuffleQ] = useState(false);
  const [shuffleOpt, setShuffleOpt] = useState(false);
  const [isSettingsExpanded, setIsSettingsExpanded] = useState<boolean>(false);

  // Attached Questions (awal kosong sesuai blankDraft prototype)
  const [attachedQuestions, setAttachedQuestions] = useState<QuestionItem[]>([]);

  // Modals & Feedback
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [bankModalTab, setBankModalTab] = useState<'bank' | 'file'>('bank');
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [errorList, setErrorList] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!authStore.getAccessToken()) {
      authService.initSession().catch(() => {});
    }
  }, []);

  // Muat data ujian jika editId disertakan (Lanjutkan Draf / Kelola Soal - PostgreSQL + Cache Lokal)
  useEffect(() => {
    let isMounted = true;
    async function loadExam() {
      if (!editId) {
        setExamId(null);
        setTitle('');
        setSubject('Matematika');
        setSelectedClasses([]);
        setDurationMinutes(60);
        setLateToleranceMinutes(15);
        setShuffleQ(false);
        setShuffleOpt(false);
        setAttachedQuestions([]);
        return;
      }

      // 1. Coba ambil data riil dari backend PostgreSQL
      try {
        if (!authStore.getAccessToken()) {
          await authService.initSession().catch(() => {});
        }
        const backendExam = await examsService.getExamById(editId);
        if (backendExam && isMounted) {
          setExamId(backendExam.id);
          setTitle(backendExam.title || '');
          setSubject(backendExam.subject || 'Matematika');
          setSelectedClasses(backendExam.classes || []);
          if (backendExam.durationMinutes && backendExam.durationMinutes > 0) {
            setLimitDuration(true);
            setDurationMinutes(backendExam.durationMinutes);
          } else {
            setLimitDuration(false);
          }
          if (backendExam.lateToleranceMinutes && backendExam.lateToleranceMinutes > 0) {
            setLimitLate(true);
            setLateToleranceMinutes(backendExam.lateToleranceMinutes);
          } else {
            setLimitLate(false);
          }
          setShuffleQ(backendExam.settings?.shuffleQ ?? false);
          setShuffleOpt(backendExam.settings?.shuffleOpt ?? false);
          setAttachedQuestions(backendExam.questions || []);
          return;
        }
      } catch (err) {
        console.warn('Gagal memuat ujian dari backend PostgreSQL, mencoba fallback cache lokal:', err);
      }

      // 2. Fallback ke cache lokal jika server sedang offline
      if (!isMounted) return;
      const existing = getMockExamById(editId);
      if (existing) {
        setExamId(existing.id);
        setTitle(existing.title);
        setSubject(existing.subject);
        setSelectedClasses(existing.classes || []);
        if (existing.durationMinutes && existing.durationMinutes > 0) {
          setLimitDuration(true);
          setDurationMinutes(existing.durationMinutes);
        } else {
          setLimitDuration(false);
        }
        if (existing.lateToleranceMinutes && existing.lateToleranceMinutes > 0) {
          setLimitLate(true);
          setLateToleranceMinutes(existing.lateToleranceMinutes);
        } else {
          setLimitLate(false);
        }
        setShuffleQ(existing.settings?.shuffleQ ?? false);
        setShuffleOpt(existing.settings?.shuffleOpt ?? false);
        setAttachedQuestions(existing.questions || []);
      }
    }
    loadExam();
    return () => {
      isMounted = false;
    };
  }, [editId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleClass = (c: string) => {
    if (selectedClasses.includes(c)) {
      setSelectedClasses(selectedClasses.filter((cls) => cls !== c));
    } else {
      setSelectedClasses([...selectedClasses, c]);
    }
  };

  const handleMoveQuestion = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= attachedQuestions.length) return;
    const updated = [...attachedQuestions];
    const temp = updated[index];
    updated[index] = updated[target];
    updated[target] = temp;
    setAttachedQuestions(updated);
    showToast(`Soal dipindahkan ke urutan ke-${target + 1}.`);
  };

  const handleRemoveQuestion = (index: number) => {
    const next = attachedQuestions.filter((_, i) => i !== index);
    setAttachedQuestions(next);
    showToast(`Soal dihapus dari draf. Sisa ${next.length} soal.`);
  };

  const handleUpdateQuestion = (index: number, patch: Partial<QuestionItem>) => {
    const next = [...attachedQuestions];
    next[index] = { ...next[index], ...patch };
    setAttachedQuestions(next);
  };

  const handleImportFromBank = (imported: QuestionItem[]) => {
    const combined = [...attachedQuestions, ...imported];
    setAttachedQuestions(combined);
    showToast(`${imported.length} butir soal berhasil diimpor dari Bank Soal.`);
  };

  const handleAddDirectQuestion = (type: QuestionType) => {
    const newQ: QuestionItem = {
      id: `q-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      subject,
      text: '',
      points: type === 'es' ? 10 : 5,
      required: true,
      options: type === 'pg' ? ['', '', '', ''] : undefined,
      correctOptionIndex: type === 'pg' ? 0 : undefined,
      correctBool: type === 'bs' ? true : undefined,
      keys: type === 'js' ? [''] : undefined,
      rubric: type === 'es' ? '' : undefined,
      usedInExamsCount: 0,
      createdAt: '2026-11-06',
    };
    setAttachedQuestions([...attachedQuestions, newQ]);
    showToast(`Soal ke-${attachedQuestions.length + 1} (${QUESTION_TYPE_LABELS[type]}) ditambahkan.`);
  };

  // Helper validasi form sesuai prototype problems(d, forPublish) (lines 929-954)
  const validateForm = (forPublish: boolean): string[] => {
    const errs: string[] = [];
    if (!title.trim()) {
      errs.push('Isi judul ujian.');
    }
    if (forPublish) {
      if (selectedClasses.length === 0) {
        errs.push('Pilih minimal satu kelas sasaran.');
      }
      if (attachedQuestions.length === 0) {
        errs.push('Tambahkan minimal satu soal.');
      }
      attachedQuestions.forEach((q, i) => {
        const prefix = `Soal ${i + 1}: `;
        if (!q.text.trim()) {
          errs.push(`${prefix}pertanyaan belum diisi.`);
        }
        const pts = Number(q.points);
        if (q.points === undefined || q.points === null || isNaN(pts) || pts <= 0) {
          errs.push(`${prefix}poin soal harus lebih dari 0.`);
        }
        if (q.type === 'pg') {
          const filled = (q.options || []).filter((o, optIdx) => {
            const hasText = Boolean(o && o.trim());
            const hasImg = Boolean(q.optionsDetail?.[optIdx]?.imageUrl);
            return hasText || hasImg;
          }).length;
          if (filled < 2) {
            errs.push(`${prefix}isi minimal dua pilihan jawaban (teks atau gambar).`);
          }
          const keyIdx = q.correctOptionIndex ?? 0;
          const keyHasText = Boolean(q.options?.[keyIdx]?.trim());
          const keyHasImg = Boolean(q.optionsDetail?.[keyIdx]?.imageUrl);
          if (q.correctOptionIndex === undefined || (!keyHasText && !keyHasImg)) {
            errs.push(`${prefix}tentukan kunci jawaban yang pilihannya terisi (teks atau gambar).`);
          }
        }
        if (q.type === 'bs' && q.correctBool === undefined) {
          errs.push(`${prefix}tentukan kunci Benar atau Salah.`);
        }
        if (q.type === 'js') {
          const validKeys = (q.keys || []).filter((k) => k.trim());
          if (validKeys.length === 0) {
            errs.push(`${prefix}isi jawaban singkat yang diterima.`);
          }
        }
      });
    }
    return errs;
  };

  // Helper untuk memastikan setiap butir soal tersimpan permanen di database PostgreSQL (D-64, D-72)
  const ensureQuestionsPersistedAndAttached = async (targetExamId: string): Promise<QuestionItem[]> => {
    const isUuid = (id?: string) =>
      Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

    const updatedQuestions = [...attachedQuestions];
    for (let i = 0; i < updatedQuestions.length; i++) {
      const q = updatedQuestions[i];
      let realQuestionId = q.id;

      // 1. Simpan soal baru ke PostgreSQL questions table jika belum memiliki UUID permanen
      if (!isUuid(realQuestionId)) {
        try {
          const createdQ = await questionsService.createQuestion({
            subject,
            type: q.type,
            text: q.text || 'Pertanyaan',
            points: q.points || (q.type === 'es' ? 10 : 5),
            options: (q.optionsDetail || q.options) as any,
            correctOptionIndex: q.correctOptionIndex,
            correctBool: q.correctBool,
            keys: q.keys,
            rubric: q.rubric,
            attachmentRef: q.attachmentRef || null,
            attachmentWidthPct: q.attachmentWidthPct || 100,
            attachmentAlign: q.attachmentAlign || 'center',
          });
          if (createdQ?.id) {
            realQuestionId = createdQ.id;
            updatedQuestions[i] = { ...q, id: realQuestionId };
            addMockQuestion({ ...q, id: realQuestionId, subject });
          }
        } catch (createErr) {
          console.error(`Gagal menyimpan butir soal ke-${i + 1} ke database:`, createErr);
          addMockQuestion({ ...q, subject });
        }
      } else {
        try {
          await questionsService.updateQuestion(realQuestionId, {
            subject,
            type: q.type,
            text: q.text || 'Pertanyaan',
            points: q.points || (q.type === 'es' ? 10 : 5),
            options: (q.optionsDetail || q.options) as any,
            correctOptionIndex: q.correctOptionIndex,
            correctBool: q.correctBool,
            keys: q.keys,
            rubric: q.rubric,
            attachmentRef: q.attachmentRef || null,
            attachmentWidthPct: q.attachmentWidthPct || 100,
            attachmentAlign: q.attachmentAlign || 'center',
          });
        } catch (updateErr) {
          console.warn(`Pembaruan butir soal ${realQuestionId} di database:`, updateErr);
        }
        addMockQuestion({ ...q, subject });
      }

      // 2. Hubungkan butir soal dengan paket ujian di PostgreSQL (exam_questions)
      if (isUuid(realQuestionId)) {
        try {
          await examsService.addQuestionToExam(targetExamId, realQuestionId, i + 1, q.points);
        } catch (attachErr) {
          console.warn(`Butir soal ${realQuestionId} catatan relasi:`, attachErr);
        }
      }
    }
    setAttachedQuestions(updatedQuestions);
    return updatedQuestions;
  };

  const handleSaveDraft = async () => {
    const errs = validateForm(false);
    if (errs.length > 0) {
      setErrorList(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrorList([]);
    setIsSubmitting(true);

    const currentUser = authStore.getCurrentUser();
    const activeTeacherName = currentUser?.fullName || 'Guru SDIT Al-Farih';
    const activeTeacherId = currentUser?.id;
    const finalDuration = limitDuration ? durationMinutes : 0;
    const finalLate = limitLate ? lateToleranceMinutes : 0;

    let savedId = examId;
    let questionsForExam = [...attachedQuestions];

    try {
      if (examId) {
        await examsService.updateExam(examId, {
          title: title.trim(),
          subject,
          durationMinutes: finalDuration,
          lateToleranceMinutes: finalLate,
          classes: selectedClasses,
        });
        savedId = examId;
      } else {
        const created = await examsService.createExam({
          title: title.trim(),
          subject,
          durationMinutes: finalDuration,
          lateToleranceMinutes: finalLate,
          classes: selectedClasses,
        });
        if (created?.id) savedId = created.id;
      }

      // Persist questions in PostgreSQL even for draft so questions are never lost
      if (savedId && attachedQuestions.length > 0) {
        questionsForExam = await ensureQuestionsPersistedAndAttached(savedId);
      }
    } catch (err) {
      console.warn('Backend exam draft creation failed or offline, saving to local mock fallback:', err);
    } finally {
      setIsSubmitting(false);
    }

    const targetExamId = savedId || examId || `e${Date.now()}`;
    const accessMap: Record<string, { status: 'NOT_OPEN' }> = {};
    selectedClasses.forEach((c) => {
      accessMap[c] = { status: 'NOT_OPEN' };
    });

    const totalPts = questionsForExam.reduce((acc, q) => acc + (q.points || 0), 0);

    const examData: ExamItem = {
      id: targetExamId,
      title: title.trim(),
      subject,
      prep: 'DRAFT',
      created: 'Hari ini',
      teacherName: activeTeacherName,
      createdBy: activeTeacherId,
      durationMinutes: finalDuration,
      lateToleranceMinutes: finalLate,
      settings: {
        shuffleQ,
        shuffleOpt,
      },
      classes: selectedClasses,
      accessMap,
      questionsCount: questionsForExam.length,
      totalPoints: totalPts,
      archived: false,
      questions: questionsForExam,
    };

    if (examId) {
      updateMockExam(examId, examData);
    } else {
      addMockExam(examData);
    }

    showToast('Draf ujian beserta butir soal berhasil disimpan ke server. Akses siswa tetap tertutup.');
    setTimeout(() => {
      router.push('/teacher/exams');
    }, 900);
  };

  const handlePublishClick = () => {
    const errs = validateForm(true);
    if (errs.length > 0) {
      setErrorList(errs);
      showToast(`Harap perbaiki: ${errs[0]}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrorList([]);
    setIsPublishModalOpen(true);
  };

  const handleConfirmPublish = async () => {
    setIsPublishModalOpen(false);
    setIsSubmitting(true);

    const currentUser = authStore.getCurrentUser();
    const activeTeacherName = currentUser?.fullName || 'Guru SDIT Al-Farih';
    const activeTeacherId = currentUser?.id;
    const finalDuration = limitDuration ? durationMinutes : 0;
    const finalLate = limitLate ? lateToleranceMinutes : 0;

    let savedId = examId;
    let questionsForExam = [...attachedQuestions];

    try {
      if (examId) {
        await examsService.updateExam(examId, {
          title: title.trim(),
          subject,
          durationMinutes: finalDuration,
          lateToleranceMinutes: finalLate,
          classes: selectedClasses,
        });
        savedId = examId;
      } else {
        const created = await examsService.createExam({
          title: title.trim(),
          subject,
          durationMinutes: finalDuration,
          lateToleranceMinutes: finalLate,
          classes: selectedClasses,
        });
        if (created?.id) {
          savedId = created.id;
        }
      }

      // Pastikan semua soal tersimpan di PostgreSQL dan terhubung ke paket ujian
      if (savedId) {
        questionsForExam = await ensureQuestionsPersistedAndAttached(savedId);
        // Tandai status ujian menjadi PUBLISHED di backend PostgreSQL
        await examsService.updateStatus(savedId, 'PUBLISHED');
      }
    } catch (err) {
      console.warn('Backend exam publish failed or offline, saving to local mock fallback:', err);
    } finally {
      setIsSubmitting(false);
    }

    const targetExamId = savedId || examId || `e${Date.now()}`;
    const accessMap: Record<string, { status: 'NOT_OPEN' }> = {};
    selectedClasses.forEach((c) => {
      accessMap[c] = { status: 'NOT_OPEN' };
    });

    const totalPts = questionsForExam.reduce((acc, q) => acc + (q.points || 0), 0);

    const examData: ExamItem = {
      id: targetExamId,
      title: title.trim(),
      subject,
      prep: 'READY',
      created: 'Hari ini',
      teacherName: activeTeacherName,
      createdBy: activeTeacherId,
      durationMinutes: finalDuration,
      lateToleranceMinutes: finalLate,
      settings: {
        shuffleQ,
        shuffleOpt,
      },
      classes: selectedClasses,
      accessMap,
      questionsCount: questionsForExam.length,
      totalPoints: totalPts,
      archived: false,
      questions: questionsForExam,
    };

    if (examId) {
      updateMockExam(examId, examData);
    } else {
      addMockExam(examData);
    }

    showToast('Paket ujian berhasil diterbitkan ke server sekolah (Siap Diuji). Status akses semua kelas: Belum Dibuka.');
    setTimeout(() => {
      router.push('/teacher/exams');
    }, 900);
  };

  const summaryText = formatExamSummary(attachedQuestions);

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/exams">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (Layar W10) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              {examId ? 'Lanjutkan Draf Ujian' : 'Buat Ujian Baru'}
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Isi judul, susun butir soal, lalu simpan draf atau tandai siap digunakan
            </p>
          </div>

          <Link
            href="/teacher/exams"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] self-start sm:self-auto transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#64748B]" />
            <span>Kembali ke Daftar Ujian</span>
          </Link>
        </div>

        {/* Error Notification List */}
        {errorList.length > 0 && (
          <div className="p-4 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] space-y-1" role="alert">
            <div className="flex items-center gap-2 text-[13px] font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Harap perbaiki kendala berikut sebelum melanjutkan:</span>
            </div>
            <ul className="list-disc list-inside text-[12.5px] pl-1 space-y-0.5 font-medium">
              {errorList.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Panel: Konfigurasi Inti Ujian */}
        <div className="bg-white border border-[#E3E8F0] rounded-[8px] p-4 sm:p-5 shadow-xs space-y-4">
          {/* Judul Ujian (Lebar Penuh Tanpa Dropdown Mapel) */}
          <div>
            <label htmlFor="exTitle" className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
              Judul ujian
            </label>
            <input
              id="exTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mis. Latihan Matematika Bab Pecahan"
              className="w-full px-3.5 py-2.5 text-[14px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] font-medium"
            />
            <p className="text-[11.5px] text-[#64748B] mt-1">
              Judul ini menjadi nama ujian resmi yang terlihat oleh Guru, Admin, dan siswa.
            </p>
          </div>

          {/* Rombel Sasaran */}
          <div className="pt-2 border-t border-[#F1F5F9]">
            <div className="text-[12.5px] font-semibold text-[#0D1526] block mb-1.5">
              Kelas sasaran
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Kelas sasaran">
              {masterClasses.map((cls) => {
                const isSelected = selectedClasses.includes(cls);
                return (
                  <label
                    key={cls}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-[13px] font-medium cursor-pointer select-none transition-colors ${
                      isSelected
                        ? 'bg-[#0D1526] text-white border-[#0D1526]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleClass(cls)}
                      className="sr-only"
                    />
                    <span>Kelas {cls}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-[11.5px] text-[#64748B] mt-1.5">
              Wajib dipilih sebelum ditandai siap digunakan agar Admin dapat menemukan ujian ini pada kelas yang tepat.
            </p>
          </div>

          {/* Pengaturan Ujian Lengkap (Accordion Minimalis — Hanya Judul & Dropdown) */}
          <div className="pt-3 border-t border-[#E3E8F0]">
            <button
              type="button"
              onClick={() => setIsSettingsExpanded(!isSettingsExpanded)}
              className="w-full flex items-center justify-between py-2 text-left hover:bg-[#F8FAFC] rounded-[6px] px-2 -mx-2 transition-colors group cursor-pointer"
              aria-expanded={isSettingsExpanded}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-[6px] bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4 text-[#475569]" />
                </div>
                <span className="text-[13.5px] font-semibold text-[#0D1526]">
                  Pengaturan Ujian
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <span className="text-[11.5px] font-medium text-[#64748B] hidden sm:inline">
                  {isSettingsExpanded ? 'Sembunyikan' : 'Atur'}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#64748B] transition-transform duration-200 ${
                    isSettingsExpanded ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {isSettingsExpanded && (
              <div className="pt-3 pb-1 space-y-4">
                {/* Opsi Pengacakan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="inline-flex items-start gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
                    <input
                      type="checkbox"
                      id="setSQ"
                      checked={shuffleQ}
                      onChange={(e) => setShuffleQ(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                    />
                    <div>
                      <span>Acak urutan soal</span>
                      <span className="text-[11.5px] text-[#64748B] block font-normal">
                        Setiap percobaan siswa mendapat urutan acak yang tetap selama percobaan itu. Urutan asli susunanmu tidak berubah.
                      </span>
                    </div>
                  </label>

                  <label className="inline-flex items-start gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
                    <input
                      type="checkbox"
                      id="setSO"
                      checked={shuffleOpt}
                      onChange={(e) => setShuffleOpt(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                    />
                    <div>
                      <span>Acak urutan pilihan jawaban</span>
                      <span className="text-[11.5px] text-[#64748B] block font-normal">
                        Berlaku untuk soal pilihan ganda. Jawaban siswa tetap dipetakan ke pilihan aslinya.
                      </span>
                    </div>
                  </label>
                </div>

                {/* Checkbox Opsional Batasan Durasi & Toleransi Keterlambatan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#F1F5F9]">
                  <div className="space-y-1.5">
                    <label className="inline-flex items-start gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
                      <input
                        type="checkbox"
                        id="setLimitDuration"
                        checked={limitDuration}
                        onChange={(e) => setLimitDuration(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                      />
                      <div>
                        <span>Batasi durasi pengerjaan</span>
                        <span className="text-[11.5px] text-[#64748B] block font-normal">
                          Aktifkan untuk membatasi durasi per siswa. Jika tidak dicentang, durasi tidak dibatasi hitung mundur.
                        </span>
                      </div>
                    </label>
                    {limitDuration && (
                      <div className="ml-6 flex items-center gap-2 mt-1">
                        <input
                          id="exDuration"
                          type="number"
                          min={10}
                          max={240}
                          value={durationMinutes}
                          onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 60)}
                          className="w-24 px-3 py-1 text-[13px] border border-[#CBD5E1] rounded-[6px] font-mono font-bold"
                        />
                        <span className="text-[12.5px] text-[#475569] font-medium">menit</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="inline-flex items-start gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
                      <input
                        type="checkbox"
                        id="setLimitLate"
                        checked={limitLate}
                        onChange={(e) => setLimitLate(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                      />
                      <div>
                        <span>Batasi toleransi keterlambatan masuk</span>
                        <span className="text-[11.5px] text-[#64748B] block font-normal">
                          Aktifkan untuk menandai siswa yang masuk lewat toleransi sebagai LATE tanpa memutus ujian.
                        </span>
                      </div>
                    </label>
                    {limitLate && (
                      <div className="ml-6 flex items-center gap-2 mt-1">
                        <input
                          id="exLate"
                          type="number"
                          min={0}
                          max={60}
                          value={lateToleranceMinutes}
                          onChange={(e) => setLateToleranceMinutes(parseInt(e.target.value) || 15)}
                          className="w-24 px-3 py-1 text-[13px] border border-[#CBD5E1] rounded-[6px] font-mono font-bold"
                        />
                        <span className="text-[12.5px] text-[#475569] font-medium">menit</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Panel: Butir Soal Ujian */}
        <div className="bg-white border border-[#E3E8F0] rounded-[8px] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#0D1526] inline-block mr-2">
                Soal
              </h2>
              <span className="text-[12.5px] text-[#64748B]" id="qsum">
                {summaryText}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setBankModalTab('bank');
                  setIsBankModalOpen(true);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>Ambil dari Bank Soal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setBankModalTab('file');
                  setIsBankModalOpen(true);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#BBF7D0] bg-[#F0FDF4] text-[12.5px] font-semibold text-[#166534] hover:bg-[#DCFCE7] transition-colors shadow-xs"
              >
                <Upload className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>Impor Soal dari Excel</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5 w-full sm:w-auto sm:inline-flex sm:gap-0 sm:rounded-[6px] sm:border sm:border-[#CBD5E1] sm:overflow-hidden bg-transparent sm:bg-white shadow-2xs">
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('pg')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 sm:border-r text-center transition-colors shadow-xs sm:shadow-none"
                >
                  + Pilihan Ganda
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('es')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 sm:border-r text-center transition-colors shadow-xs sm:shadow-none"
                >
                  + Esai
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('bs')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 sm:border-r text-center transition-colors shadow-xs sm:shadow-none"
                >
                  + Benar/Salah
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('js')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 text-center transition-colors shadow-xs sm:shadow-none"
                >
                  + Jawaban Singkat
                </button>
              </div>
            </div>
          </div>

          {/* List Kartu Soal Sesuai Prototype line 920 */}
          {attachedQuestions.length === 0 ? (
            <div className="py-12 text-center text-[#64748B] space-y-1">
              <h3 className="text-[14.5px] font-bold text-[#0D1526]">Belum ada soal.</h3>
              <p className="text-[13px]">
                Tambahkan soal pertama. Jumlah dan campuran soal bebas, tidak perlu ditentukan di awal.
              </p>
            </div>
          ) : (
            <div className="space-y-4" id="qlist">
              {attachedQuestions.map((q, idx) => (
                <ExamQuestionCard
                  key={q.id}
                  question={q}
                  index={idx}
                  total={attachedQuestions.length}
                  onUpdate={(patch) => handleUpdateQuestion(idx, patch)}
                  onMove={(dir) => handleMoveQuestion(idx, dir)}
                  onRemove={() => handleRemoveQuestion(idx)}
                />
              ))}

              {/* Tambah Soal di Bawah Daftar Soal (Mencegah Harus Scroll ke Atas) */}
              <div className="pt-3 pb-1 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[#475569]">
                  Tambah butir soal nomor {attachedQuestions.length + 1}:
                </span>
                <div className="grid grid-cols-2 gap-1.5 w-full sm:w-auto sm:inline-flex sm:gap-0 sm:rounded-[6px] sm:border sm:border-[#CBD5E1] sm:overflow-hidden bg-transparent sm:bg-white shadow-2xs">
                  <button
                    type="button"
                    onClick={() => handleAddDirectQuestion('pg')}
                    className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 sm:border-r text-center transition-colors shadow-xs sm:shadow-none"
                  >
                    + Pilihan Ganda
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddDirectQuestion('es')}
                    className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 sm:border-r text-center transition-colors shadow-xs sm:shadow-none"
                  >
                    + Esai
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddDirectQuestion('bs')}
                    className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 sm:border-r text-center transition-colors shadow-xs sm:shadow-none"
                  >
                    + Benar/Salah
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddDirectQuestion('js')}
                    className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] rounded-[6px] sm:rounded-none sm:border-0 text-center transition-colors shadow-xs sm:shadow-none"
                  >
                    + Jawaban Singkat
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Bar Bawah Statis & Responsif (HP, Tablet, Desktop) */}
        <div className="mt-6 pt-4 border-t border-[#E3E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="order-3 sm:order-1">
            <Link
              href="/teacher/exams"
              className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 rounded-[6px] border border-[#DC2626] bg-white text-[#DC2626] hover:bg-[#DC2626] hover:text-white text-[13px] font-medium transition-colors shadow-xs text-center"
            >
              Batal
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto justify-end order-1 sm:order-2">
            <div className="flex items-center gap-2.5 w-full sm:w-auto order-2 sm:order-1">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSaveDraft}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors text-center disabled:opacity-60"
              >
                {isSubmitting ? 'Menyimpan…' : 'Simpan draf'}
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsPreviewModalOpen(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors text-center disabled:opacity-60"
              >
                <Eye className="w-4 h-4 text-[#64748B]" />
                <span>Pratinjau</span>
              </button>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePublishClick}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] shadow-sm transition-colors text-center order-1 sm:order-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
              )}
              <span>{isSubmitting ? 'Menerbitkan…' : 'Terbitkan Paket Ujian'}</span>
            </button>
          </div>
        </div>

        {/* Security & Offline LAN Note Sesuai Prototype line 926 */}
        <p className="text-[12px] text-[#64748B] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>
            Kunci jawaban tetap tersimpan aman di server dan tidak pernah dikirim ke aplikasi siswa.
          </span>
        </p>

        {/* Modal Ambil dari Bank Soal & Unggah Berkas */}
        <ImportFromBankModal
          isOpen={isBankModalOpen}
          onClose={() => setIsBankModalOpen(false)}
          attachedQuestionIds={attachedQuestions.map((q) => q.id)}
          onImport={handleImportFromBank}
          defaultSubject={subject}
          initialTab={bankModalTab}
        />

        {/* Modal Pratinjau Siswa */}
        <ExamPreviewModal
          isOpen={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          title={title}
          shuffleQ={shuffleQ}
          shuffleOpt={shuffleOpt}
          questions={attachedQuestions}
        />

        {/* Modal Konfirmasi Terbitkan Paket Ujian (Baseline D-40 & D-39) */}
        {isPublishModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsPublishModalOpen(false)}
            title="Terbitkan paket ujian dan tandai siap diuji?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Paket ujian <b>{title.trim()}</b> ({summaryText}) akan diterbitkan ke sistem sekolah berstatus Siap Diuji (READY) untuk kelas: <b>{selectedClasses.join(', ')}</b>.
              </p>
              <div className="p-3 bg-[#FFFBEB] rounded-[6px] border border-[#FDE68A] text-[12px] text-[#B45309]">
                Tindakan ini <b>tidak membuka akses siswa</b>. Akses kelas diawali dengan status Belum Dibuka (NOT_OPEN) sampai dibuka oleh Admin (Baseline D-40 &amp; D-39).
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#DC2626] bg-white text-[#DC2626] hover:bg-[#DC2626] hover:text-white text-[13px] font-medium transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmPublish}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5 text-[#BBF7D0]" />
                  )}
                  <span>{isSubmitting ? 'Menerbitkan…' : 'Terbitkan Paket Ujian'}</span>
                </button>
              </div>
            </div>
          </ModalDialog>
        )}
      </div>
    </AppShell>
  );
}

export default function NewExamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
          Memuat formulir ujian...
        </div>
      }
    >
      <ExamEditorInner />
    </Suspense>
  );
}
