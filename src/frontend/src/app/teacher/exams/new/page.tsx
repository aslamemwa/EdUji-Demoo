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
import {
  ArrowLeft,
  BookOpen,
  Eye,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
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
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [lateToleranceMinutes, setLateToleranceMinutes] = useState(15);
  const [shuffleQ, setShuffleQ] = useState(false);
  const [shuffleOpt, setShuffleOpt] = useState(false);

  // Attached Questions (awal kosong sesuai blankDraft prototype)
  const [attachedQuestions, setAttachedQuestions] = useState<QuestionItem[]>([]);

  // Modals & Feedback
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [errorList, setErrorList] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Muat data ujian jika editId disertakan (Lanjutkan Draf / Kelola Soal)
  useEffect(() => {
    if (editId) {
      const existing = getMockExamById(editId);
      if (existing) {
        setExamId(existing.id);
        setTitle(existing.title);
        setSubject(existing.subject);
        setSelectedClasses(existing.classes || []);
        setDurationMinutes(existing.durationMinutes || 60);
        setLateToleranceMinutes(existing.lateToleranceMinutes || 15);
        setShuffleQ(existing.settings?.shuffleQ ?? false);
        setShuffleOpt(existing.settings?.shuffleOpt ?? false);
        setAttachedQuestions(existing.questions || []);
      }
    } else {
      // Pastikan form baru bersih
      setExamId(null);
      setTitle('');
      setSubject('Matematika');
      setSelectedClasses([]);
      setDurationMinutes(60);
      setLateToleranceMinutes(15);
      setShuffleQ(false);
      setShuffleOpt(false);
      setAttachedQuestions([]);
    }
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
          const filled = (q.options || []).filter((o) => o.trim()).length;
          if (filled < 2) {
            errs.push(`${prefix}isi minimal dua pilihan jawaban.`);
          }
          if (
            q.correctOptionIndex === undefined ||
            !q.options ||
            !q.options[q.correctOptionIndex] ||
            !q.options[q.correctOptionIndex].trim()
          ) {
            errs.push(`${prefix}tentukan kunci jawaban yang pilihannya terisi.`);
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

  const handleSaveDraft = async () => {
    const errs = validateForm(false);
    if (errs.length > 0) {
      setErrorList(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrorList([]);

    let savedId = examId;
    try {
      if (examId) {
        await examsService.updateExam(examId, {
          title: title.trim(),
          subject,
          durationMinutes,
          lateToleranceMinutes,
          classes: selectedClasses,
        });
      } else {
        const created = await examsService.createExam({
          title: title.trim(),
          subject,
          durationMinutes,
          lateToleranceMinutes,
          classes: selectedClasses,
        });
        if (created?.id) savedId = created.id;
      }
    } catch (err) {
      console.warn('Backend exam draft creation failed or offline, saving to local mock fallback:', err);
    }

    const targetExamId = savedId || examId || `e${Date.now()}`;
    const accessMap: Record<string, { status: 'NOT_OPEN' }> = {};
    selectedClasses.forEach((c) => {
      accessMap[c] = { status: 'NOT_OPEN' };
    });

    const totalPts = attachedQuestions.reduce((acc, q) => acc + (q.points || 0), 0);

    const examData: ExamItem = {
      id: targetExamId,
      title: title.trim(),
      subject,
      prep: 'DRAFT',
      created: 'Hari ini',
      teacherName: 'Ustadz Ahmad Fauzi, S.Pd.',
      durationMinutes,
      lateToleranceMinutes,
      settings: {
        shuffleQ,
        shuffleOpt,
      },
      classes: selectedClasses,
      accessMap,
      questionsCount: attachedQuestions.length,
      totalPoints: totalPts,
      archived: false,
      questions: attachedQuestions,
    };

    if (examId) {
      updateMockExam(examId, examData);
    } else {
      addMockExam(examData);
    }

    showToast('Draf tersimpan. Akses siswa tetap tertutup.');
    setTimeout(() => {
      router.push('/teacher/exams');
    }, 1000);
  };

  const handlePublishClick = () => {
    const errs = validateForm(true);
    if (errs.length > 0) {
      setErrorList(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setErrorList([]);
    setIsPublishModalOpen(true);
  };

  const handleConfirmPublish = async () => {
    setIsPublishModalOpen(false);

    let savedId = examId;
    try {
      if (examId) {
        await examsService.updateExam(examId, {
          title: title.trim(),
          subject,
          durationMinutes,
          lateToleranceMinutes,
          classes: selectedClasses,
        });
        await examsService.updateStatus(examId, 'PUBLISHED');
      } else {
        const created = await examsService.createExam({
          title: title.trim(),
          subject,
          durationMinutes,
          lateToleranceMinutes,
          classes: selectedClasses,
        });
        if (created?.id) {
          savedId = created.id;
          if (attachedQuestions.length > 0) {
            for (let i = 0; i < attachedQuestions.length; i++) {
              const q = attachedQuestions[i];
              try {
                await examsService.addQuestionToExam(created.id, q.id, i + 1, q.points);
              } catch (e) {
                // ignore question attach error
              }
            }
          }
          await examsService.updateStatus(created.id, 'PUBLISHED');
        }
      }
    } catch (err) {
      console.warn('Backend exam publish failed or offline, saving to local mock fallback:', err);
    }

    const targetExamId = savedId || examId || `e${Date.now()}`;
    const accessMap: Record<string, { status: 'NOT_OPEN' }> = {};
    selectedClasses.forEach((c) => {
      accessMap[c] = { status: 'NOT_OPEN' };
    });

    const totalPts = attachedQuestions.reduce((acc, q) => acc + (q.points || 0), 0);

    const examData: ExamItem = {
      id: targetExamId,
      title: title.trim(),
      subject,
      prep: 'READY',
      created: 'Hari ini',
      teacherName: 'Ustadz Ahmad Fauzi, S.Pd.',
      durationMinutes,
      lateToleranceMinutes,
      settings: {
        shuffleQ,
        shuffleOpt,
      },
      classes: selectedClasses,
      accessMap,
      questionsCount: attachedQuestions.length,
      totalPoints: totalPts,
      archived: false,
      questions: attachedQuestions,
    };

    if (examId) {
      updateMockExam(examId, examData);
    } else {
      addMockExam(examData);
    }

    showToast('Ujian ditandai siap digunakan. Status akses semua kelas: Belum dibuka.');
    setTimeout(() => {
      router.push('/teacher/exams');
    }, 1000);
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
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/teacher/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <Link href="/teacher/exams" className="hover:text-[#0D1526]">Ujian &amp; Soal</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A] font-semibold">
                {examId ? 'Lanjutkan Draf Ujian' : 'Buat Ujian Baru (W10)'}
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              {examId ? 'Lanjutkan Draf Ujian' : 'Buat Ujian Baru'}
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Isi judul, tambahkan soal satu per satu, lalu simpan draf atau tandai siap digunakan <span className="sample-badge text-[10.5px] uppercase font-mono font-semibold px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">CONTOH VISUAL</span>
            </p>
          </div>

          <Link
            href="/teacher/exams"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] self-start sm:self-auto transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
            <span>← Kembali</span>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                className="w-full px-3 py-2 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
              <p className="text-[11.5px] text-[#64748B] mt-1">
                Judul ini menjadi nama ujian yang terlihat oleh Guru, Admin, dan siswa.
              </p>
            </div>

            <div>
              <label htmlFor="exSubject" className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Mata pelajaran
              </label>
              <select
                id="exSubject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium text-[#0D1526]"
              >
                {SUBJECT_OPTIONS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
              <p className="text-[11.5px] text-[#64748B] mt-1">
                Tersinkronisasi dengan 6 mata pelajaran resmi SDIT Al-Farih (W19).
              </p>
            </div>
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

          {/* Durasi & Toleransi Waktu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F1F5F9]">
            <div>
              <label htmlFor="exDuration" className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Alokasi durasi pengerjaan (menit)
              </label>
              <input
                id="exDuration"
                type="number"
                min={10}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 60)}
                className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] font-mono font-bold"
              />
              <p className="text-[11.5px] text-[#64748B] mt-1">
                Timer dihitung secara lokal di perangkat siswa saat siswa menekan Mulai Ujian (D-07).
              </p>
            </div>

            <div>
              <label htmlFor="exLate" className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Toleransi keterlambatan masuk (menit)
              </label>
              <input
                id="exLate"
                type="number"
                min={0}
                max={60}
                value={lateToleranceMinutes}
                onChange={(e) => setLateToleranceMinutes(parseInt(e.target.value) || 15)}
                className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] font-mono font-bold"
              />
              <p className="text-[11.5px] text-[#64748B] mt-1">
                Siswa yang masuk melebihi toleransi dicatat sebagai LATE tanpa memutus pengerjaan (D-43).
              </p>
            </div>
          </div>

          {/* Pengaturan Pengacakan Sesuai Prototype lines 916-918 */}
          <div className="pt-2 border-t border-[#F1F5F9] space-y-2">
            <div className="text-[12.5px] font-semibold text-[#0D1526] block">
              Pengaturan ujian
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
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

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsBankModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>+ Ambil dari Bank Soal</span>
              </button>

              <div className="inline-flex rounded-[6px] border border-[#CBD5E1] overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('pg')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border-r border-[#CBD5E1]"
                >
                  + Pilihan Ganda
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('es')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border-r border-[#CBD5E1]"
                >
                  + Esai
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('bs')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border-r border-[#CBD5E1]"
                >
                  + Benar/Salah
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('js')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155]"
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
            </div>
          )}
        </div>

        {/* Sticky Action Bar Bawah Sesuai Prototype line 924-925 */}
        <div className="sticky bottom-4 z-20 p-3.5 bg-white border border-[#CBD5E1] rounded-[8px] shadow-md flex items-center justify-between flex-wrap gap-3">
          <Link
            href="/teacher/exams"
            className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
          >
            Batal
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              Simpan draf
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <Eye className="w-4 h-4 text-[#64748B]" />
              <span>Pratinjau</span>
            </button>

            <button
              type="button"
              onClick={handlePublishClick}
              className="px-5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] shadow-xs transition-colors"
            >
              Tandai siap digunakan
            </button>
          </div>
        </div>

        {/* Security & Offline LAN Note Sesuai Prototype line 926 */}
        <p className="text-[12px] text-[#64748B] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>
            Kunci jawaban tetap di server dan tidak dikirim ke aplikasi siswa (D-39). Prototipe ini hanya menyimpan data di memori peramban.
          </span>
        </p>

        {/* Modal Ambil dari Bank Soal */}
        <ImportFromBankModal
          isOpen={isBankModalOpen}
          onClose={() => setIsBankModalOpen(false)}
          attachedQuestionIds={attachedQuestions.map((q) => q.id)}
          onImport={handleImportFromBank}
          defaultSubject={subject}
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

        {/* Modal Konfirmasi Tandai Siap Digunakan Sesuai Prototype lines 987-990 */}
        {isPublishModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsPublishModalOpen(false)}
            title="Tandai ujian siap digunakan?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                <b>{title.trim()}</b> ({summaryText}) akan muncul di daftar Admin untuk kelas: <b>{selectedClasses.join(', ')}</b>.
              </p>
              <div className="p-3 bg-[#FFFBEB] rounded-[6px] border border-[#FDE68A] text-[12px] text-[#B45309]">
                Tindakan ini <b>tidak membuka akses siswa</b>. Admin yang membuka akses per kelas (Baseline D-40 &amp; D-39).
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPublish}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Tandai siap digunakan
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
