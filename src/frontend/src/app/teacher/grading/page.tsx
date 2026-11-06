'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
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
  Clock,
  Info,
} from 'lucide-react';

function GradingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const role = searchParams.get('role');
  const isAdmin = role === 'admin';

  // State antrean grading
  const [items, setItems] = useState<GradingItem[]>(INITIAL_GRADING_ITEMS);
  const [curId, setCurId] = useState<string>('g1');
  const [qFilter, setQFilter] = useState<'ALL' | 'NEEDS_REVIEW' | 'DONE'>('ALL');
  const [lastSaved, setLastSaved] = useState<GradingItem | null>(null);
  const [history, setHistory] = useState<GradingHistoryEntry[]>([]);
  const [simFailMsg, setSimFailMsg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Input form state
  const [scoreInput, setScoreInput] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync state dari localStorage bila ada
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_grading_items');
        if (stored) {
          setItems(JSON.parse(stored) as GradingItem[]);
        }
        const storedHist = localStorage.getItem('eduji_grading_history');
        if (storedHist) {
          setHistory(JSON.parse(storedHist) as GradingHistoryEntry[]);
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Baca searchParams id atau student
  useEffect(() => {
    const pId = searchParams.get('id');
    const pStu = searchParams.get('student');
    if (pId) {
      setCurId(pId);
    } else if (pStu) {
      const match =
        items.find((x) => x.student === pStu && x.status === 'NEEDS_REVIEW') ||
        items.find((x) => x.student === pStu);
      if (match) setCurId(match.id);
    }
  }, [searchParams, items]);

  // Hitung jumlah pending & done
  const pendItems = items.filter((x) => x.status === 'NEEDS_REVIEW');
  const doneItems = items.filter((x) => x.status === 'DONE');

  // Ambil item yang sedang aktif
  const curItem = items.find((x) => x.id === curId) || (curId !== '__ALL_DONE__' ? items[0] : null);
  const curIndex = curItem ? items.findIndex((x) => x.id === curItem.id) : 0;

  // Sync input form ketika curItem berubah
  useEffect(() => {
    if (curItem) {
      setScoreInput(curItem.score !== null ? String(curItem.score) : '');
      setNoteInput(curItem.note || '');
      setErrorMessage(null);
      setSimFailMsg(null);
    }
  }, [curId, curItem]);

  const filteredQueue = items.filter((x) => {
    if (qFilter === 'ALL') return true;
    if (curItem && x.id === curItem.id) return true;
    return x.status === qFilter;
  });

  const handlePick = (id: string) => {
    setCurId(id);
    setLastSaved(null);
    setSimFailMsg(null);
  };

  const handleFilterChange = (f: 'ALL' | 'NEEDS_REVIEW' | 'DONE') => {
    setQFilter(f);
    const vis = items.filter(
      (x) => f === 'ALL' || x.status === f || (lastSaved && lastSaved.id === x.id)
    );
    if (vis.length > 0 && !vis.some((x) => x.id === curId)) {
      setCurId(vis[0].id);
      setLastSaved(null);
    }
  };

  const handleNav = (dir: -1 | 1) => {
    const list = items;
    const ix = list.findIndex((x) => x.id === curId);
    const startIx = ix < 0 ? 0 : ix;
    const nextIx = startIx + dir;
    if (nextIx >= list.length) {
      setCurId('__ALL_DONE__');
    } else if (nextIx >= 0) {
      setCurId(list[nextIx].id);
    }
    setLastSaved(null);
    setSimFailMsg(null);
  };

  const handleNextPending = () => {
    const list = items;
    const curIx = list.findIndex((x) => x.id === curId);
    let nextPend: GradingItem | null = null;
    for (let i = 1; i <= list.length; i++) {
      const cand = list[(curIx + i) % list.length];
      if (cand.status === 'NEEDS_REVIEW') {
        nextPend = cand;
        break;
      }
    }
    if (nextPend) {
      setCurId(nextPend.id);
    } else {
      setCurId('__ALL_DONE__');
    }
    setLastSaved(null);
    setSimFailMsg(null);
  };

  const handleQuickScore = (val: number, autoSave: boolean = false) => {
    if (isAdmin) return;
    setScoreInput(String(val));
    setErrorMessage(null);
    if (autoSave && curItem) {
      performSave(val, noteInput, false);
    }
  };

  const performSave = (scoreVal: number, noteVal: string, goNext: boolean) => {
    if (!curItem || isAdmin) return;

    const updatedItem: GradingItem = {
      ...curItem,
      score: scoreVal,
      note: noteVal.trim(),
      status: 'DONE',
    };

    const newItems = items.map((x) => (x.id === curItem.id ? updatedItem : x));
    setItems(newItems);
    setLastSaved(updatedItem);
    setSimFailMsg(null);

    // Audit history entry (pages-2.js:416-419)
    const historyEntry: GradingHistoryEntry = {
      id: 'h-' + Date.now(),
      student: curItem.student,
      qNo: curItem.qNo,
      qTypeLabel: curItem.qTypeLabel,
      score: scoreVal,
      max: curItem.max,
      note: noteVal.trim(),
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    const updatedHistory = [historyEntry, ...history];
    setHistory(updatedHistory);

    // Toast sesuai prototype pages-2.js:423
    showToast(`SIMULASI: Nilai ${scoreVal} / ${curItem.max} disimpan (Selesai dinilai).`);

    // Simpan ke localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_grading_items', JSON.stringify(newItems));
        localStorage.setItem('eduji_grading_history', JSON.stringify(updatedHistory));
      } catch (e) {
        // ignore
      }
    }

    if (goNext) {
      handleNextPending();
    }
  };

  const handleSave = (goNext: boolean) => {
    if (!curItem || isAdmin) return;

    const v = scoreInput.trim();
    if (v === '' || isNaN(Number(v)) || Number(v) < 0) {
      setErrorMessage('Masukkan nilai berupa angka yang valid (minimal 0).');
      return;
    }

    const numVal = Number(v);
    if (numVal > curItem.max) {
      setErrorMessage(`Nilai tidak boleh melebihi nilai maksimum soal (${curItem.max}).`);
      return;
    }

    setErrorMessage(null);
    performSave(numVal, noteInput, goNext);
  };

  const handleSimFail = () => {
    if (isAdmin) return;
    setSimFailMsg(
      'Nilai belum tersimpan ke server. Nilai dan komentar yang Anda ketik tetap aman di layar. (Simulasi gagal simpan)'
    );
  };

  const handleResetDemo = () => {
    setItems(INITIAL_GRADING_ITEMS);
    setCurId('g1');
    setLastSaved(null);
    setHistory([]);
    setSimFailMsg(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('eduji_grading_items');
      localStorage.removeItem('eduji_grading_history');
    }
    showToast('SIMULASI: Data demo penilaian direset ke kondisi awal.');
  };

  const monUrl = isAdmin ? '/teacher/monitoring?role=admin' : '/teacher/monitoring';
  const monLabelText = isAdmin ? 'Pemantauan dan Hasil Ujian' : 'Hasil dan Penilaian';

  // TAMPILAN SEMUA SELESAI (__ALL_DONE__)
  if (curId === '__ALL_DONE__' || (!curItem && pendItems.length === 0)) {
    return (
      <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/teacher/grading">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase font-mono">
                  W15
                </span>
                <span className="text-[12px] text-[#64748B]">
                  Pemeriksaan Jawaban Manual
                </span>
                <span className="text-[11px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded uppercase">
                  Contoh
                </span>
              </div>
              <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
                Pemeriksaan Jawaban Manual
              </h1>
              <p className="text-[13px] text-[#64748B]">
                Ulangan IPAS Siklus Air · Kelas 5A
              </p>
            </div>
            <Link
              href={monUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Kembali ke {monLabelText}</span>
            </Link>
          </div>

          {/* Summary Strip */}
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
            <div className={`p-3 bg-white border rounded-[6px] ${pendItems.length > 0 ? 'border-[#F59E0B] bg-[#FFFBEB]' : 'border-[#CBD5E1]'}`}>
              <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
                Perlu Diperiksa
              </div>
              <div className={`text-[14px] font-bold mt-0.5 font-mono ${pendItems.length > 0 ? 'text-[#B45309]' : 'text-[#0D1526]'}`}>
                {pendItems.length} jawaban
              </div>
              <div className="text-[11px] text-[#64748B]">
                {pendItems.length > 0 ? 'Menunggu keputusan guru' : 'Semua jawaban manual telah dinilai'}
              </div>
            </div>
            <div className={`p-3 bg-white border rounded-[6px] ${doneItems.length > 0 ? 'border-[#10B981] bg-[#F0FDF4]' : 'border-[#CBD5E1]'}`}>
              <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
                Selesai Dinilai
              </div>
              <div className={`text-[14px] font-bold mt-0.5 font-mono ${doneItems.length > 0 ? 'text-[#15803D]' : 'text-[#0D1526]'}`}>
                {doneItems.length} jawaban
              </div>
              <div className="text-[11px] text-[#64748B]">Telah diberi nilai</div>
            </div>
          </div>

          {/* Celebration Box */}
          <div className="p-8 text-center bg-white border border-[#CBD5E1] rounded-[8px] max-w-2xl mx-auto space-y-4 shadow-sm">
            <div className="w-14 h-14 bg-[#DCFCE7] text-[#16A34A] rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#0D1526]">
                {pendItems.length === 0
                  ? 'Semua jawaban manual pada ujian ini telah selesai dinilai!'
                  : 'Anda telah mencapai akhir daftar antrean.'}
              </h2>
              <p className="text-[13px] text-[#64748B] mt-1.5 leading-relaxed">
                {pendItems.length === 0
                  ? 'Seluruh jawaban isian singkat dan uraian/esai kini berstatus Selesai dinilai. Nilai akhir siswa telah diperbarui secara otomatis.'
                  : `Masih ada ${pendItems.length} jawaban yang berstatus Perlu diperiksa.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              {pendItems.length > 0 ? (
                <button
                  type="button"
                  onClick={handleNextPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#2563EB] rounded-[6px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                >
                  <span>Periksa Jawaban yang Tersisa ({pendItems.length})</span>
                </button>
              ) : (
                <Link
                  href={isAdmin ? '/teacher/results?role=admin' : '/teacher/results'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#2563EB] rounded-[6px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                >
                  <span>Lihat Rekap Nilai Akhir</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link
                href={monUrl}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[6px] hover:bg-[#F8FAFC] transition-colors"
              >
                <span>Kembali ke {monLabelText}</span>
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

  if (!curItem) return null;

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/teacher/grading">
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
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase font-mono">
                W15
              </span>
              <span className="text-[12px] text-[#64748B]">
                Pemeriksaan Jawaban Manual
              </span>
              <span className="text-[11px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded uppercase">
                Contoh
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Pemeriksaan Jawaban Manual
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Memeriksa jawaban <b className="text-[#0D1526] font-mono">{curIndex + 1}</b> dari{' '}
              <b className="text-[#0D1526] font-mono">{items.length}</b> · Kelas 5A · Ulangan IPAS Siklus Air
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <Link
              href={monUrl}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Kembali ke {monLabelText}</span>
            </Link>

            <button
              type="button"
              onClick={() => handleNav(-1)}
              disabled={curIndex <= 0}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav(1)}
              disabled={curIndex >= items.length - 1}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Berikutnya</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Info Mode Admin (pages-2.js:531) */}
        {isAdmin && (
          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12.5px] text-[#475569] flex items-center gap-2">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              Anda masuk sebagai <b>Admin</b> (mode lihat). Pemeriksaan jawaban isian singkat dan uraian/esai dilakukan oleh Guru.
            </span>
          </div>
        )}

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

          <div className={`p-3 bg-white border rounded-[6px] ${pendItems.length > 0 ? 'border-[#F59E0B] bg-[#FFFBEB]' : 'border-[#CBD5E1]'}`}>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Perlu Diperiksa
            </div>
            <div className={`text-[14px] font-bold mt-0.5 font-mono ${pendItems.length > 0 ? 'text-[#B45309]' : 'text-[#0D1526]'}`}>
              {pendItems.length} jawaban
            </div>
            <div className="text-[11px] text-[#64748B]">
              {pendItems.length > 0 ? 'Menunggu keputusan guru' : 'Semua jawaban manual telah dinilai'}
            </div>
          </div>

          <div className={`p-3 bg-white border rounded-[6px] ${doneItems.length > 0 ? 'border-[#10B981] bg-[#F0FDF4]' : 'border-[#CBD5E1]'}`}>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
              Selesai Dinilai
            </div>
            <div className={`text-[14px] font-bold mt-0.5 font-mono ${doneItems.length > 0 ? 'text-[#15803D]' : 'text-[#0D1526]'}`}>
              {doneItems.length} jawaban
            </div>
            <div className="text-[11px] text-[#64748B]">Telah diberi nilai</div>
          </div>
        </div>

        {/* Bagian Antrean Pekerjaan */}
        <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                Jawaban mana yang harus saya periksa sekarang?
              </h2>
              <p className="text-[12.5px] text-[#64748B] mt-0.5">
                Klik kartu di bawah untuk memilih jawaban siswa yang ingin diperiksa atau dinilai.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL' as const, label: `Semua jawaban manual (${items.length})` },
                { id: 'NEEDS_REVIEW' as const, label: `Perlu diperiksa (${pendItems.length})` },
                { id: 'DONE' as const, label: `Selesai dinilai (${doneItems.length})` },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleFilterChange(c.id)}
                  className={`px-2.5 py-1 text-[11.5px] font-semibold rounded-[4px] transition-colors ${
                    qFilter === c.id
                      ? 'bg-[#0D1526] text-white shadow-sm'
                      : 'bg-[#F8FAFC] text-[#475569] border border-[#CBD5E1] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Queue cards list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1" role="list" aria-label="Daftar jawaban untuk diperiksa">
            {filteredQueue.map((it) => {
              const isCur = it.id === curItem.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => handlePick(it.id)}
                  className={`p-3 text-left border rounded-[6px] transition-all ${
                    isCur
                      ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/20 shadow-sm'
                      : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8] hover:bg-[#F8FAFC]'
                  }`}
                  aria-current={isCur ? 'true' : 'false'}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[13px] text-[#0D1526] truncate">
                      {it.student}
                    </span>
                    <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 bg-[#F1F5F9] text-[#475569] rounded">
                      {it.cls}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#64748B] mt-1">
                    Soal {it.qNo} · {it.qTypeLabel} (Maks. {it.max})
                  </div>
                  <div className="mt-2">
                    {it.status === 'DONE' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                        <Check className="w-3 h-3 text-[#16A34A]" />
                        <span>Selesai dinilai ({it.score}/{it.max})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                        <FileSearch className="w-3 h-3 text-[#D97706]" />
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
        {lastSaved && lastSaved.id === curItem.id && (
          <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px] flex flex-wrap items-center justify-between gap-3 shadow-sm" role="status">
            <div className="flex items-center gap-2 text-[13px] text-[#166534]">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>
                <b>Selesai dinilai</b> — Nilai <b className="font-mono">{lastSaved.score} / {lastSaved.max} poin</b> untuk <b>{lastSaved.student} (Soal {lastSaved.qNo})</b> berhasil disimpan di memori (Simulasi frontend).
              </span>
            </div>
            <div>
              {pendItems.length > 0 ? (
                <button
                  type="button"
                  onClick={handleNextPending}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#16A34A] rounded-[4px] hover:bg-[#15803D] transition-colors"
                >
                  <span>Lanjut ke Jawaban Berikutnya ({pendItems.length} tersisa)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Link
                  href={isAdmin ? '/teacher/results?role=admin' : '/teacher/results'}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#16A34A] rounded-[4px] hover:bg-[#15803D] transition-colors"
                >
                  <span>Semua Selesai! Lihat Rekap Nilai</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Workspace Pemeriksaan 2 Kolom (Desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Pertanyaan & Jawaban Siswa */}
          <div className="lg:col-span-7 bg-white border border-[#CBD5E1] rounded-[8px] p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#CBD5E1]">
              <div>
                <span className="text-[12px] text-[#64748B] font-medium">
                  {curItem.student} · Kelas {curItem.cls}
                </span>
                <h2 className="text-[16px] font-bold text-[#0D1526] mt-0.5">
                  Soal {curItem.qNo} — {curItem.qTypeLabel} (Nilai maksimum: <span className="font-mono">{curItem.max}</span> poin)
                </h2>
              </div>
              <div>
                {curItem.status === 'DONE' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2.5 py-1 rounded">
                    <Check className="w-3.5 h-3.5" />
                    <span>Selesai dinilai ({curItem.score} / {curItem.max})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-1 rounded">
                    <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Perlu diperiksa</span>
                  </span>
                )}
              </div>
            </div>

            {/* Prompt */}
            <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px]">
              <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
                Pertanyaan Soal:
              </div>
              <p className="text-[14.5px] font-medium text-[#0D1526] mt-1 leading-relaxed">
                {curItem.prompt}
              </p>
            </div>

            {/* Comparison Grid or Rubric Guide */}
            {curItem.qType === 'js' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-white border-2 border-[#94A3B8] rounded-[6px]">
                    <div className="text-[11px] font-semibold text-[#64748B] uppercase">
                      Jawaban Isian Singkat Siswa ({curItem.student})
                    </div>
                    <div className="text-[15px] font-bold text-[#0D1526] mt-1 font-mono">
                      “{curItem.answer}”
                    </div>
                  </div>

                  <div className="p-3 bg-[#EFF6FF] border-2 border-[#3B82F6] rounded-[6px]">
                    <div className="text-[11px] font-semibold text-[#1D4ED8] uppercase">
                      Kunci Jawaban Guru (Alternatif D-64)
                    </div>
                    <div className="text-[15px] font-bold text-[#1E40AF] mt-1 font-mono">
                      “{curItem.keys && curItem.keys.length > 0 ? curItem.keys.join(' / ') : curItem.key}”
                    </div>
                  </div>
                </div>

                {curItem.normNote && (
                  <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12.5px] text-[#475569] leading-relaxed">
                    <b>Mengapa jawaban ini perlu diperiksa?</b> {curItem.normNote}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[6px]">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-semibold text-[#64748B] uppercase">
                      Jawaban Uraian / Esai Siswa ({curItem.student})
                    </span>
                    {curItem.late ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#DC2626] bg-[#FEF2F2] border border-[#FCA5A5] px-2 py-0.5 rounded">
                        <Clock className="w-3 h-3" />
                        <span>LATE (Terlambat)</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#64748B]">Diterima tepat waktu</span>
                    )}
                  </div>
                  <div className="text-[13.5px] text-[#0D1526] leading-relaxed whitespace-pre-wrap bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
                    {curItem.answer}
                  </div>
                </div>

                <div className="p-3.5 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[6px]">
                  <div className="text-[11px] font-semibold text-[#1E40AF] uppercase tracking-wide">
                    Pedoman Penilaian Guru (Nilai Maksimum: <span className="font-mono">{curItem.max}</span> poin)
                  </div>
                  <p className="text-[13px] text-[#1E3A8A] mt-1 leading-relaxed">
                    {curItem.guide}
                  </p>
                </div>
              </div>
            )}

            {curItem.late && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-[6px] text-[12px] text-[#991B1B] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  Jawaban diterima setelah akses ditutup (LATE). Guru menentukan perlakuan penilaiannya sesuai kebijakan ujian.
                </span>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Panel Pemberian Nilai Guru */}
          <div className="lg:col-span-5 bg-white border border-[#CBD5E1] rounded-[8px] p-5 space-y-4 shadow-sm">
            <div>
              <h2 className="text-[16px] font-bold text-[#0D1526]">Beri Nilai Guru</h2>
              <p className="text-[12.5px] text-[#64748B] mt-0.5 leading-relaxed">
                Penilaian dilakukan langsung oleh Guru (tanpa penilaian otomatis AI). Penyimpanan pada prototipe ini bersifat simulasi di memori browser.
              </p>
            </div>

            {/* Quick Scoring Buttons (Disembunyikan jika Admin pages-2.js:511) */}
            {!isAdmin && (
              curItem.qType === 'js' ? (
                <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-2">
                  <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
                    Keputusan cepat isian singkat:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickScore(curItem.max, true)}
                      className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] rounded hover:bg-[#BBF7D0] transition-colors"
                    >
                      ✓ Terima Benar ({curItem.max} poin)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScore(Math.round(curItem.max / 2), false)}
                      className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                    >
                      Nilai Sebagian ({Math.round(curItem.max / 2)} poin)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickScore(0, true)}
                      className="px-2.5 py-1.5 text-[11.5px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FCA5A5] rounded hover:bg-[#FEE2E2] transition-colors"
                    >
                      ✕ Tandai Salah (0 poin)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-2">
                  <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">
                    Pilih cepat nilai esai:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[0, 5, 10, curItem.max]
                      .filter((v, idx, arr) => arr.indexOf(v) === idx)
                      .map((pt) => (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => handleQuickScore(pt, false)}
                          className={`px-3 py-1.5 text-[12px] font-semibold rounded border transition-colors ${
                            scoreInput === String(pt)
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          {pt} poin
                        </button>
                      ))}
                  </div>
                </div>
              )
            )}

            {/* Form Inputs */}
            <div className="space-y-3">
              <div>
                <label htmlFor="gs" className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Nilai yang diberikan (rentang <span className="font-mono">0</span> sampai maks <span className="font-mono">{curItem.max}</span>)
                </label>
                <input
                  id="gs"
                  type="number"
                  min="0"
                  max={curItem.max}
                  disabled={isAdmin}
                  value={scoreInput}
                  onChange={(e) => setScoreInput(e.target.value)}
                  placeholder={`0 – ${curItem.max}`}
                  className="w-full sm:max-w-[160px] px-3 py-2 text-[15px] font-bold font-mono text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:bg-[#F1F5F9] disabled:text-[#64748B] disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="gnote" className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Komentar / umpan balik guru (opsional)
                </label>
                <textarea
                  id="gnote"
                  rows={3}
                  disabled={isAdmin}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Contoh: Penjelasan sudah mencakup evaporasi, kondensasi, dan presipitasi dengan baik…"
                  className="w-full px-3 py-2 text-[13px] text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB] resize-none disabled:bg-[#F1F5F9] disabled:text-[#64748B] disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-2.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded-[4px] text-[12px] text-[#991B1B] flex items-center gap-1.5" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Sim Fail Message */}
            {simFailMsg && (
              <div className="p-2.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded-[4px] text-[12px] text-[#991B1B] flex items-center gap-1.5" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{simFailMsg}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#CBD5E1]">
              <button
                type="button"
                disabled={isAdmin}
                onClick={() => handleSave(false)}
                className="flex-1 sm:flex-initial px-4 py-2 text-[12.5px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm text-center"
              >
                Simpan Nilai
              </button>
              <button
                type="button"
                disabled={isAdmin}
                onClick={() => handleSave(true)}
                className="flex-1 sm:flex-initial px-4 py-2 text-[12.5px] font-semibold text-[#0D1526] bg-[#F1F5F9] border border-[#CBD5E1] rounded-[4px] hover:bg-[#E2E8F0] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-center"
              >
                Simpan & Lanjut →
              </button>
              <button
                type="button"
                onClick={() => handleNav(1)}
                className="px-3 py-2 text-[12.5px] font-medium text-[#475569] bg-white hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
              >
                Lewati
              </button>
              <button
                type="button"
                disabled={isAdmin}
                onClick={handleSimFail}
                className="px-3 py-2 text-[12.5px] font-medium text-[#64748B] hover:text-[#991B1B] bg-white hover:bg-[#FEF2F2] disabled:opacity-40 disabled:cursor-not-allowed rounded-[4px] transition-colors"
              >
                Simulasi gagal simpan
              </button>
            </div>

            <p className="text-[11.5px] text-[#64748B] pt-1">
              Setiap penyimpanan dan perubahan nilai tercatat di riwayat audit (baseline §5.8).
            </p>
          </div>
        </div>

        {/* Riwayat Penilaian pada Sesi Simulasi Ini */}
        {history.length > 0 && (
          <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] space-y-2">
            <h3 className="text-[14px] font-bold text-[#0D1526]">
              Riwayat Penilaian & Koreksi Nilai (Simulasi Sesi Ini)
            </h3>
            <div className="divide-y divide-[#E2E8F0]">
              {history.map((h) => (
                <div key={h.id} className="py-2 flex flex-wrap items-center justify-between text-[12.5px]">
                  <span>
                    <b>{h.student}</b> · Soal {h.qNo} ({h.qTypeLabel}) diberi nilai{' '}
                    <b className="font-mono">{h.score} / {h.max}</b>
                    {h.note ? <i> — &quot;{h.note}&quot;</i> : ''}
                  </span>
                  <span className="text-[11px] text-[#64748B] font-mono">{h.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Open Notes */}
        <div className="space-y-2">
          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#0D1526]">Catatan Terbuka OQ-12:</span>{' '}
              Batas kewenangan koreksi pada nilai yang sudah difinalisasi belum ditetapkan.
            </div>
          </div>

          <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#0D1526]">Catatan Terbuka OQ-15:</span>{' '}
              Aturan toleransi variasi pengetikan jawaban singkat belum ditetapkan; prototipe hanya menampilkan normalisasi sederhana (huruf kapital/spasi) dan meneruskan jawaban ambigu ke Perlu diperiksa.
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function TeacherGradingPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat data pemeriksaan...</div>}>
      <GradingContent />
    </Suspense>
  );
}
