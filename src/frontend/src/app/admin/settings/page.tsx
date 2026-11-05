'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ShieldAlert, CheckCircle, Upload, Trash2 } from 'lucide-react';

export default function AdminSettingsPage() {
  const [lockTime, setLockTime] = useState('16.00');
  const [schoolName, setSchoolName] = useState('SDIT Al-Farih');
  const [timezone, setTimezone] = useState('Asia/Makassar (WITA — UTC+8)');
  const [sessionStatus, setSessionStatus] = useState<'OPEN' | 'LOCKED_MANUAL'>('OPEN');
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);

  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveLockTime = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^([01]?\d|2[0-3])[.:][0-5]\d$/.test(lockTime.trim())) {
      alert('Jam penguncian harus berformat JJ.MM atau JJ:MM (mis. 16.00).');
      return;
    }
    showToast(`Jam penguncian operasional berhasil disimpan: ${lockTime.trim()} WITA.`);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim()) {
      alert('Nama sekolah tidak boleh kosong.');
      return;
    }
    showToast('Profil sekolah berhasil disimpan.');
  };

  const handleCloseSession = () => {
    setSessionStatus('LOCKED_MANUAL');
    setIsCloseModalOpen(false);
    showToast('Sesi operasional seluruh kelas ditutup manual.');
  };

  const handleOpenSession = () => {
    setSessionStatus('OPEN');
    showToast('Sesi operasional dibuka kembali untuk seluruh kelas.');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1048576) {
      alert('Ukuran file logo melebihi 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      setSchoolLogo(event.target?.result as string);
      showToast('Logo sekolah berhasil diunggah.');
    };
    reader.readAsDataURL(file);
  };

  const handleLogoRemove = () => {
    setSchoolLogo(null);
    showToast('Logo sekolah berhasil dihapus.');
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/settings">
      <div className="space-y-4">
        {/* Toast Notifikasi */}
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (H.head W20) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W20</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Pengaturan Operasional &amp; Profil Sekolah
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Konfigurasi jam penguncian global (OperationalSession) dan identitas institusi (SchoolProfile)
            </p>
          </div>

          <div>
            <Link href="/admin/audit" className="btn">
              <ShieldAlert className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Audit Log &amp; Keamanan</span>
            </Link>
          </div>
        </div>

        {/* Panel 1: Sesi Operasional Global */}
        <div className="p-4 sm:p-5 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs space-y-4">
          <h2 className="text-[15px] font-semibold text-[#0D1526] pb-2 border-b border-[#F1F5F9]">
            Sesi Operasional Global (Satu Jam Penguncian untuk Seluruh Kelas)
          </h2>

          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-[#64748B]">Status sesi saat ini:</span>
            <StatusBadge
              tone={sessionStatus === 'OPEN' ? 'positive' : 'critical'}
              label={
                sessionStatus === 'OPEN'
                  ? `Sesi operasional aktif · kunci ${lockTime} WITA (contoh)`
                  : 'Sesi ditutup manual'
              }
            />
          </div>

          <form onSubmit={handleSaveLockTime} className="space-y-3 pt-1">
            <div className="text-[13.5px] font-semibold text-[#0D1526]">
              Pengaturan Jam Penguncian Otomatis
            </div>
            <p className="meta">
              Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tanpa memutus siswa yang sedang mengerjakan (D-07, D-43).
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <label className="f m-0 mr-1" htmlFor="lt">
                Jam penguncian otomatis (WITA)
              </label>
              <div className="inline-flex items-center gap-2">
                <input
                  id="lt"
                  type="text"
                  value={lockTime}
                  onChange={(e) => setLockTime(e.target.value)}
                  placeholder="16.00"
                  className="w-24 px-2.5 py-1 text-[13px] font-mono border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                />
                <span className="sample">CONTOH VISUAL</span>
              </div>
              <button type="submit" className="btn primary text-[12.5px] h-[32px] px-3">
                Simpan Jam Penguncian
              </button>
            </div>
          </form>

          {/* Tindakan Manual Darurat */}
          <div className="pt-3 border-t border-[#F1F5F9] space-y-2">
            <div className="text-[13.5px] font-semibold text-[#0D1526]">
              Tindakan Manual Sesi Operasional
            </div>
            <p className="meta">
              Gunakan tindakan darurat ini jika perlu membuka atau menutup akses seluruh kelas seketika di luar jadwal penguncian.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {sessionStatus === 'OPEN' ? (
                <button
                  type="button"
                  onClick={() => setIsCloseModalOpen(true)}
                  className="btn text-[#B91C1C] border-[#FECACA] hover:bg-[#FEF2F2]"
                >
                  Tutup Sesi untuk Seluruh Kelas
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenSession}
                  className="btn primary"
                >
                  Buka Kembali Sesi
                </button>
              )}
            </div>
          </div>

          {/* Catatan Terbuka OQ-01 & Regulasi Baseline */}
          <div className="open">
            <b className="t">TERBUKA · OQ-01</b>
            Nilai default final jam penguncian sekolah belum dikonfirmasi pemilik proyek. Pukul 16.00 WITA hanya contoh visual sementara.
          </div>

          <div className="note tone-neutral">
            <b>Aturan Penguncian Operasional (D-07, D-43):</b> Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tetapi <b>tidak otomatis memutus siswa yang sedang mengerjakan (<code>IN_PROGRESS</code>)</b> dan tidak menghapus jawaban lokal. Penguncian ini bukan timer durasi per siswa.
          </div>
        </div>

        {/* Panel 2: Profil Sekolah */}
        <div className="p-4 sm:p-5 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs space-y-4">
          <h2 className="text-[15px] font-semibold text-[#0D1526] pb-2 border-b border-[#F1F5F9]">
            Profil Sekolah
          </h2>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="f" htmlFor="sn">
                  Nama Sekolah (<code>schoolName</code>)
                </label>
                <input
                  id="sn"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Nama sekolah"
                  className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526]"
                  required
                />
              </div>

              <div>
                <label className="f" htmlFor="stz">
                  Zona Waktu Sekolah (<code>timezone</code>)
                </label>
                <select
                  id="stz"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] focus:outline-none focus:border-[#0D1526] bg-white"
                >
                  <option value="Asia/Makassar (WITA — UTC+8)">Asia/Makassar (WITA — UTC+8)</option>
                  <option value="Asia/Jakarta (WIB — UTC+7)">Asia/Jakarta (WIB — UTC+7)</option>
                  <option value="Asia/Jayapura (WIT — UTC+9)">Asia/Jayapura (WIT — UTC+9)</option>
                </select>
              </div>
            </div>

            {/* Unggah Logo Sekolah */}
            <div>
              <label className="f">
                Logo Sekolah (<code>logo_url</code>)
              </label>
              <div className="flex items-center gap-3.5 pt-1">
                <div className="w-16 h-16 rounded-[8px] border border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-center p-1 overflow-hidden shrink-0">
                  {schoolLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={schoolLogo}
                      alt="Logo Sekolah"
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <span className="meta text-[11px] text-center">Belum ada logo</span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="logoFile"
                      className="btn ghost text-[12px] h-[30px] px-2.5 cursor-pointer inline-flex items-center gap-1"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Unggah Logo</span>
                    </label>
                    <input
                      type="file"
                      id="logoFile"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    {schoolLogo && (
                      <button
                        type="button"
                        onClick={handleLogoRemove}
                        className="btn ghost text-[12px] h-[30px] px-2.5 text-[#B91C1C] inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <p className="meta">
                    Format PNG, JPG, atau SVG (maks 1 MB). Pratinjau langsung diperbarui di memori.
                  </p>
                </div>
              </div>
            </div>

            <p className="meta pt-1">
              Mengubah <code>schoolName</code> dan logo akan memperbarui tampilan identitas institusi pada antarmuka web, kop rekapitulasi, dan layar aplikasi siswa secara dinamis.
            </p>

            <div className="pt-2">
              <button type="submit" className="btn primary">
                Simpan Profil Sekolah
              </button>
            </div>
          </form>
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
                className="btn"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleCloseSession}
                className="btn danger"
              >
                Tutup Sesi Sekarang
              </button>
            </>
          }
        >
          <div className="space-y-2 text-[13px] text-[#334155]">
            <p>
              Siswa baru tidak dapat memulai ujian biasa di kelas mana pun setelah sesi ditutup. Siswa yang <b>sedang mengerjakan tidak diputus</b> dan jawaban lokal tetap aman.
            </p>
            <p className="meta">
              Izin remedial aktif yang secara eksplisit mengizinkan pengerjaan di luar jam tetap berlaku.
            </p>
          </div>
        </ModalDialog>
      </div>
    </AppShell>
  );
}
