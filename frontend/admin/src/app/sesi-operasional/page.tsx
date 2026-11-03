'use client';

import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { formatWitaDateTime } from '@/lib/utils';
import { OperationalSession } from '@/types';
import {
  Clock,
  ShieldAlert,
  AlertTriangle,
  Play,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Power,
  RefreshCw,
} from 'lucide-react';

export default function OperationalSessionPage() {
  const [session, setSession] = useState<OperationalSession | null>(null);
  const [lockTime, setLockTime] = useState('16:00');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadSession = async () => {
    try {
      const res: any = await apiClient.get('/operational-session');
      if (res?.success) {
        setSession(res.data);
        if (res.data.lock_time) {
          setLockTime(res.data.lock_time.substring(0, 5));
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat status sesi operasional.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const handleUpdateLockTime = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    setIsSaving(true);

    try {
      const formattedLockTime = `${lockTime}:00`;
      const res: any = await apiClient.patch('/admin/operational-session', {
        lock_time: formattedLockTime,
      });

      if (res?.success) {
        setSession(res.data);
        setSuccessMessage(`Batas jam penguncian harian berhasil diubah menjadi ${lockTime} WITA.`);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memperbarui jam penguncian.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEmergencyKillswitch = async () => {
    if (!session) return;
    const willClose = !session.is_manually_closed;

    const confirmText = willClose
      ? 'PERINGATAN DARURAT (D-69): Tindakan ini akan MENUTUP TOTAL seluruh akses ujian untuk SEMUA kelas tanpa terkecuali, melampaui seluruh override FORCE_OPEN kelas. Apakah Anda yakin ingin mengaktifkan penutupan darurat?'
      : 'Buka kembali sesi darurat? Sistem akan kembali mengikuti jadwal otomatis dan status override masing-masing kelas (D-69).';

    if (!confirm(confirmText)) return;

    setSuccessMessage(null);
    setErrorMessage(null);
    setIsSaving(true);

    try {
      const res: any = await apiClient.patch('/admin/operational-session', {
        is_manually_closed: willClose,
      });

      if (res?.success) {
        setSession(res.data);
        setSuccessMessage(
          willClose
            ? 'Penutupan darurat global BERHASIL DIAKTIFKAN. Seluruh akses ujian baru terkunci mutlak (D-69).'
            : 'Penutupan darurat global DINONAKTIFKAN. Sistem kembali ke mode operasional normal.'
        );
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengubah status sakelar darurat.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTriggerScheduler = async () => {
    setSuccessMessage(null);
    setErrorMessage(null);
    setIsEvaluating(true);

    try {
      const res: any = await apiClient.post('/admin/scheduler/evaluate');
      if (res?.success) {
        setSuccessMessage(
          `Evaluasi scheduler berhasil diproses: ${res.data?.actions_evaluated ?? 'Selesai'} aksi jadwal operasional diperbarui.`
        );
        loadSession();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memicu evaluasi jadwal scheduler.');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Sesi Operasional Harian Sekolah</h1>
        <p className="text-sm text-slate-500 mt-1">
          Pengaturan batas jam penguncian ujian & Sakelar Penutupan Darurat Global (D-28, D-43, D-69)
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Batas Jam Penguncian */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Batas Waktu Penguncian Harian</h3>
                <p className="text-xs text-slate-500">Batas jam berakhirnya pelaksanaan ujian sekolah (WITA)</p>
              </div>
            </div>

            <form onSubmit={handleUpdateLockTime} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jam Penguncian (Format 24 Jam WITA)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    required
                    value={lockTime}
                    onChange={(e) => setLockTime(e.target.value)}
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                  <span className="text-xs font-bold text-slate-600">WITA</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed">
                <span className="font-bold text-slate-800">Aturan Penguncian (D-43):</span> Ketika jam penguncian tercapai, sistem mencegah siswa memulai ujian baru, namun **tidak memutus siswa yang sedang mengerjakan**.
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving || isLoading}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center gap-2 transition-colors disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Jam Penguncian</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Card 2: Sakelar Darurat Global (D-69) */}
        <div className={`rounded-2xl border p-6 flex flex-col justify-between ${
          session?.is_manually_closed
            ? 'bg-rose-50/50 border-rose-300'
            : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                session?.is_manually_closed
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-slate-100 text-slate-700'
              }`}>
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  Sakelar Penutupan Darurat Global
                  {session?.is_manually_closed && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-900 border border-rose-300">
                      AKTIF (MUTLAK)
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500">Prioritas mutlak melampaui override kelas (D-69)</p>
              </div>
            </div>

            <div className="mt-4 p-3.5 bg-slate-100/80 rounded-xl text-xs text-slate-600 leading-relaxed border border-slate-200">
              <p className="font-bold text-slate-800 mb-1">D-69 Kebijakan Penutupan Darurat:</p>
              Jika sakelar ini diaktifkan, **seluruh pembukaan ujian untuk semua kelas langsung terblokir total**. Status override manual `FORCE_OPEN` pada rombel manapun tidak berlaku selama penutupan darurat aktif.
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-700">Status Saat Ini: </span>
              <span className={`text-xs font-black ${session?.is_manually_closed ? 'text-rose-700' : 'text-emerald-700'}`}>
                {session?.is_manually_closed ? 'TERTUTUP DARURAT' : 'NORMAL (TIDAK AKTIF)'}
              </span>
            </div>

            <button
              onClick={handleToggleEmergencyKillswitch}
              disabled={isSaving || isLoading}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2 ${
                session?.is_manually_closed
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>
                {session?.is_manually_closed
                  ? 'Buka Kembali Sesi Normal'
                  : 'Tutup Total Darurat (Killswitch)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Card 3: Scheduler Worker Trigger */}
      <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <RefreshCw className={`w-4 h-4 ${isEvaluating ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Pemicu Evaluasi Manual Scheduler Worker</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Worker backend berjalan otomatis setiap 60 detik. Gunakan tombol ini untuk memicu sinkronisasi jadwal secara instan.
              </p>
            </div>
          </div>

          <button
            onClick={handleTriggerScheduler}
            disabled={isEvaluating}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center gap-2 shrink-0 disabled:opacity-60"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Memproses Worker...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Jalankan Evaluasi Jadwal Sekarang</span>
              </>
            )}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
