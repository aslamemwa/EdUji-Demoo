'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { ModalDialog } from '@/components/ui/modal-dialog';
import {
  INITIAL_PUBLICATIONS,
  PublicationItem,
} from '@/lib/mock-grading';
import {
  CheckCircle2,
  FileSearch,
  ArrowRight,
  Info,
} from 'lucide-react';

export default function TeacherPublicationPage() {
  const [publications, setPublications] = useState<PublicationItem[]>(INITIAL_PUBLICATIONS);
  const [activeModalItem, setActiveModalItem] = useState<PublicationItem | null>(null);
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
    showToast(`Status publikasi ${activeModalItem.title} Kelas ${activeModalItem.cls} berhasil diperbarui.`);
    setActiveModalItem(null);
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
            <h1 className="text-[20px] font-bold text-[#0D1526]">
              Publikasi Hasil
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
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
          Pilih <b>Buka detail ujian</b> untuk memeriksa nilai akhir siswa lalu memublikasikan hasil melalui tombol <b>Publikasi hasil</b> pada ujian terkait.
        </div>

        {/* Table of Exams Pending Publication */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto overflow-y-auto max-h-[60vh] touch-scroll relative">
            <table className="w-full text-left text-[13px] border-collapse">
            <thead className="sticky top-0 z-10 bg-[#F8FAFC] shadow-[0_1px_0_0_#CBD5E1]">
              <tr className="bg-[#F8FAFC] text-[#334155]">
                <th className="py-3 px-4 font-semibold bg-[#F8FAFC]">Ujian</th>
                <th className="py-3 px-4 font-semibold text-center w-28 bg-[#F8FAFC]">Kelas</th>
                <th className="py-3 px-4 font-semibold text-center w-64 bg-[#F8FAFC]">Status Pemeriksaan</th>
                <th className="py-3 px-4 font-semibold text-center w-48 bg-[#F8FAFC]">Status Publikasi</th>
                <th className="py-3 px-4 font-semibold text-right w-64 bg-[#F8FAFC]">Aksi</th>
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

        {/* Pedoman Publikasi Hasil Ujian */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#0D1526]">Pedoman Publikasi Hasil Ujian:</span>{' '}
            Hasil ujian hanya dapat dipublikasikan setelah pemeriksaan butir esai dan seluruh penilaian manual diselesaikan oleh dewan guru pengampu.
          </div>
        </div>

        {/* Modal Konfirmasi Publikasi (pubDlg) */}
        {activeModalItem && (
          <ModalDialog
            isOpen={true}
            onClose={() => setActiveModalItem(null)}
            title={`Publikasikan Hasil Ujian Kelas ${activeModalItem.cls}?`}
            maxWidth="max-w-lg"
            actions={
              <>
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
                  Publikasikan Hasil
                </button>
              </>
            }
          >
            <div className="space-y-3 text-[13px] text-[#334155] leading-relaxed">
              <p>
                Ringkasan kelengkapan saat ini: Perlu Diperiksa <b className="font-mono">2</b> · Terlambat menunggu keputusan <b className="font-mono">1</b> · Nilai Akhir selesai <b className="font-mono">24</b> dari <b className="font-mono">27</b>.
              </p>
            </div>
          </ModalDialog>
        )}
      </div>
    </AppShell>
  );
}
