'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { Modal } from '@/components/ui/modal';
import { AccessStatusBadge, OverrideBadge } from '@/components/ui/badge';
import { formatWitaDateTime } from '@/lib/utils';
import {
  Exam,
  ExamClassAccess,
  ClassGroup,
  AccessStatus,
  ManualOverrideStatus,
} from '@/types';
import {
  Radio,
  Clock,
  Play,
  Pause,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Check,
  AlertCircle,
  Loader2,
  Eye,
  SlidersHorizontal,
  Info,
} from 'lucide-react';

export default function ExamAccessControlPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [accesses, setAccesses] = useState<ExamClassAccess[]>([]);
  const [isLoadingExams, setIsLoadingExams] = useState(true);
  const [isLoadingAccess, setIsLoadingAccess] = useState(false);

  // Modal states
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
  const [isW13InfoModalOpen, setIsW13InfoModalOpen] = useState(false);
  const [selectedAccess, setSelectedAccess] = useState<ExamClassAccess | null>(null);

  // Form states - Schedule
  const [autoOpenTime, setAutoOpenTime] = useState('');
  const [autoCloseTime, setAutoCloseTime] = useState('');

  // Form states - Override
  const [overrideStatus, setOverrideStatus] = useState<ManualOverrideStatus>('FORCE_OPEN');
  const [overrideReason, setOverrideReason] = useState('Insiden jaringan / penyesuaian kelas');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Load active exams and classes
  useEffect(() => {
    async function initData() {
      try {
        const [examRes, classRes]: any = await Promise.all([
          apiClient.get('/exams'),
          apiClient.get('/admin/classes'),
        ]);

        if (examRes?.success) {
          setExams(examRes.data);
          if (examRes.data.length > 0) {
            setSelectedExamId(examRes.data[0].id);
          }
        }
        if (classRes?.success) {
          setClasses(classRes.data);
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'Gagal memuat daftar ujian.');
      } finally {
        setIsLoadingExams(false);
      }
    }

    initData();
  }, []);

  // 2. Load Exam Class Accesses for selected exam
  const loadAccesses = useCallback(async (examId: string) => {
    if (!examId) return;
    setIsLoadingAccess(true);
    setErrorMessage(null);
    try {
      const res: any = await apiClient.get(`/exam-access?exam_id=${examId}`);
      if (res?.success) {
        setAccesses(res.data);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat status akses ujian rombel.');
    } finally {
      setIsLoadingAccess(false);
    }
  }, []);

  useEffect(() => {
    if (selectedExamId) {
      loadAccesses(selectedExamId);
    }
  }, [selectedExamId, loadAccesses]);

  // Handle direct status change (OPEN, ACCESS_CLOSED, COMPLETED)
  const handleUpdateStatus = async (access: ExamClassAccess, nextStatus: AccessStatus) => {
    if (nextStatus === 'COMPLETED') {
      if (!confirm(`Selesaikan ujian Kelas ${access.class_name} secara permanen? Siswa tidak akan dapat mengakses kembali.`)) {
        return;
      }
    }

    setSuccessMessage(null);
    setErrorMessage(null);
    try {
      const res: any = await apiClient.patch(`/exam-access/${access.id}`, {
        access_status: nextStatus,
      });

      if (res?.success) {
        setSuccessMessage(`Status akses Kelas ${access.class_name} berhasil diubah ke ${nextStatus}.`);
        loadAccesses(selectedExamId);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengubah status akses.');
    }
  };

  // Handle Schedule modal submit
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccess) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const payload: any = {
        auto_open_at: autoOpenTime ? new Date(autoOpenTime).toISOString() : null,
        auto_close_at: autoCloseTime ? new Date(autoCloseTime).toISOString() : null,
      };

      const res: any = await apiClient.patch(`/exam-access/${selectedAccess.id}`, payload);
      if (res?.success) {
        setSuccessMessage(`Jadwal otomatis Kelas ${selectedAccess.class_name} berhasil diperbarui.`);
        setIsScheduleModalOpen(false);
        loadAccesses(selectedExamId);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyimpan jadwal otomatis.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Override modal submit
  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccess) return;

    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res: any = await apiClient.post(`/exam-access/${selectedAccess.id}/override`, {
        override_status: overrideStatus,
        reason: overrideReason.trim(),
      });

      if (res?.success) {
        setSuccessMessage(
          `Override ${overrideStatus} berhasil dipasang untuk Kelas ${selectedAccess.class_name} (D-59).`
        );
        setIsOverrideModalOpen(false);
        loadAccesses(selectedExamId);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memasang override manual.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Reset Override
  const handleResetOverride = async (access: ExamClassAccess) => {
    if (!confirm(`Hapus override manual Kelas ${access.class_name} dan kembalikan ke jadwal otomatis?`)) {
      return;
    }

    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const res: any = await apiClient.post(`/exam-access/${access.id}/reset-override`);
      if (res?.success) {
        setSuccessMessage(`Override manual Kelas ${access.class_name} berhasil dicabut.`);
        loadAccesses(selectedExamId);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal me-reset override manual.');
    }
  };

  const selectedExam = exams.find((e) => e.id === selectedExamId);

  return (
    <AdminLayout>
      {/* Page Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Kontrol Akses Ujian Per Rombel</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              Layar W11
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pengaturan buka/tutup akses, jadwal otomatis, & override manual 8 rombel SDIT Al-Farih (D-39, D-59)
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-xs text-emerald-800 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-xs text-rose-800 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {/* Exam Selector Dropdown Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Pilih Ujian Aktif
          </label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            disabled={isLoadingExams || exams.length === 0}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            {exams.length === 0 ? (
              <option value="">Belum ada wadah ujian aktif dari Guru</option>
            ) : (
              exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} — {ex.subject_name || 'Mapel'} ({ex.duration_minutes} Menit)
                </option>
              ))
            )}
          </select>
        </div>

        {selectedExam && (
          <div className="flex items-center gap-4 text-xs text-slate-600 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-400 font-medium">Mata Pelajaran:</span>{' '}
              <span className="font-bold text-slate-800">{selectedExam.subject_name || 'Umum'}</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <div>
              <span className="text-slate-400 font-medium">Durasi:</span>{' '}
              <span className="font-bold text-slate-800">{selectedExam.duration_minutes} Menit</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <div>
              <span className="text-slate-400 font-medium">Passing Score:</span>{' '}
              <span className="font-bold text-emerald-700">{selectedExam.passing_score}</span>
            </div>
          </div>
        )}
      </div>

      {/* Class Access Cards Grid (8 Rombel) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {isLoadingAccess ? (
          <div className="col-span-full py-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
            <span>Memuat matriks akses 8 rombel...</span>
          </div>
        ) : accesses.length === 0 ? (
          <div className="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center">
            <Radio className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">Wadah ujian ini belum ditautkan ke rombel kelas.</p>
            <p className="text-xs text-slate-400 mt-1">Ujian yang dibuat oleh Guru akan tampil status kelasnya di sini.</p>
          </div>
        ) : (
          accesses.map((acc) => (
            <div
              key={acc.id}
              className={`bg-white rounded-2xl border transition-shadow shadow-sm flex flex-col justify-between overflow-hidden ${
                acc.access_status === 'OPEN'
                  ? 'border-emerald-300 ring-1 ring-emerald-500/20'
                  : acc.access_status === 'COMPLETED'
                  ? 'border-slate-200 bg-slate-50/50'
                  : 'border-slate-200'
              }`}
            >
              {/* Card Header */}
              <div className="p-5 border-b border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-slate-900 text-sm">
                    {acc.class_name}
                  </div>
                  <AccessStatusBadge status={acc.access_status} />
                </div>

                <h3 className="text-base font-bold text-slate-900">Kelas {acc.class_name}</h3>

                {/* Override indicator */}
                {acc.is_manual_override && (
                  <div className="mt-2">
                    <OverrideBadge status={acc.manual_override_status} />
                  </div>
                )}

                {/* Schedule info */}
                <div className="mt-4 space-y-1.5 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span>Buka Otomatis:</span>
                    <span className="font-semibold text-slate-700">
                      {acc.auto_open_at ? formatWitaDateTime(acc.auto_open_at) : 'Manual'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tutup Otomatis:</span>
                    <span className="font-semibold text-slate-700">
                      {acc.auto_close_at ? formatWitaDateTime(acc.auto_close_at) : 'Manual'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="p-4 bg-slate-50/50 space-y-2 border-t border-slate-100">
                {/* Status Switch Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  {acc.access_status !== 'OPEN' ? (
                    <button
                      onClick={() => handleUpdateStatus(acc, 'OPEN')}
                      disabled={acc.access_status === 'COMPLETED'}
                      className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Buka Akses</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus(acc, 'ACCESS_CLOSED')}
                      className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Tutup Akses</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleUpdateStatus(acc, 'COMPLETED')}
                    disabled={acc.access_status === 'COMPLETED'}
                    className="py-1.5 px-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Selesaikan</span>
                  </button>
                </div>

                {/* Secondary tools (Schedule & Override) */}
                <div className="flex items-center gap-1 pt-1">
                  <button
                    onClick={() => {
                      setSelectedAccess(acc);
                      setAutoOpenTime(acc.auto_open_at ? acc.auto_open_at.substring(0, 16) : '');
                      setAutoCloseTime(acc.auto_close_at ? acc.auto_close_at.substring(0, 16) : '');
                      setIsScheduleModalOpen(true);
                    }}
                    className="flex-1 py-1.5 px-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span>Jadwal</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedAccess(acc);
                      setOverrideStatus(acc.manual_override_status || 'FORCE_OPEN');
                      setIsOverrideModalOpen(true);
                    }}
                    className="flex-1 py-1.5 px-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                  >
                    <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                    <span>Override (D-59)</span>
                  </button>

                  {acc.is_manual_override && (
                    <button
                      onClick={() => handleResetOverride(acc)}
                      className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg text-[11px] transition-colors"
                      title="Reset Override Manual"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* W13 Nav Slot per D-71 */}
                <div className="pt-2 border-t border-slate-200/60">
                  <button
                    onClick={() => {
                      setSelectedAccess(acc);
                      setIsW13InfoModalOpen(true);
                    }}
                    className="w-full py-1.5 text-center text-xs font-semibold text-emerald-700 hover:text-emerald-900 bg-emerald-50/70 hover:bg-emerald-100/70 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Pemantauan Siswa (W13)</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal 1: Jadwal Otomatis */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title={`Jadwal Akses Otomatis: Kelas ${selectedAccess?.class_name}`}
        description="Penyetelan waktu pembukaan dan penutupan otomatis (WITA)"
      >
        <form onSubmit={handleSaveSchedule} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Waktu Buka Otomatis (auto_open_at)
            </label>
            <input
              type="datetime-local"
              value={autoOpenTime}
              onChange={(e) => setAutoOpenTime(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Waktu Tutup Otomatis (auto_close_at)
            </label>
            <input
              type="datetime-local"
              value={autoCloseTime}
              onChange={(e) => setAutoCloseTime(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsScheduleModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan Jadwal</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Pasang Override Manual (D-59) */}
      <Modal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
        title={`Override Manual Admin: Kelas ${selectedAccess?.class_name}`}
        description="Preseden manual Admin memiliki prioritas di atas jadwal scheduler (D-59)"
      >
        <form onSubmit={handleSaveOverride} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Pilihan Status Override
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-3 rounded-xl border cursor-pointer text-xs flex flex-col gap-1 ${
                  overrideStatus === 'FORCE_OPEN'
                    ? 'border-purple-500 bg-purple-50/50 text-purple-900 font-bold'
                    : 'border-slate-200 bg-slate-50 text-slate-600 font-medium'
                }`}
              >
                <input
                  type="radio"
                  name="override_status"
                  value="FORCE_OPEN"
                  checked={overrideStatus === 'FORCE_OPEN'}
                  onChange={() => setOverrideStatus('FORCE_OPEN')}
                  className="sr-only"
                />
                <span className="flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-purple-600" />
                  FORCE_OPEN
                </span>
                <span className="text-[10px] text-slate-500 font-normal">
                  Paksa buka ujian mengabaikan jam buka/tutup otomatis
                </span>
              </label>

              <label
                className={`p-3 rounded-xl border cursor-pointer text-xs flex flex-col gap-1 ${
                  overrideStatus === 'LOCKED_CLOSED'
                    ? 'border-rose-500 bg-rose-50/50 text-rose-900 font-bold'
                    : 'border-slate-200 bg-slate-50 text-slate-600 font-medium'
                }`}
              >
                <input
                  type="radio"
                  name="override_status"
                  value="LOCKED_CLOSED"
                  checked={overrideStatus === 'LOCKED_CLOSED'}
                  onChange={() => setOverrideStatus('LOCKED_CLOSED')}
                  className="sr-only"
                />
                <span className="flex items-center gap-1.5">
                  <Pause className="w-3.5 h-3.5 text-rose-600" />
                  LOCKED_CLOSED
                </span>
                <span className="text-[10px] text-slate-500 font-normal">
                  Kunci tutup ujian dari akses siswa baru
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alasan Override (Audit Trail)
            </label>
            <input
              type="text"
              required
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="Contoh: Gangguan jaringan sekolah / dispensasi kelas"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsOverrideModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Memasang Override...</span>
                </>
              ) : (
                <span>Pasang Override Manual</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 3: Info W13 Pemantauan Siswa (D-71) */}
      <Modal
        isOpen={isW13InfoModalOpen}
        onClose={() => setIsW13InfoModalOpen(false)}
        title={`Pemantauan Pengerjaan Siswa (W13): Kelas ${selectedAccess?.class_name}`}
        description="Status modul pemantauan detail per siswa (D-71)"
        maxWidth="md"
      >
        <div className="space-y-4 py-2">
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3 text-xs text-emerald-800 leading-relaxed">
            <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-emerald-950 mb-1">
                Ketetapan Resmi Pemilik Proyek (D-71):
              </p>
              <p>
                Layar W13 dialokasikan pada tiket **ST4-12 (Portal Guru & Penilaian)** sebagai modul bersama Guru dan Admin.
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2 text-slate-700">
            <p className="font-bold text-slate-900">4 Syarat Wajib Akses Admin pada ST4-12:</p>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>Admin dapat melihat daftar siswa yang sedang aktif mengerjakan (*read-only*).</li>
              <li>Admin dilarang menilai jawaban esai siswa.</li>
              <li>Admin dilarang mengubah skor atau mempublikasikan nilai ujian (RBAC D-50).</li>
              <li>Backend menyediakan endpoint otorisasi read-only khusus Admin tanpa membuka endpoint Guru.</li>
            </ul>
          </div>

          <p className="text-[11px] text-slate-500 italic">
            Operasional pembukaan kelas ujian ditangani 100% oleh halaman Kontrol Akses (W11) ini.
          </p>

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => setIsW13InfoModalOpen(false)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}
