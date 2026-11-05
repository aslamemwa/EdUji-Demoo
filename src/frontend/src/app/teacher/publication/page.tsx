'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { MOCK_EXAMS } from '@/lib/mock-exams';
import { Send, CheckCircle2, FileSearch, ArrowRight, Info, AlertTriangle } from 'lucide-react';

export default function TeacherPublicationPage() {
  const [publishedMap, setPublishedMap] = useState<Record<string, boolean>>({});

  // Ujian yang siap dipublikasikan
  const publicationList = [
    {
      examId: 'e2',
      title: 'Ulangan IPAS Siklus Air',
      subject: 'IPAS',
      cls: '5A',
      submittedCount: 3,
      ungradedCount: 2,
      status: 'Belum dipublikasikan',
    },
    {
      examId: 'e1',
      title: 'Latihan Matematika Bab Pecahan',
      subject: 'Matematika',
      cls: '4A',
      submittedCount: 30,
      ungradedCount: 0,
      status: 'Belum dipublikasikan',
    },
    {
      examId: 'e3',
      title: 'Evaluasi Fikih Ibadah Shalat',
      subject: 'Pendidikan Agama Islam',
      cls: '3A',
      submittedCount: 28,
      ungradedCount: 0,
      status: 'Belum dipublikasikan',
    },
  ];

  const handlePublish = (key: string) => {
    setPublishedMap((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/publication">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase">
                Layar W17
              </span>
              <span className="text-[12px] text-[#64748B]">Publikasi Hasil Ujian</span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Publikasi Hasil Ujian Lintas Rombel
            </h1>
            <p className="text-[13px] text-[#64748B]">
              Daftar ujian lintas kelas yang hasilnya belum dipublikasikan ke aplikasi siswa
            </p>
          </div>

          <Link
            href="/teacher/results"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
          >
            <span>Tabel Rekap Nilai</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
          </Link>
        </div>

        {/* Guidance notice */}
        <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12.5px] text-[#475569] leading-relaxed">
          Pilih <b>Buka Detail Ujian</b> untuk memeriksa nilai akhir siswa, lalu publikasikan hasil melalui tombol
          <b> Publikasi Hasil</b> pada ujian terkait (kepatuhan D-47).
        </div>

        {/* Table of exams pending publication */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                <th className="py-3 px-4 font-semibold">Paket Ujian</th>
                <th className="py-3 px-4 font-semibold text-center w-28">Kelas</th>
                <th className="py-3 px-4 font-semibold text-center w-64">Status Pemeriksaan</th>
                <th className="py-3 px-4 font-semibold text-center w-48">Status Publikasi</th>
                <th className="py-3 px-4 font-semibold text-right w-48">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {publicationList.map((item) => {
                const key = `${item.examId}-${item.cls}`;
                const isItemPublished = publishedMap[key];

                return (
                  <tr key={key} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#0D1526]">{item.title}</div>
                      <div className="text-[11px] text-[#64748B]">{item.subject}</div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="font-mono font-semibold px-2 py-0.5 bg-[#F1F5F9] text-[#334155] rounded text-[12px]">
                        Kelas {item.cls}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {item.ungradedCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                          <FileSearch className="w-3.5 h-3.5 text-[#D97706]" />
                          <span>{item.ungradedCount} siswa belum diperiksa</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                          <span>Siap dipublikasikan (0 tertunda)</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {isItemPublished ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Sudah Dipublikasikan</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded">
                          Belum dipublikasikan
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/teacher/results?exam=${item.examId}&class=${item.cls}`}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                        >
                          Buka Detail
                        </Link>

                        {!isItemPublished && (
                          <button
                            type="button"
                            onClick={() => handlePublish(key)}
                            className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-semibold text-white bg-[#2563EB] rounded hover:bg-[#1D4ED8] transition-colors"
                          >
                            <Send className="w-3 h-3" />
                            <span>Rilis Hasil</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Note on authority */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] space-y-1">
          <div className="font-semibold text-[#0D1526] flex items-center gap-1.5">
            <Info className="w-4 h-4 text-[#2563EB]" />
            <span>Kewenangan Publikasi Nilai (OQ-18):</span>
          </div>
          <p>
            Guru pengampu berwenang memeriksa dan menetapkan nilai akhir (esai & isian). Publikasi hasil ke siswa
            dapat dilakukan setelah seluruh butir esai berstatus <b>Selesai Dinilai</b> demi menjamin keadilan evaluasi.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
