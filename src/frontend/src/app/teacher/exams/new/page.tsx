'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { QuestionItem, QuestionType, QUESTION_TYPE_LABELS, SUBJECT_OPTIONS } from '@/types/question';
import { MOCK_QUESTIONS } from '@/lib/mock-questions';
import {
  ArrowLeft,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Eye,
  CheckCircle,
  AlertTriangle,
  Info,
  Sparkles,
} from 'lucide-react';

export default function NewExamPage() {
  const router = useRouter();
  const masterClasses = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

  // Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Matematika');
  const [selectedClasses, setSelectedClasses] = useState<string[]>(['4A']);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [lateToleranceMinutes, setLateToleranceMinutes] = useState(15);
  const [shuffleQ, setShuffleQ] = useState(true);
  const [shuffleOpt, setShuffleOpt] = useState(true);

  // Attached Questions
  const [attachedQuestions, setAttachedQuestions] = useState<QuestionItem[]>([
    MOCK_QUESTIONS[0], // q1 Matematika
    MOCK_QUESTIONS[4], // q5 Matematika
  ]);

  // Modals
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  // Selected questions from Bank modal
  const [bankSelectedIds, setBankSelectedIds] = useState<Record<string, boolean>>({});

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
  };

  const handleRemoveQuestion = (index: number) => {
    setAttachedQuestions(attachedQuestions.filter((_, i) => i !== index));
  };

  const handleImportFromBank = () => {
    const toAdd = MOCK_QUESTIONS.filter(
      (q) => bankSelectedIds[q.id] && !attachedQuestions.some((aq) => aq.id === q.id)
    );
    setAttachedQuestions([...attachedQuestions, ...toAdd]);
    setIsBankModalOpen(false);
    setBankSelectedIds({});
    showToast(`${toAdd.length} butir soal berhasil diimpor dari Bank Soal.`);
  };

  const handleAddDirectQuestion = (type: QuestionType) => {
    const newQ: QuestionItem = {
      id: `q-${Date.now()}`,
      type,
      subject,
      text: `Pertanyaan baru #${attachedQuestions.length + 1}...`,
      points: type === 'es' ? 10 : 5,
      required: true,
      options: type === 'pg' ? ['Pilihan A', 'Pilihan B', 'Pilihan C', 'Pilihan D'] : undefined,
      correctOptionIndex: type === 'pg' ? 0 : undefined,
      correctBool: type === 'bs' ? true : undefined,
      keys: type === 'js' ? ['Kunci baku'] : undefined,
      rubric: type === 'es' ? 'Pedoman rubrik esai...' : undefined,
      usedInExamsCount: 0,
    };
    setAttachedQuestions([...attachedQuestions, newQ]);
    showToast(`Butir soal (${QUESTION_TYPE_LABELS[type]}) ditambahkan.`);
  };

  const totalPoints = attachedQuestions.reduce((acc, q) => acc + (q.points || 0), 0);

  const handleSaveDraft = () => {
    if (!title.trim()) {
      setErrorMessage('Judul ujian tidak boleh kosong.');
      return;
    }
    setErrorMessage(null);
    showToast('Draf paket ujian berhasil disimpan (Akses siswa tetap tertutup).');
    setTimeout(() => router.push('/teacher/exams'), 1200);
  };

  const handlePublishConfirm = () => {
    if (!title.trim()) {
      setErrorMessage('Judul ujian tidak boleh kosong.');
      return;
    }
    if (selectedClasses.length === 0) {
      setErrorMessage('Pilih minimal satu kelas sasaran ujian.');
      return;
    }
    if (attachedQuestions.length === 0) {
      setErrorMessage('Tambahkan minimal satu butir soal ke dalam paket ujian.');
      return;
    }
    setErrorMessage(null);
    setIsPublishModalOpen(true);
  };

  const handlePublishDo = () => {
    setIsPublishModalOpen(false);
    showToast(`Ujian "${title}" ditandai siap digunakan. Menunggu Admin membuka akses.`);
    setTimeout(() => router.push('/teacher/exams'), 1200);
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/exams">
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
              <Link href="/teacher/exams" className="hover:text-[#0D1526]">Ujian &amp; Soal</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Buat Wadah Ujian (W12)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Pembuat &amp; Penjadwalan Wadah Ujian
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Atur judul, alokasi waktu, kelas sasaran, pengacakan, dan butir soal ujian (Baseline D-40).
            </p>
          </div>

          <Link
            href="/teacher/exams"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] self-start sm:self-auto transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Kembali ke Daftar Ujian</span>
          </Link>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-medium flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Panel 1: Konfigurasi Inti & Penjadwalan Ujian */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs space-y-4">
          <h2 className="text-[14.5px] font-bold text-[#0D1526] pb-2 border-b border-[#E3E8F0]">
            1. Informasi &amp; Parameter Ujian
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Judul Paket Ujian
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Mis. Penilaian Harian Matematika Bab Pecahan"
                className="w-full px-3 py-2 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
              />
              <span className="text-[11.5px] text-[#64748B] mt-1 block">
                Judul terlihat resmi oleh Guru, Admin, dan di layar awal aplikasi siswa.
              </span>
            </div>

            <div>
              <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Mata Pelajaran
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
              >
                {SUBJECT_OPTIONS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Rombel Sasaran */}
          <div>
            <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1.5">
              Target Rombongan Belajar (Kelas Sasaran)
            </label>
            <div className="flex flex-wrap gap-2.5">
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
            <span className="text-[11.5px] text-[#64748B] mt-1.5 block">
              Admin akan membuka akses ujian khusus untuk kelas-kelas sasaran yang dipilih di atas (D-40).
            </span>
          </div>

          {/* Durasi & Toleransi Waktu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F1F5F9]">
            <div>
              <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Alokasi Durasi Pengerjaan (Menit)
              </label>
              <input
                type="number"
                min={10}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 60)}
                className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] font-mono font-bold"
              />
              <span className="text-[11.5px] text-[#64748B] mt-1 block">
                Timer dihitung secara lokal di perangkat siswa saat siswa menekan Mulai Ujian (D-07).
              </span>
            </div>

            <div>
              <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
                Toleransi Keterlambatan Masuk (Menit)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={lateToleranceMinutes}
                onChange={(e) => setLateToleranceMinutes(parseInt(e.target.value) || 15)}
                className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] font-mono font-bold"
              />
              <span className="text-[11.5px] text-[#64748B] mt-1 block">
                Siswa yang masuk melebihi toleransi dicatat sebagai LATE tanpa memutus pengerjaan (D-43).
              </span>
            </div>
          </div>

          {/* Opsi Pengacakan */}
          <div className="pt-2 border-t border-[#F1F5F9] space-y-2">
            <label className="text-[12.5px] font-semibold text-[#0D1526] block">
              Pengaturan Pengacakan (Anti-Mencontek Offline)
            </label>
            <div className="flex flex-col sm:flex-row gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
                <input
                  type="checkbox"
                  checked={shuffleQ}
                  onChange={(e) => setShuffleQ(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                />
                <span>Acak urutan nomor butir soal</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
                <input
                  type="checkbox"
                  checked={shuffleOpt}
                  onChange={(e) => setShuffleOpt(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                />
                <span>Acak urutan pilihan jawaban (Pilihan Ganda)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Panel 2: Butir Soal Terlampir */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-2">
            <div>
              <h2 className="text-[14.5px] font-bold text-[#0D1526]">
                2. Daftar Butir Soal Ujian
              </h2>
              <p className="text-[12.5px] text-[#64748B]">
                Total: <span className="font-mono font-bold text-[#0D1526]">{attachedQuestions.length}</span> soal · Akumulasi skor: <span className="font-mono font-bold text-[#15803D]">{totalPoints}</span> poin
              </p>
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
                  + PG
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('bs')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border-r border-[#CBD5E1]"
                >
                  + B/S
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('js')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155] border-r border-[#CBD5E1]"
                >
                  + Isian
                </button>
                <button
                  type="button"
                  onClick={() => handleAddDirectQuestion('es')}
                  className="px-2.5 py-1.5 text-[12px] font-medium bg-white hover:bg-[#F8FAFC] text-[#334155]"
                >
                  + Esai
                </button>
              </div>
            </div>
          </div>

          {/* List Kartu Soal Terlampir */}
          {attachedQuestions.length === 0 ? (
            <div className="py-12 text-center text-[#64748B]">
              <p className="text-[13.5px]">Belum ada soal pada wadah ujian ini.</p>
              <p className="text-[12px] mt-1">Impor butir soal dari Bank Soal atau tambahkan butir soal baru langsung di atas.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attachedQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-[8px] border border-[#E3E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#0D1526] text-white flex items-center justify-center font-mono font-bold text-[12px] shrink-0">
                      {idx + 1}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#334155]">
                          {QUESTION_TYPE_LABELS[q.type]}
                        </span>
                        <span className="text-[11.5px] font-mono font-semibold text-[#15803D]">
                          {q.points} pt
                        </span>
                      </div>
                      <p className="text-[13px] text-[#0D1526] font-medium truncate">
                        {q.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveQuestion(idx, -1)}
                      className="p-1 rounded text-[#64748B] hover:bg-white disabled:opacity-30"
                      title="Geser ke atas"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === attachedQuestions.length - 1}
                      onClick={() => handleMoveQuestion(idx, 1)}
                      className="p-1 rounded text-[#64748B] hover:bg-white disabled:opacity-30"
                      title="Geser ke bawah"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(idx)}
                      className="p-1 rounded text-[#DC2626] hover:bg-[#FEF2F2]"
                      title="Hapus dari paket ujian"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Panel 3: Tombol Aksi Bawah */}
        <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] flex items-center justify-between flex-wrap gap-3">
          <Link
            href="/teacher/exams"
            className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
          >
            Batal
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
            >
              Simpan Draf
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
            >
              <Eye className="w-4 h-4 text-[#64748B]" />
              <span>Pratinjau</span>
            </button>

            <button
              type="button"
              onClick={handlePublishConfirm}
              className="px-5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] shadow-xs"
            >
              Tandai Siap Digunakan
            </button>
          </div>
        </div>

        {/* Modal Impor dari Bank Soal */}
        {isBankModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsBankModalOpen(false)}
            title="Pilih Butir Soal dari Repositori Bank Soal"
            maxWidth="max-w-3xl"
          >
            <div className="space-y-4">
              <p className="text-[12.5px] text-[#64748B]">
                Centang butir soal yang ingin dimasukkan ke dalam paket ujian ini. Butir soal yang sudah ada tidak akan diduplikasi.
              </p>

              <div className="max-h-96 overflow-y-auto divide-y divide-[#E3E8F0] border border-[#E3E8F0] rounded-[6px]">
                {MOCK_QUESTIONS.map((q) => {
                  const isChecked = !!bankSelectedIds[q.id];
                  const alreadyAttached = attachedQuestions.some((aq) => aq.id === q.id);
                  return (
                    <label
                      key={q.id}
                      className={`flex items-start gap-3 p-3 text-[13px] select-none transition-colors ${
                        alreadyAttached
                          ? 'bg-[#F8FAFC] opacity-50 cursor-not-allowed'
                          : isChecked
                          ? 'bg-[#EFF6FF] cursor-pointer'
                          : 'hover:bg-[#F8FAFC] cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={alreadyAttached}
                        checked={alreadyAttached || isChecked}
                        onChange={(e) =>
                          setBankSelectedIds({ ...bankSelectedIds, [q.id]: e.target.checked })
                        }
                        className="mt-1 w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-semibold text-[#0D1526]">{q.subject}</span>
                          <span className="text-[11px] px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1] text-[#334155]">
                            {QUESTION_TYPE_LABELS[q.type]}
                          </span>
                          <span className="text-[11.5px] font-mono font-bold text-[#15803D]">
                            {q.points} pt
                          </span>
                          {alreadyAttached && (
                            <span className="text-[11px] text-[#64748B] italic">
                              (Sudah terpasang di ujian)
                            </span>
                          )}
                        </div>
                        <p className="text-[#334155] line-clamp-2">{q.text}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBankModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleImportFromBank}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Impor ke Ujian
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Pratinjau Seluruh Ujian */}
        {isPreviewModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsPreviewModalOpen(false)}
            title={`Pratinjau Paket Ujian — ${title || '(Tanpa Judul)'}`}
            maxWidth="max-w-2xl"
          >
            <div className="space-y-4">
              <div className="p-3 bg-[#F8FAFC] rounded-[6px] border border-[#E2E8F0] text-[12.5px] text-[#64748B]">
                Simulasi keterbacaan pada perangkat siswa: <b>{attachedQuestions.length} Soal</b> · Alokasi: <b>{durationMinutes} Menit</b> · Pilihan Ganda &amp; Nomor Soal diacak per siswa.
              </div>

              <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-1">
                {attachedQuestions.map((q, i) => (
                  <div key={q.id} className="p-4 rounded-[8px] border border-[#E2E8F0] bg-white space-y-2">
                    <div className="flex items-center justify-between text-[12px] font-semibold text-[#64748B]">
                      <span>Soal #{i + 1} ({QUESTION_TYPE_LABELS[q.type]})</span>
                      <span className="font-mono text-[#0D1526]">{q.points} Poin</span>
                    </div>
                    <div className="text-[15px] font-medium text-[#0D1526] leading-relaxed">
                      {q.text}
                    </div>
                    {q.type === 'pg' && (
                      <div className="space-y-1.5 pt-1">
                        {(q.options || ['A', 'B', 'C', 'D']).map((opt, oi) => (
                          <div key={oi} className="p-2.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[13.5px] text-[#334155]">
                            {'ABCD'[oi]}. {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    {q.type === 'bs' && (
                      <div className="grid grid-cols-2 gap-2 pt-1 text-center font-semibold text-[13px]">
                        <div className="p-2 border rounded bg-[#F8FAFC]">Benar</div>
                        <div className="p-2 border rounded bg-[#F8FAFC]">Salah</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="px-4 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Tutup Pratinjau
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Konfirmasi Siap Digunakan (D-40) */}
        {isPublishModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsPublishModalOpen(false)}
            title="Tandai Ujian Siap Digunakan?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                Paket ujian <b>&ldquo;{title}&rdquo;</b> ({attachedQuestions.length} butir soal) akan ditandai siap dan dikirim ke daftar kontrol Admin untuk kelas:
              </p>
              <div className="p-2.5 bg-[#F8FAFC] rounded-[6px] border border-[#CBD5E1] font-semibold text-[#0D1526] text-[13px]">
                {selectedClasses.map((c) => `Kelas ${c}`).join(', ')}
              </div>
              <div className="p-3 bg-[#FFFBEB] rounded-[6px] border border-[#FDE68A] text-[12px] text-[#B45309]">
                <b>Pemberitahuan Sistem (Baseline D-40):</b> Tindakan ini <b>TIDAK</b> otomatis membuka akses ujian bagi siswa. Akses ujian dibuka secara terpusat oleh Admin Sekolah di portal Kontrol Akses Ujian.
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
                  onClick={handlePublishDo}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Ya, Tandai Siap Digunakan
                </button>
              </div>
            </div>
          </ModalDialog>
        )}
      </div>
    </AppShell>
  );
}
