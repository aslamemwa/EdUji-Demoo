'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { Clock, School, ShieldAlert, CheckCircle, Save, AlertTriangle } from 'lucide-react';

export default function AdminSettingsPage() {
  const [lockTime, setLockTime] = useState('16.00');
  const [schoolName, setSchoolName] = useState('SDIT Al-Farih');
  const [timezone, setTimezone] = useState('Asia/Makassar (WITA — UTC+8)');
  const [sessionState, setSessionState] = useState<'OPEN' | 'LOCKED_MANUAL'>('OPEN');
  const [maxConcurrency] = useState(300);

  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveLockTime = () => {
    showToast(`Jam penguncian otomatis diperbarui ke pukul ${lockTime} WITA.`);
  };

  const handleSaveProfile = () => {
    showToast(`Profil sekolah berhasil disimpan.`);
  };

  const handleCloseSession = () => {
    setSessionState('LOCKED_MANUAL');
    setIsCloseModalOpen(false);
    showToast('Sesi operasional seluruh kelas berhasil ditutup manual.');
  };

  const handleOpenSession = () => {
    setSessionState('OPEN');
    showToast('Sesi operasional dibuka kembali untuk seluruh kelas.');
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/settings">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/admin/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Pengaturan Sistem (W06)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Pengaturan Operasional &amp; Profil Sekolah
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Konfigurasi jam penguncian otomatis, sesi darurat, dan identitas institusi SDIT Al-Farih.
            </p>
          </div>

          <Link
            href="/admin/audit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] self-start sm:self-auto"
          >
            <ShieldAlert className="w-4 h-4 text-[#64748B]" />
            <span>Audit Log &amp; Keamanan</span>
          </Link>
        </div>

        {/* Panel 1: Sesi Operasional Global */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E3E8F0] pb-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#0D1526]">
                Sesi Operasional Global (OperationalSession)
              </h2>
              <p className="text-[12.5px] text-[#64748B]">
                Satu jadwal penguncian seragam untuk seluruh rombel sekolah (kepatuhan D-07 &amp; D-43).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-[#64748B]">Status Sesi:</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[12px] font-semibold ${
                  sessionState === 'OPEN'
                    ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                    : 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    sessionState === 'OPEN' ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
                  }`}
                />
                {sessionState === 'OPEN' ? 'TERBUKA (AKTIF)' : 'TERKUNCI MANUAL'}
              </span>
            </div>
          </div>

          {/* Pengaturan Jam Penguncian */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Jam Penguncian Otomatis (WITA — UTC+8)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={lockTime}
                  onChange={(e) => setLockTime(e.target.value)}
                  placeholder="16.00"
                  className="w-32 px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] font-mono text-[14px] text-[#0D1526] focus:outline-none focus:border-[#0D1526]"
                />
                <button
                  type="button"
                  onClick={handleSaveLockTime}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Jam</span>
                </button>
              </div>
              <p className="text-[12px] text-[#64748B] mt-1.5">
                Jam penguncian membatasi dimulainya ujian baru setelah batas waktu, tanpa memutus siswa yang sedang pengerjaan.
              </p>
            </div>

            {/* Tindakan Darurat Sesi */}
            <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                Tindakan Darurat Sesi
              </div>
              <div className="flex items-center gap-2">
                {sessionState === 'OPEN' ? (
                  <button
                    type="button"
                    onClick={() => setIsCloseModalOpen(true)}
                    className="px-3 py-1.5 rounded-[6px] bg-[#B91C1C] text-white text-[12.5px] font-semibold hover:bg-[#991B1B] cursor-pointer"
                  >
                    Tutup Sesi untuk Seluruh Kelas
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenSession}
                    className="px-3 py-1.5 rounded-[6px] bg-[#15803D] text-white text-[12.5px] font-semibold hover:bg-[#166534] cursor-pointer"
                  >
                    Buka Kembali Sesi Operasional
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Profil Sekolah & Identitas */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs space-y-4">
          <div className="border-b border-[#E3E8F0] pb-3">
            <h2 className="text-[15px] font-semibold text-[#0D1526]">
              Profil Sekolah &amp; Identitas Institusi
            </h2>
            <p className="text-[12.5px] text-[#64748B]">
              Informasi ini ditampilkan pada Header Web, Kop Rekapitulasi Nilai Excel, dan aplikasi Android siswa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Nama Resmi Sekolah (schoolName)
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-[0.04em] text-[#334155] mb-1">
                Zona Waktu Sekolah (Timezone)
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-[6px] text-[13.5px] focus:outline-none focus:border-[#0D1526] bg-white"
              >
                <option value="Asia/Makassar (WITA — UTC+8)">Asia/Makassar (WITA — UTC+8)</option>
                <option value="Asia/Jakarta (WIB — UTC+7)">Asia/Jakarta (WIB — UTC+7)</option>
                <option value="Asia/Jayapura (WIT — UTC+9)">Asia/Jayapura (WIT — UTC+9)</option>
              </select>
            </div>
          </div>

          {/* Kapasitas Kuota */}
          <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold text-[#0D1526]">
                Target Kuota Konkurensi Sistem
              </div>
              <div className="text-[12px] text-[#64748B]">
                Diuji dengan k6 CLI untuk menampung seluruh peserta ujian serentak tanpa kendala buffer.
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-[20px] font-bold text-[#0D1526]">{maxConcurrency}</span>
              <span className="text-[12px] text-[#475569] ml-1">Siswa Maksimal</span>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={handleSaveProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Profil Sekolah</span>
            </button>
          </div>
        </div>

        {/* Modal Tutup Sesi Manual */}
        <ModalDialog
          isOpen={isCloseModalOpen}
          onClose={() => setIsCloseModalOpen(false)}
          title="Tutup Sesi Operasional untuk Seluruh Kelas?"
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsCloseModalOpen(false)}
                className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] text-[13px] font-medium text-[#475569] hover:bg-[#F1F5F9]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleCloseSession}
                className="px-4 py-1.5 rounded-[6px] bg-[#B91C1C] text-white text-[13px] font-semibold hover:bg-[#991B1B]"
              >
                Tutup Sesi Sekarang
              </button>
            </>
          }
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
            <div className="text-[13px] text-[#334155] space-y-1.5">
              <p>
                Siswa baru tidak dapat memulai ujian biasa di kelas mana pun setelah sesi ditutup.
              </p>
              <p className="text-[12px] text-[#64748B]">
                <b>Catatan Keamanan:</b> Siswa yang saat ini sedang mengerjakan ujian (<code>IN_PROGRESS</code>) <b>tidak akan diputus</b> dan jawaban tetap tersimpan aman di perangkat masing-masing.
              </p>
            </div>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
