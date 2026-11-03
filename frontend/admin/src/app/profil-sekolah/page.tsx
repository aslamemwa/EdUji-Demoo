'use client';

import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { formatWitaDateTime } from '@/lib/utils';
import { SchoolProfile } from '@/types';
import { Building2, Globe, Clock, Save, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function SchoolProfilePage() {
  const [profile, setProfile] = useState<SchoolProfile | null>(null);
  const [name, setName] = useState('');
  const [logoPath, setLogoPath] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const res: any = await apiClient.get('/school-profile');
        if (res?.success) {
          setProfile(res.data);
          setName(res.data.school_name);
          setLogoPath(res.data.logo_path || '');
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'Gagal memuat profil sekolah.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const res: any = await apiClient.patch('/school-profile', {
        school_name: name.trim(),
        logo_path: logoPath.trim() || null,
      });
      if (res?.success) {
        setProfile(res.data);
        setSuccessMessage('Profil sekolah berhasil diperbarui.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyimpan perubahan.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Profil Sekolah</h1>
        <p className="text-sm text-slate-500 mt-1">
          Identitas resmi lembaga dan konfigurasi zona waktu operasional (SDIT Al-Farih)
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card Preview */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-2xl bg-emerald-100 border-2 border-emerald-200 flex items-center justify-center text-emerald-800 font-black text-2xl shadow-inner mb-4 overflow-hidden">
            {profile?.logo_path ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.logo_path} alt="Logo Sekolah" className="w-full h-full object-contain p-2" />
            ) : (
              'SDIT'
            )}
          </div>
          <h2 className="text-lg font-bold text-slate-900">{profile?.school_name || 'SDIT Al-Farih'}</h2>
          <p className="text-xs text-slate-400 mt-0.5 font-medium">Lembaga Penyelenggara CBT</p>

          <div className="w-full mt-6 pt-6 border-t border-slate-100 space-y-3 text-left text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                Zona Waktu
              </span>
              <span className="font-semibold text-slate-800">
                {profile?.timezone || 'Asia/Makassar'} (WITA)
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Terakhir Diubah
              </span>
              <span className="font-medium text-slate-700">
                {formatWitaDateTime(profile?.updated_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-900 mb-1">Perbarui Data Sekolah</h3>
          <p className="text-xs text-slate-500 mb-6">
            Data ini ditampilkan pada kartu ujian, lembar pengerjaan siswa, dan kop laporan
          </p>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Resmi Sekolah
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="SDIT Al-Farih"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Wewenang penyuntingan schoolName oleh Admin disahkan via D-61.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Zona Waktu Sistem
              </label>
              <input
                type="text"
                value="Asia/Makassar (WITA)"
                disabled
                className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 font-medium cursor-not-allowed"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Zona waktu baku WITA terkunci untuk sinkronisasi jadwal scheduler (D-29).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Logo Sekolah (URI Path / URL)
              </label>
              <input
                type="text"
                value={logoPath}
                onChange={(e) => setLogoPath(e.target.value)}
                placeholder="/logo.png atau https://..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Pengelolaan unggah berkas fisik multipart dijadwalkan pada tiket ST4-12 (D-37).
              </p>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isSaving || isLoading}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-semibold rounded-xl text-sm shadow-sm transition-all flex items-center gap-2 disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan Perubahan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Profil</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
