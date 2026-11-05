'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  GradingItem,
  INITIAL_GRADING_ITEMS,
  GradingHistoryEntry,
} from '@/lib/mock-grading';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Check,
  AlertCircle,
  RotateCcw,
  Sparkles,
  BookOpen,
  MessageSquare,
  HelpCircle,
  Clock,
} from 'lucide-react';

export default function TeacherGradingPage() {
  const router = useRouter();

  // State antrean grading
  const [items, setItems] = useState<GradingItem[]>(INITIAL_GRADING_ITEMS);
  const [curId, setCurId] = useState<string>('g1');
  const [qFilter, setQFilter] = useState<'ALL' | 'NEEDS_REVIEW' | 'DONE'>('ALL');
  const [lastSaved, setLastSaved] = useState<GradingItem | null>(null);
  const [history, setHistory] = useState<GradingHistoryEntry[]>([]);

  // Input form state
  const [scoreInput, setScoreInput] = useState<number | ''>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filtered queue
  const pendItems = items.filter((x) => x.status === 'NEEDS_REVIEW');
  const doneItems = items.filter((x) => x.status === 'DONE');

  // Ambil item yang sedang aktif
  const curItem = items.find((x) => x.id === curId) || items[0] || null;
  const curIndex = items.findIndex((x) => x.id === curItem?.id);

  // Sync input form ketika curItem berubah
  useEffect(() => {
    if (curItem) {
      setScoreInput(curItem.score !== null ? curItem.score : '');
      setNoteInput(curItem.note || '');
      setErrorMessage(null);
    }
  }, [curItem]);

  const filteredQueue = items.filter((x) => {
    if (qFilter === 'ALL') return true;
    if (x.id === curId) return true;
    return x.status === qFilter;
  });

  const handlePick = (id: string) => {
    setCurId(id);
    setLastSaved(null);
  };

  const handleNav = (dir: -1 | 1) => {
    if (!curItem) return;
    const nextIdx = curIndex + dir;
    if (nextIdx >= 0 && nextIdx < items.length) {
      setCurId(items[nextIdx].id);
      setLastSaved(null);
    }
  };

  const handleQuickScore = (val: number) => {
    setScoreInput(val);
  };

  const handleSave = (andNext: boolean) => {
    if (!curItem) return;

    if (scoreInput === '' || isNaN(Number(scoreInput))) {
      setErrorMessage('Masukkan nilai angka yang valid antara 0 sampai ' + curItem.max);
      return;
    }

    const numericScore = Number(scoreInput);
    if (numericScore < 0 || numericScore > curItem.max) {
      setErrorMessage(`Nilai harus di antara 0 sampai ${curItem.max} poin.`);
      return;
    }

    setErrorMessage(null);

    const updatedItem: GradingItem = {
      ...curItem,
      score: numericScore,
      note: noteInput.trim(),
      status: 'DONE',
    };

    const newItems = items.map((x) => (x.id === curItem.id ? updatedItem : x));
    setItems(newItems);
    setLastSaved(updatedItem);

    // Record audit history
    const historyEntry: GradingHistoryEntry = {
      id: 'h-' + Date.now(),
      student: curItem.student,
      qNo: curItem.qNo,
      qTypeLabel: curItem.qTypeLabel,
      score: numericScore,
      max: curItem.max,
      note: noteInput.trim(),
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    setHistory([historyEntry, ...history]);

    // Simpan ke localStorage agar sinkron dengan halaman /teacher/results
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_grading_items', JSON.stringify(newItems));
      } catch (e) {
        // ignore
      }
    }

    if (andNext) {
      const remainingPending = newItems.filter(
        (x) => x.status === 'NEEDS_REVIEW' && x.id !== curItem.id
      );
      if (remainingPending.length > 0) {
        setCurId(remainingPending[0].id);
      } else {
        setCurId('__ALL_DONE__');
      }
    }
  };

  const handleNextPending = () => {
    const remainingPending = items.filter((x) => x.status === 'NEEDS_REVIEW');
    if (remainingPending.length > 0) {
      setCurId(remainingPending[0].id);
      setLastSaved(null);
    } else {
      setCurId('__ALL_DONE__');
    }
  };

  const handleResetDemo = () => {
    setItems(INITIAL_GRADING_ITEMS);
    setCurId('g1');
    setLastSaved(null);
    setHistory([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('eduji_grading_items');
    }
  };

  // TAMPILAN SEMUA SELESAI
  if (curId === '__ALL_DONE__' || (pendItems.length === 0 && curItem === null)) {
    return (
      <AppShell initialRole="teacher" currentPath="/teacher/grading">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase">
                  Layar W14
                </span>
                <span className="text-[12px] text-[#64748B]">
                  Pemeriksaan Jawaban Manual
                </span>
              </div>
              <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
                Semua Pemeriksaan Telah Selesai
              </h1>
              <p className="text-[13px] text-[#64748B]">
                Ulangan IPAS Siklus Air · Kelas 5A · Penguji: Ustadzah Fatimah, S.Pd.
              </p>
            </div>
            <Link
              href="/teacher/results"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors"
            >
              <span>Lihat Rekap Nilai Akhir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Celebration Box */}
          <div className="p-8 text-center bg-white border border-[#CBD5E1] rounded-[8px] max-w-2xl mx-auto space-y-4 shadow-sm">
            <div className="w-14 h-14 bg-[#DCFCE7] text-[#16A34A] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#0D1526]">
                Semua jawaban manual pada ujian ini telah dinilai!
              </h2>
              <p className="text-[13px] text-[#64748B] mt-1.5 leading-relaxed">
                Seluruh 8 jawaban isian singkat dan uraian/esai kini berstatus <b>Selesai Dinilai</b>.
                Nilai akhir seluruh siswa kelas 5A telah diperbarui secara otomatis dan siap dipublikasikan
                atau diekspor ke format resmi SDIT Al-Farih.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <Link
                href="/teacher/results"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#16A34A] rounded-[6px] hover:bg-[#15803D] transition-colors shadow-sm"
              >
                <span>Buka Rekap Nilai & Ekspor Excel (W15)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[6px] hover:bg-[#F8FAFC] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi Demo Penilaian</span>
              </button>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/grading">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase">
                Layar W14
              </span>
              <span className="text-[12px] text-[#64748B]">
                Pemeriksaan Jawaban Manual
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Pemeriksaan Jawaban Manual Guru
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Memeriksa jawaban <b className="text-[#0D1526] font-mono">{curIndex + 1}</b> dari{' '}
              <b className="text-[#0D1526] font-mono">{items.length}</b> · Kelas 5A · Ulangan IPAS Siklus Air
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/teacher/results"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Rekap Nilai</span>
            </Link>

            <button
              type="button"
              onClick={() => handleNav(-1)}
              disabled={curIndex <= 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav(1)}
              disabled={curIndex >= items.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Berikutnya</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Summary Metric Strip */}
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
              Sudah Mengirim
            </div>
            <div className="text-[14px] font-bold text-[#0D1526] mt-0.5">
              3 <span className="text-[12px] font-normal text-[#64748B]">siswa</span>
            </div>
            <div className="text-[11px] text-[#16A34A] font-medium">Lembar jawaban masuk</div>
          </div>

          <div
            className={`p-3 rounded-[6px] border ${
              pendItems.length > 0
                ? 'bg-[#FEF3C7] border-[#FDE68A]'
                : 'bg-white border-[#CBD5E1]'
            }`}
          >
            <div className="text-[11px] font-semibold text-[#92400E] uppercase tracking-wide">
              Perlu Diperiksa
            </div>
            <div className="text-[14px] font-bold text-[#B45309] mt-0.5">
              {pendItems.length} <span className="text-[12px] font-normal text-[#92400E]">jawaban</span>
            </div>
            <div className="text-[11px] text-[#92400E]">
              {pendItems.length > 0 ? 'Menunggu keputusan guru' : 'Semua telah dinilai'}
            </div>
          </div>

          <div
            className={`p-3 rounded-[6px] border ${
              doneItems.length > 0
                ? 'bg-[#DCFCE7] border-[#BBF7D0]'
                : 'bg-white border-[#CBD5E1]'
            }`}
          >
            <div className="text-[11px] font-semibold text-[#166534] uppercase tracking-wide">
              Selesai Dinilai
            </div>
            <div className="text-[14px] font-bold text-[#15803D] mt-0.5">
              {doneItems.length} <span className="text-[12px] font-normal text-[#166534]">jawaban</span>
            </div>
            <div className="text-[11px] text-[#15803D]">Telah diberi nilai</div>
          </div>
        </div>

        {/* Antrean Pekerjaan: Jawaban mana yang harus saya periksa sekarang? */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-bold text-[#0D1526]">
                Jawaban mana yang harus saya periksa sekarang?
              </h2>
              <p className="text-[12px] text-[#64748B]">
                Klik kartu di bawah untuk memilih jawaban siswa yang ingin diperiksa atau dinilai.
              </p>
            </div>

            {/* Filter chips */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setQFilter('ALL')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] transition-colors ${
                  qFilter === 'ALL'
                    ? 'bg-[#0D1526] text-white'
                    : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                }`}
              >
                Semua ({items.length})
              </button>
              <button
                type="button"
                onClick={() => setQFilter('NEEDS_REVIEW')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] transition-colors ${
                  qFilter === 'NEEDS_REVIEW'
                    ? 'bg-[#D97706] text-white'
                    : 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
                }`}
              >
                Perlu diperiksa ({pendItems.length})
              </button>
              <button
                type="button"
                onClick={() => setQFilter('DONE')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] transition-colors ${
                  qFilter === 'DONE'
                    ? 'bg-[#16A34A] text-white'
                    : 'bg-[#DCFCE7] text-[#166534] hover:bg-[#BBF7D0]'
                }`}
              >
                Selesai dinilai ({doneItems.length})
              </button>
            </div>
          </div>

          {/* Cards Queue List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1">
            {filteredQueue.map((it) => {
              const isCur = it.id === curItem?.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => handlePick(it.id)}
                  className={`text-left p-2.5 rounded-[6px] border transition-all ${
                    isCur
                      ? 'bg-[#EFF6FF] border-[#2563EB] shadow-sm ring-1 ring-[#2563EB]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white hover:border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[12px] font-bold text-[#0D1526] truncate">
                      {it.student}
                    </span>
                    <span className="text-[10px] font-mono font-semibold px-1 py-0.2 bg-[#E2E8F0] text-[#334155] rounded">
                      {it.cls}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] mb-1.5">
                    Soal {it.qNo} · {it.qTypeLabel} (Maks {it.max})
                  </div>
                  <div>
                    {it.status === 'DONE' ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#166534] bg-[#DCFCE7] px-1.5 py-0.5 rounded">
                        <Check className="w-3 h-3" />
                        <span>Selesai ({it.score}/{it.max})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#92400E] bg-[#FEF3C7] px-1.5 py-0.5 rounded">
                        <FileSearch className="w-3 h-3" />
                        <span>Perlu diperiksa</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved Banner */}
        {lastSaved && (
          <div className="flex flex-wrap items-center justify-between p-3 bg-[#DCFCE7] border border-[#BBF7D0] rounded-[6px] gap-2">
            <div className="flex items-center gap-2 text-[13px] text-[#166534]">
              <CheckCircle2 className="w-5 h-5 text-[#16A34A] flex-shrink-0" />
              <span>
                Nilai <b>{lastSaved.score} / {lastSaved.max} poin</b> untuk{' '}
                <b>{lastSaved.student} (Soal {lastSaved.qNo})</b> berhasil disimpan di memori.
              </span>
            </div>
            <div>
              {pendItems.length > 0 ? (
                <button
                  type="button"
                  onClick={handleNextPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#16A34A] text-white text-[12px] font-semibold rounded-[4px] hover:bg-[#15803D] transition-colors"
                >
                  <span>Lanjut ke Jawaban Berikutnya ({pendItems.length} tersisa)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Link
                  href="/teacher/results"
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#16A34A] text-white text-[12px] font-semibold rounded-[4px] hover:bg-[#15803D] transition-colors"
                >
                  <span>Semua Selesai! Lihat Rekap Nilai</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Workspace 2 Kolom (Desktop) */}
        {curItem && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Kolom Kiri: Pertanyaan & Jawaban Siswa */}
            <div className="lg:col-span-7 bg-white border border-[#CBD5E1] rounded-[8px] p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <div className="text-[12px] text-[#64748B]">
                    {curItem.student} · Kelas {curItem.cls}
                  </div>
                  <h2 className="text-[16px] font-bold text-[#0D1526] mt-0.5">
                    Soal {curItem.qNo} — {curItem.qTypeLabel}{' '}
                    <span className="text-[13px] font-normal text-[#64748B]">
                      (Nilai Maks: {curItem.max} poin)
                    </span>
                  </h2>
                </div>
                <div>
                  {curItem.status === 'DONE' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] rounded-[4px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Selesai ({curItem.score}/{curItem.max})</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] rounded-[4px]">
                      <FileSearch className="w-3.5 h-3.5" />
                      <span>Perlu diperiksa</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Box Pertanyaan */}
              <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px]">
                <div className="text-[11px] font-bold text-[#475569] uppercase tracking-wide mb-1">
                  Pertanyaan Soal:
                </div>
                <p className="text-[14px] text-[#0D1526] font-medium leading-relaxed">
                  {curItem.prompt}
                </p>
              </div>

              {/* Box Jawaban Siswa & Kunci */}
              {curItem.qType === 'js' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Sisi Jawaban Siswa */}
                    <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[6px]">
                      <div className="text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wide mb-1">
                        Jawaban Siswa ({curItem.student}):
                      </div>
                      <div className="text-[15px] font-semibold text-[#0D1526] font-mono">
                        “{curItem.answer}”
                      </div>
                    </div>

                    {/* Sisi Kunci Guru */}
                    <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px]">
                      <div className="text-[11px] font-bold text-[#15803D] uppercase tracking-wide mb-1">
                        Kunci Jawaban Guru (Alternatif D-64):
                      </div>
                      <div className="text-[14px] font-semibold text-[#166534]">
                        {curItem.keys && curItem.keys.length > 0
                          ? curItem.keys.join(' / ')
                          : curItem.key}
                      </div>
                    </div>
                  </div>

                  {/* Penjelasan Kenapa Perlu Diperiksa */}
                  {curItem.normNote && (
                    <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] leading-relaxed">
                      <b className="text-[#0D1526]">Mengapa jawaban ini perlu diperiksa?</b>{' '}
                      {curItem.normNote}
                    </div>
                  )}
                </div>
              ) : (
                /* Tipe Esai */
                <div className="space-y-3">
                  <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[6px] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#1D4ED8] uppercase tracking-wide">
                      <span>Jawaban Uraian / Esai Siswa ({curItem.student})</span>
                      {curItem.late ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#DC2626] bg-[#FEE2E2] px-1.5 py-0.5 rounded">
                          <Clock className="w-3 h-3" />
                          <span>TERLAMBAT (LATE)</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#15803D] font-medium lowercase">
                          diterima tepat waktu
                        </span>
                      )}
                    </div>
                    <div className="text-[13.5px] text-[#0D1526] leading-relaxed whitespace-pre-line font-serif">
                      {curItem.answer}
                    </div>
                  </div>

                  {/* Pedoman Rubrik Penilaian Guru */}
                  {curItem.guide && (
                    <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-1">
                      <div className="text-[11px] font-bold text-[#475569] uppercase tracking-wide">
                        Pedoman Penilaian Guru (Nilai Maks: {curItem.max} poin):
                      </div>
                      <p className="text-[12.5px] text-[#334155] leading-relaxed">
                        {curItem.guide}
                      </p>
                    </div>
                  )}

                  {curItem.late && (
                    <div className="p-2.5 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] text-[12px] text-[#991B1B]">
                      <b>Perhatian Keterlambatan:</b> Jawaban diterima setelah akses LAN ditutup. Guru
                      memiliki diskresi penuh untuk memberikan penalti skor atau menerima penuh.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Kolom Kanan: Panel Pemberian Nilai Guru */}
            <div className="lg:col-span-5 bg-white border border-[#CBD5E1] rounded-[8px] p-5 space-y-4">
              <div>
                <h2 className="text-[16px] font-bold text-[#0D1526]">Beri Nilai Guru</h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Penilaian dilakukan langsung oleh Guru (tanpa AI otomatis). Tersimpan di memori browser.
                </p>
              </div>

              {/* Quick Score Presets */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-[#475569] uppercase tracking-wide block">
                  Keputusan Cepat Nilai:
                </label>
                {curItem.qType === 'js' ? (
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickScore(curItem.max)}
                      className="px-2 py-1.5 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] rounded hover:bg-[#BBF7D0] transition-colors"
                    >
                      ✓ Benar ({curItem.max}p)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScore(Math.round(curItem.max / 2))}
                      className="px-2 py-1.5 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded hover:bg-[#FDE68A] transition-colors"
                    >
                      Sebagian ({Math.round(curItem.max / 2)}p)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScore(0)}
                      className="px-2 py-1.5 text-[11px] font-semibold text-[#991B1B] bg-[#FEE2E2] border border-[#FECACA] rounded hover:bg-[#FECACA] transition-colors"
                    >
                      ✕ Salah (0p)
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 5, 10, curItem.max].map((pt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleQuickScore(pt)}
                        className="px-2 py-1.5 text-[12px] font-bold text-[#334155] bg-[#F1F5F9] border border-[#CBD5E1] rounded hover:bg-[#E2E8F0] transition-colors font-mono"
                      >
                        {pt}p
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Input Skor & Catatan */}
              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-[12px] font-semibold text-[#0D1526] block mb-1">
                    Nilai yang diberikan (0 sampai {curItem.max} poin):
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={curItem.max}
                    value={scoreInput}
                    onChange={(e) =>
                      setScoreInput(e.target.value === '' ? '' : Number(e.target.value))
                    }
                    placeholder={`0 – ${curItem.max}`}
                    className="w-full max-w-[140px] px-3 py-2 text-[16px] font-bold text-[#0D1526] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#2563EB] font-mono"
                  />
                </div>

                <div>
                  <label className="text-[12px] font-semibold text-[#0D1526] block mb-1">
                    Komentar / Umpan Balik Guru (opsional):
                  </label>
                  <textarea
                    rows={3}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Contoh: Penjelasan runtut dan tepat mengenai tahapan siklus air..."
                    className="w-full px-3 py-2 text-[12.5px] text-[#0D1526] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                {errorMessage && (
                  <div className="p-2.5 bg-[#FEF2F2] border border-[#FECACA] rounded text-[12px] text-[#DC2626]">
                    {errorMessage}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSave(false)}
                    className="flex-1 py-2 text-[13px] font-semibold text-white bg-[#0D1526] rounded-[6px] hover:bg-[#1E293B] transition-colors shadow-sm"
                  >
                    Simpan Nilai
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSave(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 text-[13px] font-semibold text-white bg-[#2563EB] rounded-[6px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                  >
                    <span>Simpan & Lanjut</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleNav(1)}
                  className="py-1.5 text-[12px] font-medium text-[#64748B] hover:text-[#0D1526] transition-colors"
                >
                  Lewati ke berikutnya tanpa simpan
                </button>
              </div>

              <div className="text-[11px] text-[#64748B] pt-2 border-t border-dashed border-[#E2E8F0]">
                Setiap penyimpanan nilai tercatat secara permanen pada log audit pengerjaan siswa.
              </div>
            </div>
          </div>
        )}

        {/* Audit Riwayat Koreksi Sesi Ini */}
        {history.length > 0 && (
          <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] space-y-2">
            <h3 className="text-[13px] font-bold text-[#0D1526]">
              Riwayat Koreksi pada Sesi Ini ({history.length})
            </h3>
            <div className="divide-y divide-[#E2E8F0]">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="py-2 flex items-center justify-between text-[12px] text-[#334155]"
                >
                  <div>
                    <b>{h.student}</b> · Soal {h.qNo} ({h.qTypeLabel}) diberi nilai{' '}
                    <b className="font-mono text-[#16A34A]">{h.score} / {h.max}</b>
                    {h.note && <span className="italic text-[#64748B]"> — &quot;{h.note}&quot;</span>}
                  </div>
                  <div className="text-[11px] font-mono text-[#94A3B8]">{h.timestamp} WITA</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
