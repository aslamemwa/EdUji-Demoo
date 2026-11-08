'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import {
  RemedialGrant,
  INITIAL_REMEDIAL_GRANTS,
  ROSTER_STUDENTS,
  StudentRosterItem,
} from '@/lib/mock-grading';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  ShieldAlert,
} from 'lucide-react';

const CLASSES = ['4A', '4B', '5A', '5B', '3A', '3B', '6A', '6B'];
const EXAMS = [
  'Latihan Matematika Bab Pecahan',
  'Ulangan IPAS Siklus Air',
  'Evaluasi Bahasa Indonesia',
];

function NewRemedialGrantInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramStudent = searchParams.get('student');
  const paramClass = searchParams.get('class');
  const paramExam = searchParams.get('exam');

  const [grants, setGrants] = useState<RemedialGrant[]>(INITIAL_REMEDIAL_GRANTS);

  // Form State
  const [selectedClass, setSelectedClass] = useState<string>(paramClass || '4A');
  const [selectedStudentUid, setSelectedStudentUid] = useState<string>('');
  const [selectedExam, setSelectedExam] = useState<string>(paramExam || EXAMS[0]);
  const [expiryOption, setExpiryOption] = useState<'endOfDay' | 'custom'>('endOfDay');
  const [customExpiry, setCustomExpiry] = useState<string>('');
  const [allowOutsideHours, setAllowOutsideHours] = useState<boolean>(false);

  // Sync state dari localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_remedial_grants');
        if (stored) {
          setGrants(JSON.parse(stored) as RemedialGrant[]);
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Pre-select student if param passed
  useEffect(() => {
    if (paramStudent) {
      const found = ROSTER_STUDENTS.find(
        (s) => s.name.toLowerCase() === paramStudent.toLowerCase() || s.sid.toLowerCase() === paramStudent.toLowerCase()
      );
      if (found) {
        setSelectedClass(found.cls);
        setSelectedStudentUid(found.uid);
      }
    }
  }, [paramStudent]);

  // Filter roster siswa berdasarkan kelas yang dipilih
  const classStudents = ROSTER_STUDENTS.filter((s) => s.cls === selectedClass);

  // Set default student saat class berubah atau inisialisasi
  useEffect(() => {
    if (classStudents.length > 0) {
      // Jika siswa saat ini tidak ada di kelas baru, ganti ke siswa pertama kelas tersebut
      if (!classStudents.some((s) => s.uid === selectedStudentUid)) {
        setSelectedStudentUid(classStudents[0].uid);
      }
    } else {
      setSelectedStudentUid('');
    }
  }, [selectedClass, classStudents, selectedStudentUid]);

  const targetStudent = classStudents.find((s) => s.uid === selectedStudentUid) || classStudents[0] || null;

  // Cek duplikasi izin aktif (D-46)
  const isDuplicateActive = grants.some((g) => {
    if (g.examTitle !== selectedExam || g.status !== 'ACTIVE') return false;
    if (targetStudent) {
      if (g.uid && targetStudent.uid) return g.uid === targetStudent.uid;
      if (g.sid && targetStudent.sid) return g.sid.toLowerCase() === targetStudent.sid.toLowerCase();
      return g.studentName === targetStudent.name && g.cls === targetStudent.cls;
    }
    return false;
  });

  const untilText =
    expiryOption === 'endOfDay'
      ? 'Akhir hari sekolah (15.30 WITA)'
      : customExpiry.trim() || '(isi tanggal/jam)';

  const handleSave = () => {
    if (!targetStudent || isDuplicateActive) return;

    const newGrant: RemedialGrant = {
      id: 'g' + Date.now(),
      studentName: targetStudent.name,
      sid: targetStudent.sid,
      uid: targetStudent.uid,
      cls: selectedClass,
      examTitle: selectedExam,
      quota: '+1',
      until: untilText,
      allowOutsideHours: allowOutsideHours,
      status: 'ACTIVE',
      issuedAt: 'Baru saja',
    };

    const updated = [newGrant, ...grants];
    setGrants(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_remedial_grants', JSON.stringify(updated));
        sessionStorage.setItem(
          'eduji_remedial_toast',
          `Izin remedial berhasil disimpan untuk ${targetStudent.name} (ID: ${targetStudent.sid}).`
        );
      } catch (e) {
        // ignore
      }
    }

    router.push('/teacher/remedial');
  };

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/remedial">
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <h1 className="text-[20px] font-bold text-[#0D1526]">
              Beri Izin Remedial
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Pilih kelas, siswa, ujian, serta batas waktu berlakunya izin remedial
            </p>
          </div>

          <Link
            href="/teacher/remedial"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Kembali ke Daftar</span>
          </Link>
        </div>

        {/* Form Wizard Container */}
        <div className="p-4 sm:p-6 bg-white border border-[#CBD5E1] rounded-[8px] space-y-6 shadow-sm">
          {/* Step 1 & Step 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rc" className="block text-[12.5px] font-semibold text-[#334155] mb-1.5">
                <span className="inline-flex items-center justify-center w-5 h-5 bg-[#2563EB] text-white rounded-full text-[11px] font-bold mr-1.5">
                  1
                </span>
                <b>Pilih Kelompok Kelas</b>
              </label>
              <select
                id="rc"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 text-[13.5px] text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {CLASSES.map((c) => (
                  <option key={c} value={c}>
                    Kelas {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rs" className="block text-[12.5px] font-semibold text-[#334155] mb-1.5">
                <span className="inline-flex items-center justify-center w-5 h-5 bg-[#2563EB] text-white rounded-full text-[11px] font-bold mr-1.5">
                  2
                </span>
                <b>Pilih Siswa (Roster Admin)</b>
              </label>
              <select
                id="rs"
                value={selectedStudentUid}
                onChange={(e) => setSelectedStudentUid(e.target.value)}
                className="w-full px-3 py-2 text-[13.5px] text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {classStudents.length > 0 ? (
                  classStudents.map((s) => (
                    <option key={s.uid} value={s.uid}>
                      {s.name} (ID: {s.sid})
                    </option>
                  ))
                ) : (
                  <option value="">(Belum ada siswa di Kelas {selectedClass})</option>
                )}
              </select>
            </div>
          </div>

          {/* Step 3: Pilih Ujian */}
          <div>
            <label htmlFor="re" className="block text-[12.5px] font-semibold text-[#334155] mb-1.5">
              <span className="inline-flex items-center justify-center w-5 h-5 bg-[#2563EB] text-white rounded-full text-[11px] font-bold mr-1.5">
                3
              </span>
              <b>Pilih Ujian</b>
            </label>
            <select
              id="re"
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full max-w-md px-3 py-2 text-[13.5px] text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {EXAMS.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
          </div>

          {/* Step 4: Aturan Izin & Masa Berlaku */}
          <div className="space-y-3 pt-2 border-t border-[#CBD5E1]">
            <div className="text-[13px] text-[#0D1526]">
              <span className="inline-flex items-center justify-center w-5 h-5 bg-[#2563EB] text-white rounded-full text-[11px] font-bold mr-1.5">
                4
              </span>
              <b>Aturan Izin & Masa Berlaku</b> — Percobaan tambahan:{' '}
              <b className="font-mono text-[#2563EB]">+1 percobaan</b> (tetap)
            </div>

            <div className="space-y-2.5 pl-6">
              <label className="flex items-center gap-2 text-[13px] text-[#334155] cursor-pointer">
                <input
                  type="radio"
                  name="rv"
                  checked={expiryOption === 'endOfDay'}
                  onChange={() => setExpiryOption('endOfDay')}
                  className="w-4 h-4 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Berlaku sampai akhir hari sekolah (15.30 WITA)</span>
              </label>

              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#334155]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rv"
                    checked={expiryOption === 'custom'}
                    onChange={() => setExpiryOption('custom')}
                    className="w-4 h-4 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                  <span>Berlaku sampai tanggal & jam tertentu:</span>
                </label>
                <input
                  type="text"
                  value={customExpiry}
                  onChange={(e) => {
                    setCustomExpiry(e.target.value);
                    setExpiryOption('custom');
                  }}
                  placeholder="mis. 21 Okt 15.00 WITA"
                  className="px-2.5 py-1 text-[12.5px] border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 text-[13px] text-[#334155] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allowOutsideHours}
                    onChange={(e) => setAllowOutsideHours(e.target.checked)}
                    className="w-4 h-4 text-[#2563EB] rounded focus:ring-[#2563EB]"
                  />
                  <span>
                    Izinkan pengerjaan di luar jam operasional sekolah{' '}
                    <span className="text-[11.5px] text-[#64748B]">(default: nonaktif / tidak dicentang, D-42)</span>
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Step 5: Ringkasan Izin Sebelum Konfirmasi */}
          <div className="space-y-2 pt-2 border-t border-[#CBD5E1]">
            <div className="text-[13px] text-[#0D1526]">
              <span className="inline-flex items-center justify-center w-5 h-5 bg-[#2563EB] text-white rounded-full text-[11px] font-bold mr-1.5">
                5
              </span>
              <b>Ringkasan Izin Sebelum Konfirmasi</b>
            </div>

            <div className="p-4 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-2 text-[13px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="text-[#64748B] block text-[11.5px] uppercase">Siswa Target</span>
                  <div className="font-bold text-[#0D1526]">
                    {targetStudent ? (
                      <>
                        {targetStudent.name}{' '}
                        <span className="text-[#64748B] font-mono font-normal">(ID: {targetStudent.sid})</span>{' '}
                        (Kelas {selectedClass})
                      </>
                    ) : (
                      '—'
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-[#64748B] block text-[11.5px] uppercase">Ujian</span>
                  <div className="font-bold text-[#0D1526]">{selectedExam}</div>
                </div>

                <div>
                  <span className="text-[#64748B] block text-[11.5px] uppercase">Kuota Percobaan</span>
                  <div className="font-bold text-[#2563EB] font-mono">+1 percobaan baru (record terpisah)</div>
                </div>

                <div>
                  <span className="text-[#64748B] block text-[11.5px] uppercase">Masa Berlaku</span>
                  <div className="font-bold text-[#0D1526]">{untilText}</div>
                </div>

                <div className="sm:col-span-2">
                  <span className="text-[#64748B] block text-[11.5px] uppercase">Akses Luar Jam</span>
                  <div className="font-semibold text-[#0D1526]">
                    {allowOutsideHours ? 'Diizinkan (eksplisit)' : 'Tidak diizinkan (mengikuti jam operasional)'}
                  </div>
                </div>
              </div>

              <p className="text-[11.5px] text-[#64748B] pt-1 border-t border-[#E2E8F0]">
                Izin ini hanya membuka akses untuk siswa di atas dan TIDAK membuka ujian bagi siswa lain.
              </p>

              {/* Duplicate Prevention Alert */}
              {isDuplicateActive && (
                <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-[4px] text-[12px] text-[#92400E] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <div>
                    <b>Pencegahan Izin Ganda:</b> Siswa ini sudah memiliki izin berstatus <b>Izin Aktif</b> untuk ujian tersebut. Cabut izin lama terlebih dahulu atau tinjau riwayatnya.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[#CBD5E1]">
            <Link
              href="/teacher/remedial"
              className="px-4 py-2 text-[12.5px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              Batal
            </Link>

            <button
              type="button"
              disabled={!targetStudent || isDuplicateActive}
              onClick={handleSave}
              className="px-4 py-2 text-[12.5px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              Konfirmasi & Simpan Izin
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

export default function TeacherNewRemedialGrantPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat formulir izin remedial...</div>}>
      <NewRemedialGrantInner />
    </Suspense>
  );
}
