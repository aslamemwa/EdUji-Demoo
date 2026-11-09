'use client';

import React from 'react';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { FileSpreadsheet, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { SCHOOL_METADATA, StudentExamResult, GradingItem } from '@/lib/mock-grading';

interface ExcelPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  examTitle: string;
  subject: string;
  cls: string;
  students: StudentExamResult[];
  gradingItems: GradingItem[];
}

export const ExcelPreviewModal: React.FC<ExcelPreviewModalProps> = ({
  isOpen,
  onClose,
  examTitle,
  subject,
  cls,
  students,
  gradingItems,
}) => {
  // Hitung nilai akhir & status per siswa
  const rows = students
    .filter((s) => s.cls === cls)
    .map((s, idx) => {
      const studentItems = gradingItems.filter((g) => g.student === s.studentName);
      const pendingCount = studentItems.filter((g) => g.status === 'NEEDS_REVIEW').length;
      const manualPoints = studentItems.reduce(
        (sum, g) => sum + (g.status === 'DONE' && g.score !== null ? g.score : 0),
        0
      );
      const isFinal = pendingCount === 0;
      const finalScore = isFinal ? s.baseObjectiveScore + manualPoints : null;
      const isPass = finalScore !== null ? finalScore >= SCHOOL_METADATA.kkm : null;

      return {
        no: idx + 1,
        nisn: s.nisn,
        name: s.studentName,
        objective: s.baseObjectiveScore,
        manual: studentItems.length > 0 ? manualPoints : '-',
        finalScore: isFinal ? finalScore : 'Belum Final',
        kkm: SCHOOL_METADATA.kkm,
        status: isFinal ? (isPass ? 'TUNTAS' : 'REMEDIAL') : 'MENUNGGU KOREKSI',
        isFinal,
        isPass,
      };
    });

  const finalRows = rows.filter((r) => r.isFinal && typeof r.finalScore === 'number');
  const avgScore =
    finalRows.length > 0
      ? (
          finalRows.reduce((sum, r) => sum + (r.finalScore as number), 0) /
          finalRows.length
        ).toFixed(1)
      : '—';
  const maxScore =
    finalRows.length > 0
      ? Math.max(...finalRows.map((r) => r.finalScore as number))
      : '—';
  const minScore =
    finalRows.length > 0
      ? Math.min(...finalRows.map((r) => r.finalScore as number))
      : '—';
  const passPercentage =
    finalRows.length > 0
      ? (
          (finalRows.filter((r) => r.isPass).length / finalRows.length) *
          100
        ).toFixed(0) + '%'
      : '—';

  const handleDownloadCsv = () => {
    const filename = `Rekap_Nilai_SDIT_AlFarih_Kelas_${cls}_${subject.replace(/\s+/g, '_')}.csv`;
    const headerLines = [
      `"${SCHOOL_METADATA.foundation}"`,
      `"${SCHOOL_METADATA.name}"`,
      `"REKAPITULASI EVALUASI HASIL BELAJAR SISWA"`,
      `"Mata Pelajaran: ${subject}","Kelas: ${cls}","KKM: ${SCHOOL_METADATA.kkm}"`,
      `"Ujian: ${examTitle}","Guru Pengampu: ${SCHOOL_METADATA.teacher}"`,
      '',
      '"No","NISN","Nama Lengkap","Skor Objektif (Auto)","Skor Uraian/Manual","Nilai Akhir","KKM","Keterangan"',
    ];

    const dataLines = rows.map(
      (r) =>
        `"${r.no}","${r.nisn}","${r.name}","${r.objective}","${r.manual}","${r.finalScore}","${r.kkm}","${r.status}"`
    );

    const footerLines = [
      '',
      `"Ringkasan Statistik Kelas:"`,
      `"Rata-rata Nilai: ${avgScore}"`,
      `"Nilai Tertinggi: ${maxScore}"`,
      `"Nilai Terendah: ${minScore}"`,
      `"Persentase Ketuntasan: ${passPercentage}"`,
    ];

    const csvContent = '\uFEFF' + [...headerLines, ...dataLines, ...footerLines].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title="Pratinjau Berkas Excel Rekap Nilai Resmi"
      maxWidth="max-w-4xl"
    >
      <div className="space-y-4 text-[#0D1526]">
        {/* Subheader info bar */}
        <div className="flex items-center justify-between p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[6px]">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#16A34A]" />
            <div>
              <div className="text-[13px] font-semibold text-[#166534]">
                Format Standar Ekspor SDIT Al-Farih (Kepatuhan D-65)
              </div>
              <div className="text-[12px] text-[#15803D]">
                Mata Pelajaran: <b>{subject}</b> · Kelas: <b>{cls}</b> · KKM: <b>{SCHOOL_METADATA.kkm}</b>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#16A34A] text-white text-[12px] font-semibold rounded-[4px] hover:bg-[#15803D] transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Berkas (.csv / Excel)</span>
          </button>
        </div>

        {/* Excel Spreadsheet Simulated Container */}
        <div className="border border-[#CBD5E1] rounded-[6px] overflow-hidden bg-white shadow-sm font-sans">
          {/* Excel Mock Toolbar Ribbon */}
          <div className="flex items-center justify-between px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] text-[#64748B]">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#16A34A] bg-[#DCFCE7] px-2 py-0.5 rounded text-[11px]">
                XLSX
              </span>
              <span className="font-mono text-[#334155]">
                Rekap_Nilai_{cls}_{subject.replace(/\s+/g, '_')}.xlsx
              </span>
            </div>
            <div className="text-[11px] text-[#64748B]">
              SDIT Al-Farih Tanjung Selor · Kepatuhan D-65
            </div>
          </div>

          {/* Sheet Preview Body */}
          <div className="p-4 overflow-x-auto overflow-y-auto max-h-[58vh] relative">
            {/* Kop Madrasah */}
            <div className="text-center pb-4 mb-4 border-b border-dashed border-[#CBD5E1]">
              <div className="text-[11px] font-bold text-[#64748B] tracking-wider uppercase">
                {SCHOOL_METADATA.foundation}
              </div>
              <div className="text-[16px] font-extrabold text-[#0D1526] tracking-wide">
                {SCHOOL_METADATA.name}
              </div>
              <div className="text-[12px] text-[#475569] italic">
                {SCHOOL_METADATA.address} · NPSN: {SCHOOL_METADATA.npsn}
              </div>
              <div className="mt-2 text-[13px] font-bold text-[#1E293B] uppercase underline decoration-2">
                REKAPITULASI EVALUASI HASIL BELAJAR SISWA
              </div>
            </div>

            {/* Metadata Ringkas */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4 text-[12px] bg-[#F8FAFC] p-2.5 rounded border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block">Ujian:</span>
                <span className="font-semibold text-[#0D1526]">{examTitle}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Mata Pelajaran:</span>
                <span className="font-semibold text-[#0D1526]">{subject}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Kelas / Rombel:</span>
                <span className="font-semibold text-[#0D1526]">Kelas {cls}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Kriteria Ketuntasan (KKM):</span>
                <span className="font-semibold text-[#16A34A]">{SCHOOL_METADATA.kkm}</span>
              </div>
            </div>

            {/* Table Grid */}
            <table className="w-full text-left text-[12px] border-collapse">
              <thead className="sticky top-0 z-10 bg-[#F1F5F9] shadow-[0_1px_0_0_#CBD5E1]">
                <tr className="bg-[#F1F5F9] text-[#1E293B]">
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] text-center w-10 bg-[#F1F5F9]">No</th>
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] w-28 bg-[#F1F5F9]">NISN</th>
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] bg-[#F1F5F9]">Nama Lengkap Siswa</th>
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] text-center w-28 bg-[#F1F5F9]">Skor Objektif</th>
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] text-center w-28 bg-[#F1F5F9]">Skor Manual</th>
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] text-center w-28 bg-[#F1F5F9]">Nilai Akhir</th>
                  <th className="py-2 px-2.5 font-bold border-r border-[#CBD5E1] text-center w-16 bg-[#F1F5F9]">KKM</th>
                  <th className="py-2 px-2.5 font-bold text-center w-32 bg-[#F1F5F9]">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {rows.map((r) => (
                  <tr key={r.nisn} className="hover:bg-[#F8FAFC]">
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] text-center font-mono">{r.no}</td>
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] font-mono text-[#475569]">{r.nisn}</td>
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] font-semibold text-[#0D1526]">{r.name}</td>
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] text-center font-mono">{r.objective}</td>
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] text-center font-mono">{r.manual}</td>
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] text-center font-mono font-bold">
                      {r.isFinal ? (
                        <span className={r.isPass ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                          {r.finalScore}
                        </span>
                      ) : (
                        <span className="text-[#D97706] italic text-[11px]">Belum Final</span>
                      )}
                    </td>
                    <td className="py-2 px-2.5 border-r border-[#E2E8F0] text-center font-mono text-[#64748B]">
                      {r.kkm}
                    </td>
                    <td className="py-2 px-2.5 text-center">
                      {r.isFinal ? (
                        r.isPass ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16A34A]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>TUNTAS</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626]">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>REMEDIAL</span>
                          </span>
                        )
                      ) : (
                        <span className="text-[11px] font-medium text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded">
                          Tunda Koreksi
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Statistik Agregat Bawah */}
            <div className="mt-4 pt-3 border-t border-[#CBD5E1] grid grid-cols-2 md:grid-cols-4 gap-3 bg-[#F8FAFC] p-3 rounded text-[12px]">
              <div>
                <span className="text-[#64748B] block">Rata-rata Kelas:</span>
                <span className="font-bold text-[#0D1526] text-[13px]">{avgScore}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Nilai Tertinggi:</span>
                <span className="font-bold text-[#16A34A] text-[13px]">{maxScore}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Nilai Terendah:</span>
                <span className="font-bold text-[#DC2626] text-[13px]">{minScore}</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Persentase Ketuntasan:</span>
                <span className="font-bold text-[#2563EB] text-[13px]">{passPercentage}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal footer actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-[12px] text-[#64748B]">
            Kepatuhan D-47: Butir esai yang belum dinilai tidak dihitung 0 diam-diam.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[6px] hover:bg-[#F8FAFC] transition-colors"
            >
              Tutup Pratinjau
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-semibold text-white bg-[#16A34A] rounded-[6px] hover:bg-[#15803D] transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Spreadsheet Resmi</span>
            </button>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
};
