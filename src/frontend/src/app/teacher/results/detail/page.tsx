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
  X,
  AlertCircle,
  Clock,
  Info,
} from 'lucide-react';

function DetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const role = searchParams.get('role');
  const isAdmin = role === 'admin';

  const [curStudent, setCurStudent] = useState<string>('Siswa Contoh D');
  const [gradingItems, setGradingItems] = useState<GradingItem[]>(INITIAL_GRADING_ITEMS);
  const [history, setHistory] = useState<GradingHistoryEntry[]>([]);

  const availableStudents = ['Siswa Contoh D', 'Siswa Contoh G', 'Siswa Contoh H'];

  // Sync dari localStorage jika ada
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_grading_items');
        if (stored) {
          setGradingItems(JSON.parse(stored) as GradingItem[]);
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

  // Baca param student dari URL
  useEffect(() => {
    const s = searchParams.get('student');
    if (s) {
      setCurStudent(s);
    }
  }, [searchParams]);

  // Fallback ke Siswa Contoh D jika siswa di luar roster 5A (pages-2.js:259)
  const activeStudent = availableStudents.includes(curStudent) ? curStudent : 'Siswa Contoh D';
  const stuItems = gradingItems.filter((it) => it.student === activeStudent);
  const pendCount = stuItems.filter((it) => it.status === 'NEEDS_REVIEW').length;
  const manualEarned = stuItems.reduce(
    (sum, b) => sum + (b.status === 'DONE' && typeof b.score === 'number' ? b.score : 0),
    0
  );

  const baseAuto =
    activeStudent === 'Siswa Contoh G' ? 55 : activeStudent === 'Siswa Contoh H' ? 75 : 60;
  const finalScore = pendCount === 0 ? baseAuto + manualEarned : null;

  const jsItem = stuItems.find((it) => it.qType === 'js');
  const esItem = stuItems.find((it) => it.qType === 'es');

  const isLate = activeStudent === 'Siswa Contoh D' || stuItems.some((it) => it.late);

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/teacher/results">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase font-mono">
                W14
              </span>
              <span className="text-[12px] text-[#64748B]">
                Rincian Jawaban & Penilaian Siswa
              </span>
              <span className="text-[11px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded uppercase">
                Contoh
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Rincian Jawaban & Penilaian Siswa
            </h1>
            <p className="text-[13px] text-[#64748B]">
              {activeStudent} · Kelas 5A · Ulangan IPAS Siklus Air · Percobaan ke-1
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            <Link
              href={isAdmin ? '/teacher/monitoring?role=admin' : '/teacher/monitoring'}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
              <span>
                Kembali ke {isAdmin ? 'Pemantauan dan Hasil Ujian' : 'Hasil dan Penilaian'}
              </span>
            </Link>

            <Link
              href={isAdmin ? '/teacher/results?role=admin' : '/teacher/results'}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <span>Tabel Hasil (W13)</span>
            </Link>
          </div>
        </div>

        {/* Student Selector Chips */}
        <div>
          <div className="text-[12px] font-semibold text-[#64748B] mb-2 uppercase tracking-wide">
            Pilih Siswa
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {availableStudents.map((sn) => {
              const p = gradingItems.filter(
                (i) => i.student === sn && i.status === 'NEEDS_REVIEW'
              ).length;
              const isSelected = activeStudent === sn;
              return (
                <button
                  key={sn}
                  type="button"
                  onClick={() => setCurStudent(sn)}
                  className={`px-3 py-1.5 text-[12px] font-semibold rounded-[4px] transition-colors ${
                    isSelected
                      ? 'bg-[#0D1526] text-white shadow-sm'
                      : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {sn} ({p > 0 ? `${p} perlu diperiksa` : 'Selesai dinilai'})
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel Ringkasan Status Siswa */}
        <div className="p-4 bg-white border border-[#CBD5E1] rounded-[8px] grid grid-cols-2 md:grid-cols-4 gap-4 shadow-sm">
          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Status Percobaan</div>
            <div className="mt-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                <Check className="w-3.5 h-3.5" />
                <span>SUBMITTED (Terkirim)</span>
              </span>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Nilai Sementara Otomatis</div>
            <div className="text-[15px] font-bold text-[#0D1526] font-mono mt-0.5">
              {baseAuto} / 100
            </div>
            <div className="text-[11px] text-[#64748B]">(15 soal objektif)</div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Pemeriksaan Manual</div>
            <div className="mt-1">
              {pendCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                  <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Perlu diperiksa ({pendCount})</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                  <Check className="w-3.5 h-3.5" />
                  <span>Selesai dinilai</span>
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold text-[#64748B] uppercase">Nilai Akhir</div>
            {finalScore === null ? (
              <div className="text-[13px] text-[#64748B] mt-0.5">
                <b>Belum Final</b> <span className="text-[11px]">(menunggu pemeriksaan guru)</span>
              </div>
            ) : (
              <div className="text-[16px] font-bold text-[#0D1526] font-mono mt-0.5">
                {finalScore} / 100
              </div>
            )}
          </div>
        </div>

        {/* Bagian A: Pilihan Ganda & Benar/Salah (Dinilai Otomatis) */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="p-4 bg-[#F8FAFC] border-b border-[#CBD5E1] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                A. Pilihan Ganda & Benar/Salah — Dinilai Otomatis
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Sistem memeriksa jawaban objektif secara otomatis berdasarkan kunci jawaban. Guru tidak perlu memberi nilai manual pada bagian ini.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
              <Check className="w-3 h-3 text-[#16A34A]" />
              <span>Dinilai otomatis</span>
            </span>
          </div>

          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                  <th className="py-2.5 px-4 font-semibold w-12 text-center">No</th>
                  <th className="py-2.5 px-4 font-semibold">Pertanyaan & Jenis Soal</th>
                  <th className="py-2.5 px-4 font-semibold w-52">Jawaban Siswa</th>
                  <th className="py-2.5 px-4 font-semibold w-48">Kunci Jawaban</th>
                  <th className="py-2.5 px-4 font-semibold w-48 text-center">Status</th>
                  <th className="py-2.5 px-4 font-semibold w-32 text-right">Nilai Diperoleh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-4 text-center font-mono">1</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[#0D1526]">
                      Perubahan wujud air laut menjadi uap air karena panas matahari disebut…
                    </div>
                    <div className="text-[11px] text-[#64748B]">Pilihan ganda · Bobot 5</div>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#0D1526]">B. Evaporasi</td>
                  <td className="py-2.5 px-4 font-mono text-[#475569]">B. Evaporasi</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                      <Check className="w-3 h-3 text-[#16A34A]" />
                      <span>Benar · Dinilai otomatis</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-[#0D1526]">5 / 5</td>
                </tr>

                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-4 text-center font-mono">2</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[#0D1526]">
                      Uap air di atmosfer yang mendingin akan mengalami kondensasi menjadi titik-titik air di awan.
                    </div>
                    <div className="text-[11px] text-[#64748B]">Benar/Salah · Bobot 5</div>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#0D1526]">Benar</td>
                  <td className="py-2.5 px-4 font-mono text-[#475569]">Benar</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                      <Check className="w-3 h-3 text-[#16A34A]" />
                      <span>Benar · Dinilai otomatis</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-bold text-[#0D1526]">5 / 5</td>
                </tr>

                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-4 text-center font-mono">3</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[#0D1526]">
                      Proses meresapnya air hujan ke dalam pori-pori tanah disebut…
                    </div>
                    <div className="text-[11px] text-[#64748B]">Pilihan ganda · Bobot 5</div>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-[#0D1526]">A. Transpirasi</td>
                  <td className="py-2.5 px-4 font-mono text-[#475569]">D. Infiltrasi</td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B] bg-[#FEF2F2] px-2 py-0.5 rounded">
                      <X className="w-3 h-3 text-[#DC2626]" />
                      <span>Salah · Dinilai otomatis</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-[#64748B]">0 / 5</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bagian B: Isian Singkat */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="p-4 bg-[#F8FAFC] border-b border-[#CBD5E1] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                B. Isian Singkat — Perbandingan Kunci & Tinjauan Guru
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Normalisasi sederhana hanya mengabaikan huruf kapital dan spasi berlebih. Jawaban yang tidak dapat dipastikan dengan aman masuk ke <b>Perlu diperiksa</b> (toleransi salah ketik OQ-15 belum ditetapkan).
              </p>
            </div>
            {jsItem && jsItem.status === 'NEEDS_REVIEW' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Perlu diperiksa (1)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                <Check className="w-3 h-3 text-[#16A34A]" />
                <span>Selesai dinilai</span>
              </span>
            )}
          </div>

          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                  <th className="py-2.5 px-4 font-semibold w-12 text-center">No</th>
                  <th className="py-2.5 px-4 font-semibold">Pertanyaan</th>
                  <th className="py-2.5 px-4 font-semibold w-80">Perbandingan Jawaban Siswa & Kunci</th>
                  <th className="py-2.5 px-4 font-semibold w-48 text-center">Status Penilaian</th>
                  <th className="py-2.5 px-4 font-semibold w-32 text-center">Nilai</th>
                  <th className="py-2.5 px-4 font-semibold w-44 text-right">Tindakan Guru</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
              <tr className="hover:bg-[#F8FAFC]">
                <td className="py-2.5 px-4 text-center font-mono">6</td>
                <td className="py-2.5 px-4">
                  <div className="font-semibold text-[#0D1526]">
                    Turunnya titik-titik air dari awan ke permukaan bumi disebut proses…
                  </div>
                  <div className="text-[11px] text-[#64748B]">Isian singkat · Bobot maks 5</div>
                </td>
                <td className="py-2.5 px-4 text-[12px]">
                  <div><span className="text-[#64748B]">Jawaban siswa:</span> <b>“presipitasi”</b></div>
                  <div><span className="text-[#64748B]">Kunci guru:</span> <b>“Presipitasi”</b></div>
                </td>
                <td className="py-2.5 px-4 text-center">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                    <Check className="w-3 h-3 text-[#16A34A]" />
                    <span>Benar · Otomatis (normalisasi huruf)</span>
                  </span>
                </td>
                <td className="py-2.5 px-4 text-center font-mono font-bold text-[#0D1526]">5 / 5</td>
                <td className="py-2.5 px-4 text-right text-[12px] text-[#64748B]">Tidak perlu tindakan</td>
              </tr>

              {jsItem ? (
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-4 text-center font-mono">{jsItem.qNo}</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[#0D1526]">{jsItem.prompt}</div>
                    <div className="text-[11px] text-[#64748B]">Isian singkat · Bobot maks {jsItem.max}</div>
                  </td>
                  <td className="py-2.5 px-4 text-[12px]">
                    <div><span className="text-[#64748B]">Jawaban siswa:</span> <b>“{jsItem.answer}”</b></div>
                    <div><span className="text-[#64748B]">Kunci guru:</span> <b>“{jsItem.keys && jsItem.keys.length > 0 ? jsItem.keys.join(' / ') : jsItem.key}”</b></div>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {jsItem.status === 'DONE' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                        <Check className="w-3 h-3 text-[#16A34A]" />
                        <span>Selesai dinilai</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                        <FileSearch className="w-3 h-3 text-[#D97706]" />
                        <span>Perlu diperiksa</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {jsItem.status === 'DONE' ? (
                      <b className="font-mono text-[#0D1526]">{jsItem.score} / {jsItem.max}</b>
                    ) : (
                      <span className="text-[11.5px] text-[#64748B]">Belum dinilai (maks {jsItem.max})</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    {!isAdmin ? (
                      <Link
                        href={`/teacher/grading?id=${jsItem.id}`}
                        className={`inline-block px-2.5 py-1 text-[11.5px] font-semibold rounded transition-colors ${
                          jsItem.status === 'NEEDS_REVIEW'
                            ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                            : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {jsItem.status === 'NEEDS_REVIEW' ? 'Periksa jawaban' : 'Ubah nilai'}
                      </Link>
                    ) : (
                      <span className="text-[11.5px] text-[#64748B]">Diperiksa oleh Guru</span>
                    )}
                  </td>
                </tr>
              ) : (
                /* Baris fallback Soal 7 sesuai prototype pages-2.js:322-328 */
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-4 text-center font-mono">7</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-[#0D1526]">
                      Sebutkan proses perubahan wujud air menjadi uap air karena panas matahari!
                    </div>
                    <div className="text-[11px] text-[#64748B]">Isian singkat · Bobot maks 10</div>
                  </td>
                  <td className="py-2.5 px-4 text-[12px]">
                    <div><span className="text-[#64748B]">Jawaban siswa:</span> <b>“Evaporasi”</b></div>
                    <div><span className="text-[#64748B]">Kunci guru:</span> <b>“Evaporasi / Penguapan”</b></div>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                      <Check className="w-3 h-3 text-[#16A34A]" />
                      <span>Benar · Dinilai otomatis</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-center font-mono font-bold text-[#0D1526]">10 / 10</td>
                  <td className="py-2.5 px-4 text-right text-[12px] text-[#64748B]">Tidak perlu tindakan</td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>

        {/* Bagian C: Uraian / Esai */}
        {esItem && (
          <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
            <div className="p-4 bg-[#F8FAFC] border-b border-[#CBD5E1] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-bold text-[#0D1526]">
                  C. Uraian / Esai — Diperiksa Manual oleh Guru
                </h2>
                <p className="text-[12px] text-[#64748B] mt-0.5">
                  Jawaban esai dibaca utuh dan dinilai langsung oleh Guru (tidak menggunakan AI). Jawaban yang belum dinilai tidak dihitung sebagai nilai 0.
                </p>
              </div>
              {esItem.status === 'DONE' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                  <Check className="w-3 h-3 text-[#16A34A]" />
                  <span>Selesai dinilai</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                  <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Perlu diperiksa (1)</span>
                </span>
              )}
            </div>

            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-[#0D1526]">
                  Soal {esItem.qNo} · Uraian / Esai (Nilai maksimum: <span className="font-mono">{esItem.max}</span> poin)
                </span>
                {esItem.late ? (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#DC2626] bg-[#FEF2F2] border border-[#FCA5A5] px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3" />
                    <span>LATE (Terlambat)</span>
                  </span>
                ) : (
                  <span className="text-[11.5px] text-[#64748B]">Diterima tepat waktu</span>
                )}
              </div>

              <p className="text-[14px] text-[#0D1526] font-medium leading-relaxed">
                {esItem.prompt}
              </p>

              <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-1">
                <div className="text-[11px] font-semibold text-[#64748B] uppercase">
                  Jawaban Esai Siswa ({activeStudent}):
                </div>
                <div className="text-[13.5px] text-[#0D1526] leading-relaxed whitespace-pre-wrap">
                  {esItem.answer}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  <span className="text-[12px] text-[#64748B]">
                    Pedoman penilaian: {esItem.guide}
                  </span>
                  {esItem.note && (
                    <div className="mt-1 text-[12.5px] text-[#0D1526]">
                      <b>Komentar Guru:</b> {esItem.note}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-[#334155]">
                    Nilai Esai:{' '}
                    {esItem.status === 'DONE' ? (
                      <b className="font-mono font-bold text-[#0D1526]">{esItem.score} / {esItem.max} poin</b>
                    ) : (
                      <b>Belum dinilai <span className="text-[11px] text-[#64748B] font-normal">(Perlu diperiksa)</span></b>
                    )}
                  </span>

                  {!isAdmin && (
                    <Link
                      href={`/teacher/grading?id=${esItem.id}`}
                      className={`px-3 py-1.5 text-[12px] font-semibold rounded transition-colors ${
                        esItem.status === 'NEEDS_REVIEW'
                          ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                          : 'bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {esItem.status === 'NEEDS_REVIEW' ? 'Beri nilai esai →' : 'Ubah nilai esai'}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Baseline D-10 Notice */}
        <p className="text-[12px] text-[#64748B] leading-relaxed">
          Waktu penerimaan jawaban menggunakan waktu resmi server (UTC/WITA). Jam perangkat siswa tidak dipercaya sebagai bukti waktu menjawab (D-10). Jawaban terlambat tetap disimpan utuh.
        </p>

        {/* Footer Action Bar */}
        <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[6px] flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div>
            {isLate ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#991B1B]">
                <Clock className="w-3.5 h-3.5" />
                <span>Diterima server setelah akses ditutup (14.20 WITA). Diskresi penilaian Guru.</span>
              </span>
            ) : (
              <span className="text-[12px] text-[#64748B]">Diterima tepat waktu</span>
            )}
          </div>
          {!isAdmin && (
            <Link
              href={`/teacher/grading?student=${encodeURIComponent(activeStudent)}`}
              className="px-4 py-2 text-[12.5px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
            >
              Mulai Periksa Jawaban →
            </Link>
          )}
        </div>

        {/* Riwayat Penilaian & Koreksi Nilai (Simulasi Sesi Ini) - Sesuai prototype pages-2.js:353 */}
        <div className="p-5 bg-white border border-[#CBD5E1] rounded-[8px] space-y-3 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#0D1526]">
            Riwayat Penilaian & Koreksi Nilai (Simulasi Sesi Ini)
          </h2>
          {history.length > 0 ? (
            <div className="divide-y divide-[#E2E8F0]">
              {history.map((h) => (
                <div key={h.id} className="py-2.5 flex flex-wrap items-center justify-between text-[12.5px]">
                  <span>
                    <b>{h.student}</b> · Soal {h.qNo} ({h.qTypeLabel}) diberi nilai{' '}
                    <b className="font-mono text-[#0D1526]">{h.score} / {h.max}</b>
                    {h.note ? <i> — &quot;{h.note}&quot;</i> : ''}
                  </span>
                  <span className="text-[11px] text-[#64748B] font-mono">
                    {h.timestamp || 'Simulasi sesi ini'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[12.5px] text-[#64748B] italic m-0">
              Belum ada koreksi atau penyimpanan nilai manual pada sesi simulasi ini.
            </p>
          )}
        </div>
      </div>
    </AppShell>
  );
}

export default function TeacherResultDetailPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat rincian jawaban...</div>}>
      <DetailContent />
    </Suspense>
  );
}
