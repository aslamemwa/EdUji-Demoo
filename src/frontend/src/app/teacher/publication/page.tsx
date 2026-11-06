'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import {
  INITIAL_PUBLICATIONS,
  PublicationItem,
  exportExamCsv,
} from '@/lib/mock-grading';
import {
  CheckCircle2,
  FileSearch,
  ArrowRight,
  Info,
  Download,
  AlertTriangle,
  X,
} from 'lucide-react';

export default function TeacherPublicationPage() {
  const [publications, setPublications] = useState<PublicationItem[]>(INITIAL_PUBLICATIONS);
  const [activeModalItem, setActiveModalItem] = useState<PublicationItem | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<{ filename: string; label: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOpenPublishModal = (item: PublicationItem) => {
    setActiveModalItem(item);
  };

  const handleConfirmPublish = () => {
    if (!activeModalItem) return;
    const updated = publications.map((p) =>
      p.examId === activeModalItem.examId && p.cls === activeModalItem.cls
        ? { ...p, isPublished: true }
        : p
    );
    setPublications(updated);
    showToast(`SIMULASI: Status publikasi ${activeModalItem.title} Kelas ${activeModalItem.cls} diubah di memori.`);
    setActiveModalItem(null);
  };

  const handleExport = (kind: 'rekap' | 'rincian', item: PublicationItem) => {
    const res = exportExamCsv(kind, item.title, item.subject, item.cls);
    const label = kind === 'rincian' ? 'File 2 — Rincian jawaban siswa' : 'File 1 — Rekap nilai siswa';
    setDownloadNotice({ filename: res.filename, label });
    showToast(`Berhasil mengunduh ${res.filename} (${item.title})`);
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/publication">
      <div className="space-y-6">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase font-mono">
                W17
              </span>
              <span className="text-[12px] text-[#64748B]">
                Publikasi Hasil
              </span>
              <span className="text-[11px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded uppercase">
                Contoh
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Publikasi Hasil
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Daftar ujian lintas kelas yang hasilnya belum dipublikasikan ke siswa
            </p>
          </div>

          <Link
            href="/teacher/results"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
          >
            <span>Tabel Rekap Nilai</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
          </Link>
        </div>

        {/* Notice Meta */}
        <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12.5px] text-[#475569] leading-relaxed">
          Pilih <b>Buka detail ujian</b> untuk memeriksa nilai akhir siswa lalu memublikasikan hasil melalui tombol <b>Publikasi hasil</b> pada ujian terkait (status simulasi prototipe).
        </div>

        {/* Download notice banner */}
        {downloadNotice && (
          <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px] text-[12.5px] text-[#166534] flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
              <span>
                <b>BERKAS BERHASIL DIUNDUH:</b> Mengunduh berkas <b>{downloadNotice.filename}</b> ({downloadNotice.label}) ke perangkat Anda. Data hasil ujian tetap aman tersimpan di sistem.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDownloadNotice(null)}
              className="text-[#64748B] hover:text-[#0D1526]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Table of Exams Pending Publication */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                <th className="py-3 px-4 font-semibold">Ujian</th>
                <th className="py-3 px-4 font-semibold text-center w-28">Kelas</th>
                <th className="py-3 px-4 font-semibold text-center w-64">Status Pemeriksaan</th>
                <th className="py-3 px-4 font-semibold text-center w-48">Status Publikasi</th>
                <th className="py-3 px-4 font-semibold text-right w-64">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {publications.map((e) => (
                <tr key={`${e.examId}-${e.cls}`} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0D1526]">{e.title}</div>
                    <div className="text-[11px] text-[#64748B]">{e.subject}</div>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className="font-mono font-bold text-[13px] text-[#0D1526]">
                      Kelas {e.cls}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center">
                    {e.ungradedCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                        <FileSearch className="w-3 h-3 text-[#D97706]" />
                        <span><b className="font-mono">{e.ungradedCount}</b> siswa belum diperiksa</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3 text-[#16A34A]" />
                        <span><b className="font-mono">0</b> siswa belum diperiksa · Siap dipublikasikan</span>
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {e.isPublished ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Sudah dipublikasikan</span>
                      </span>
                    ) : (
                      <span className="text-[11.5px] font-medium text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded">
                        Belum dipublikasikan
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5 flex-wrap">
                      <Link
                        href={`/teacher/results?exam=${e.examId}&class=${e.cls}`}
                        className="px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                      >
                        Buka detail ujian
                      </Link>

                      {!e.isPublished && (
                        <button
                          type="button"
                          onClick={() => handleOpenPublishModal(e)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2563EB] rounded hover:bg-[#1D4ED8] transition-colors shadow-sm"
                        >
                          Publikasikan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        {/* Ekspor CSV Resmi Section (D-65) */}
        <div className="p-5 bg-white border border-[#CBD5E1] rounded-[8px] space-y-3 shadow-sm">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-[15px] font-bold text-[#0D1526]">
              Ekspor Hasil Ujian Resmi SDIT Al-Farih (Format CSV UTF-8 BOM · Kepatuhan D-65)
            </h2>
          </div>
          <p className="text-[12.5px] text-[#64748B] leading-relaxed">
            Unduh data rekapitulasi nilai dan rincian jawaban siswa ke format berkas CSV bertanda BOM UTF-8 resmi agar nama siswa dan teks Arab terbuka rapi di Microsoft Excel.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-2">
              <div className="font-bold text-[13px] text-[#0D1526]">
                File 1 — Rekap Nilai Siswa (CSV)
              </div>
              <p className="text-[11.5px] text-[#64748B]">
                Memuat daftar nama siswa, kelas, mata pelajaran, dan nilai akhir siswa (atau status &quot;Belum final&quot; jika masih menunggu pemeriksaan manual).
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {publications.map((p) => (
                  <button
                    key={`rekap-${p.examId}-${p.cls}`}
                    type="button"
                    onClick={() => handleExport('rekap', p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F1F5F9] transition-colors"
                  >
                    <Download className="w-3 h-3 text-[#64748B]" />
                    <span>Rekap Kelas {p.cls}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-2">
              <div className="font-bold text-[13px] text-[#0D1526]">
                File 2 — Rincian Jawaban Siswa (CSV)
              </div>
              <p className="text-[11.5px] text-[#64748B]">
                Memuat seluruh lembar pengerjaan siswa butir demi butir: nama siswa, nomor soal, jawaban siswa, dan kunci resmi guru.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {publications.map((p) => (
                  <button
                    key={`rincian-${p.examId}-${p.cls}`}
                    type="button"
                    onClick={() => handleExport('rincian', p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F1F5F9] transition-colors"
                  >
                    <Download className="w-3 h-3 text-[#64748B]" />
                    <span>Rincian Kelas {p.cls}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Open Note OQ-18 / OQ-12 */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#0D1526]">Catatan Terbuka OQ-18 / OQ-12:</span>{' '}
            Kewenangan siapa yang berwenang memublikasikan hasil serta apakah Nilai Sementara Otomatis boleh dipublikasikan sebelum pemeriksaan manual selesai belum ditetapkan.
          </div>
        </div>

        {/* Modal Konfirmasi Publikasi (pubDlg) */}
        {activeModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
            <div className="w-full max-w-lg bg-white rounded-[8px] p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                <h3 className="text-[16px] font-bold text-[#0D1526]">
                  Publikasikan Hasil Ujian Kelas {activeModalItem.cls}?
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveModalItem(null)}
                  className="text-[#64748B] hover:text-[#0D1526]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-[13px] text-[#334155] leading-relaxed">
                <p>
                  Ringkasan kelengkapan saat ini: Perlu Diperiksa <b className="font-mono">2</b> · Terlambat menunggu keputusan <b className="font-mono">1</b> · Nilai Akhir selesai <b className="font-mono">24</b> dari <b className="font-mono">27</b>.
                </p>

                <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-[6px] text-[12px] text-[#1E40AF]">
                  <b>Catatan Terbuka OQ-18:</b> Bentuk hasil yang akan tampil pada aplikasi Android siswa (H-1 hanya konfirmasi, H-2 nilai sementara berlabel, atau H-3 nilai akhir) mengikuti keputusan kebijakan nanti.
                </div>

                <p className="text-[11.5px] text-[#64748B]">
                  Konfirmasi di bawah hanya mengubah penanda di memori simulasi.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setActiveModalItem(null)}
                  className="px-4 py-2 text-[12.5px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPublish}
                  className="px-4 py-2 text-[12.5px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
                >
                  Simulasikan Publikasi
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
