'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { INITIAL_SETTINGS, SystemSettings } from '@/lib/mock-system';
import { ShieldAlert, CheckCircle2, Upload, Trash2, Info, AlertTriangle, X } from 'lucide-react';

function SettingsContent() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role');
  const isAdmin = role !== 'teacher'; // Default admin kecuali role=teacher

  const [settings, setSettings] = useState<SystemSettings>(INITIAL_SETTINGS);
  const [lockInput, setLockInput] = useState<string>('16.00');
  const [nameInput, setNameInput] = useState<string>('SDIT AL-FARIH TANJUNG SELOR');
  const [tzInput, setTzInput] = useState<string>('Asia/Makassar (WITA — UTC+8)');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lockError, setLockError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  // Sync dari localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_settings');
        if (stored) {
          const parsed = JSON.parse(stored) as SystemSettings;
          setSettings(parsed);
          setLockInput(parsed.lockTime);
          setNameInput(parsed.schoolName);
          setTzInput(parsed.timezone);
          setLogoPreview(parsed.schoolLogo);
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveLock = () => {
    if (!isAdmin) return;
    const v = lockInput.trim();
    if (!/^([01]?\d|2[0-3])[.:][0-5]\d$/.test(v)) {
      setLockError('Jam penguncian harus berformat JJ.MM atau JJ:MM (mis. 16.00).');
      return;
    }
    setLockError(null);
    const updated: SystemSettings = { ...settings, lockTime: v.replace(':', '.') };
    setSettings(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_settings', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
    }
    showToast('SIMULASI: jam penguncian diperbarui di memori.');
  };

  const handleSaveProfile = () => {
    if (!isAdmin) return;
    const v = nameInput.trim();
    if (!v) {
      setNameError('Nama sekolah tidak boleh kosong.');
      return;
    }
    setNameError(null);
    const updated: SystemSettings = {
      ...settings,
      schoolName: v,
      timezone: tzInput,
      schoolLogo: logoPreview,
    };
    setSettings(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_settings', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
    }
    showToast('SIMULASI: schoolName diperbarui di memori.');
  };

  const handleCloseSessionConfirm = () => {
    const updated: SystemSettings = { ...settings, sessionStatus: 'LOCKED_MANUAL' };
    setSettings(updated);
    setIsCloseModalOpen(false);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_settings', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
    }
    showToast('SIMULASI: sesi operasional ditutup manual di memori.');
  };

  const handleOpenSession = () => {
    const updated: SystemSettings = { ...settings, sessionStatus: 'OPEN' };
    setSettings(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_settings', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
    }
    showToast('SIMULASI: sesi operasional dibuka kembali di memori.');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin || !e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    if (file.size > 1048576) {
      showToast('Ukuran file logo melebihi 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      setLogoPreview(res);
      showToast('SIMULASI: Logo sekolah berhasil diunggah.');
    };
    reader.readAsDataURL(file);
  };

  const handleLogoRemove = () => {
    if (!isAdmin) return;
    setLogoPreview(null);
    showToast('SIMULASI: Logo sekolah dihapus.');
  };

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/admin/settings">
      <div className="space-y-6 max-w-4xl">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header (Layar W20) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#CBD5E1] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W20</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Pengaturan Operasional &amp; Profil Sekolah
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              {isAdmin
                ? 'Konfigurasi jam penguncian global (OperationalSession) dan identitas institusi (SchoolProfile)'
                : 'Mode hanya lihat (Guru) — konfigurasi dikelola Admin'}
            </p>
          </div>

          <div className="w-full sm:w-auto">
            <Link
              href={isAdmin ? '/admin/audit' : '/admin/audit?role=teacher'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Audit Log &amp; Keamanan</span>
            </Link>
          </div>
        </div>

        {/* Panel 1: Sesi Operasional Global */}
        <div className="p-5 bg-white border border-[#CBD5E1] rounded-[8px] space-y-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#0D1526] pb-2 border-b border-[#E2E8F0]">
            Sesi Operasional Global (Satu Jam Penguncian untuk Seluruh Kelas)
          </h2>

          <div className="flex items-center gap-2 text-[13px]">
            <span className="text-[#64748B]">Status sesi saat ini:</span>
            {settings.sessionStatus === 'OPEN' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                <CheckCircle2 className="w-3 h-3 text-[#16A34A]" />
                <span>Sesi operasional aktif · kunci {settings.lockTime} WITA (contoh visual)</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FCA5A5] px-2 py-0.5 rounded">
                <AlertTriangle className="w-3 h-3 text-[#DC2626]" />
                <span>Sesi ditutup manual</span>
              </span>
            )}
          </div>

          {/* Pengaturan Jam Penguncian Otomatis */}
          <div className="p-4 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-3">
            <div>
              <div className="text-[13px] font-bold text-[#0D1526]">Pengaturan Jam Penguncian Otomatis</div>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tanpa memutus siswa yang sedang mengerjakan (D-07, D-43).
              </p>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="lt" className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Jam penguncian otomatis (WITA)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="lt"
                    type="text"
                    disabled={!isAdmin}
                    value={lockInput}
                    onChange={(e) => setLockInput(e.target.value)}
                    placeholder="16.00"
                    className="w-28 px-3 py-1.5 text-[14px] font-mono font-bold text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                  />
                  <span className="text-[10px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-1.5 py-0.5 rounded uppercase">
                    Contoh Visual
                  </span>
                </div>
                {lockError && <p className="text-[11.5px] text-[#DC2626] mt-1">{lockError}</p>}
              </div>

              <button
                type="button"
                disabled={!isAdmin}
                onClick={handleSaveLock}
                className="px-3 py-1.5 text-[12px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                Simpan Jam Penguncian
              </button>
            </div>
          </div>

          {/* Tindakan Manual Sesi Operasional */}
          <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-[6px] space-y-2.5">
            <div>
              <div className="text-[13px] font-bold text-[#92400E]">Tindakan Manual Sesi Operasional</div>
              <p className="text-[12px] text-[#78350F] mt-0.5">
                Gunakan tindakan darurat ini jika perlu membuka atau menutup akses seluruh kelas seketika di luar jadwal penguncian.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
              <button
                type="button"
                disabled={!isAdmin}
                onClick={() => setIsCloseModalOpen(true)}
                className="w-full sm:w-auto px-3 py-1.5 text-[12px] font-semibold text-[#991B1B] bg-white border border-[#FCA5A5] rounded-[4px] hover:bg-[#FEF2F2] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-center"
              >
                Tutup Sesi untuk Seluruh Kelas
              </button>
              <button
                type="button"
                disabled={!isAdmin}
                onClick={handleOpenSession}
                className="w-full sm:w-auto px-3 py-1.5 text-[12px] font-semibold text-[#334155] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-center"
              >
                Buka Kembali Sesi
              </button>
            </div>
          </div>

          {/* Catatan OQ-01 & D-07 */}
          <div className="space-y-2 pt-1">
            <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#0D1526]">Catatan Terbuka OQ-01:</span>{' '}
                Nilai default final jam penguncian sekolah belum dikonfirmasi pemilik proyek. Pukul 16.00 WITA hanya contoh visual sementara.
              </div>
            </div>

            <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] text-[12px] text-[#475569] leading-relaxed">
              <b>Aturan Penguncian Operasional (D-07, D-43):</b> Jam penguncian mencegah dimulainya ujian baru setelah batas waktu, tetapi <b>tidak otomatis memutus siswa yang sedang mengerjakan (<code>IN_PROGRESS</code>)</b> dan tidak menghapus jawaban lokal. Penguncian ini bukan timer durasi per siswa.
            </div>
          </div>
        </div>

        {/* Panel 2: Profil Sekolah */}
        <div className="p-5 bg-white border border-[#CBD5E1] rounded-[8px] space-y-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#0D1526] pb-2 border-b border-[#E2E8F0]">
            Profil Sekolah
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sn" className="block text-[12px] font-semibold text-[#334155] mb-1">
                Nama Sekolah (<code className="font-mono text-[11px]">schoolName</code>)
              </label>
              <input
                id="sn"
                type="text"
                disabled={!isAdmin}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Nama sekolah"
                className="w-full px-3 py-2 text-[13px] text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
              />
              {nameError && <p className="text-[11.5px] text-[#DC2626] mt-1">{nameError}</p>}
            </div>

            <div>
              <label htmlFor="stz" className="block text-[12px] font-semibold text-[#334155] mb-1">
                Zona Waktu Sekolah (<code className="font-mono text-[11px]">timezone</code>)
              </label>
              <select
                id="stz"
                disabled={!isAdmin}
                value={tzInput}
                onChange={(e) => setTzInput(e.target.value)}
                className="w-full px-3 py-2 text-[13px] text-[#0D1526] bg-white border border-[#CBD5E1] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
              >
                <option value="Asia/Makassar (WITA — UTC+8)">Asia/Makassar (WITA — UTC+8)</option>
                <option value="Asia/Jakarta (WIB — UTC+7)">Asia/Jakarta (WIB — UTC+7)</option>
                <option value="Asia/Jayapura (WIT — UTC+9)">Asia/Jayapura (WIT — UTC+9)</option>
              </select>
            </div>
          </div>

          {/* Logo Section */}
          <div className="pt-2">
            <label className="block text-[12px] font-semibold text-[#334155] mb-1.5">
              Logo Sekolah (<code className="font-mono text-[11px]">logo_url</code>)
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] flex items-center justify-center overflow-hidden shrink-0">
                {logoPreview ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={logoPreview}
                    alt="Logo Sekolah"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <span className="text-[11px] text-[#94A3B8] text-center px-1 leading-tight">
                    Belum ada logo
                  </span>
                )}
              </div>

              {isAdmin ? (
                <div className="space-y-1.5">
                  <input
                    type="file"
                    id="logoFile"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => document.getElementById('logoFile')?.click()}
                      className="px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                    >
                      Unggah Logo
                    </button>
                    {logoPreview && (
                      <button
                        type="button"
                        onClick={handleLogoRemove}
                        className="px-3 py-1.5 text-[12px] font-medium text-[#DC2626] bg-white border border-[#CBD5E1] rounded hover:bg-[#FEF2F2] transition-colors"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                  <p className="text-[11.5px] text-[#64748B]">
                    Format PNG, JPG, atau SVG (maks 1 MB). Pratinjau langsung diperbarui di memori.
                  </p>
                </div>
              ) : (
                <span className="text-[12px] text-[#64748B]">Logo dikelola Admin</span>
              )}
            </div>
          </div>

          <p className="text-[12px] text-[#64748B] pt-2">
            Mengubah <code className="font-mono">schoolName</code> dan logo akan memperbarui tampilan identitas institusi pada antarmuka web, kop rekapitulasi, dan layar aplikasi siswa secara dinamis.
          </p>

          <div className="pt-3 border-t border-[#CBD5E1]">
            <button
              type="button"
              disabled={!isAdmin}
              onClick={handleSaveProfile}
              className="w-full sm:w-auto px-4 py-2 text-[12.5px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm text-center"
            >
              Simpan Profil Sekolah
            </button>
          </div>
        </div>

        {/* Modal Konfirmasi Tutup Sesi */}
        {isCloseModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
            <div className="w-full max-w-md bg-white rounded-[8px] p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                <h3 className="text-[16px] font-bold text-[#0D1526]">
                  Tutup Sesi Operasional untuk Seluruh Kelas?
                </h3>
                <button
                  type="button"
                  onClick={() => setIsCloseModalOpen(false)}
                  className="text-[#64748B] hover:text-[#0D1526]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-[13px] text-[#334155] leading-relaxed space-y-2">
                <p>
                  Siswa baru tidak dapat memulai ujian biasa di kelas mana pun. Siswa yang <b>sedang mengerjakan tidak diputus</b> dan jawaban lokal tetap aman.
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Izin remedial aktif yang secara eksplisit mengizinkan pengerjaan di luar jam tetap berlaku.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setIsCloseModalOpen(false)}
                  className="px-4 py-2 text-[12.5px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleCloseSessionConfirm}
                  className="px-4 py-2 text-[12.5px] font-semibold text-white bg-[#DC2626] rounded-[4px] hover:bg-[#B91C1C] transition-colors shadow-sm"
                >
                  Tutup Sesi Sekarang
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat pengaturan...</div>}>
      <SettingsContent />
    </Suspense>
  );
}
