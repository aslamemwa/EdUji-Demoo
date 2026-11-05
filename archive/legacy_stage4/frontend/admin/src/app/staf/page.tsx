'use client';

import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { Modal } from '@/components/ui/modal';
import { User } from '@/types';
import {
  UserCheck,
  Plus,
  ShieldCheck,
  Power,
  AlertCircle,
  CheckCircle2,
  Loader2,
  KeyRound,
  Info,
} from 'lucide-react';

export default function StaffUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states (D-67: Role is fixed to TEACHER exclusively)
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      const res: any = await apiClient.get('/admin/users');
      if (res?.success) {
        setUsers(res.data);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat daftar staf.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreateModal = () => {
    setUsername('');
    setEmail('');
    setFullName('');
    setPassword('');
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // D-67: Enforce role TEACHER
      const res: any = await apiClient.post('/admin/users', {
        username: username.trim(),
        email: email.trim().toLowerCase(),
        full_name: fullName.trim(),
        role: 'TEACHER', // Locked per D-67
        password: password,
      });

      if (res?.success) {
        setSuccessMessage(`Akun guru ${fullName} (${username}) berhasil didaftarkan.`);
        setIsModalOpen(false);
        loadUsers();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mendaftarkan staf guru.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (u: User) => {
    const actionText = u.is_active ? 'menonaktifkan' : 'mengaktifkan kembali';
    if (!confirm(`Konfirmasi: Apakah Anda yakin ingin ${actionText} akun ${u.full_name}?`)) return;

    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res: any = await apiClient.patch(`/admin/users/${u.id}`, {
        is_active: !u.is_active,
      });
      if (res?.success) {
        setSuccessMessage(
          `Akun ${u.full_name} berhasil ${u.is_active ? 'dinonaktifkan (sesi aktif otomatis dicabut D-52)' : 'diaktifkan kembali'}.`
        );
        loadUsers();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memperbarui status akun staf.');
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Manajemen Pengguna Staf</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pengelolaan akun Dewan Guru & verifikasi Administrator Tunggal (D-67, D-68, D-52)
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Guru Baru</span>
        </button>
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

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Daftar Akun Pengguna Sistem ({users.length} Akun)</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
            1 Admin Tunggal (D-67)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Nama Lengkap</th>
                <th className="px-6 py-3.5">Username & Email</th>
                <th className="px-6 py-3.5">Peran (Role)</th>
                <th className="px-6 py-3.5 text-center">Status Akun</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Memuat daftar pengguna staf...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Belum ada akun pengguna terdaftar.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      {u.full_name}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <div className="font-semibold text-slate-800">{u.username}</div>
                      <div className="text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      {u.role === 'ADMIN' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          ADMINISTRATOR
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          GURU (TEACHER)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {u.is_active ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          AKTIF
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                          NONAKTIF
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role === 'ADMIN' ? (
                        <span className="text-[11px] text-slate-400 font-medium italic">
                          Terkunci (D-67)
                        </span>
                      ) : (
                        <button
                          onClick={() => handleToggleActive(u)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            u.is_active
                              ? 'text-rose-600 hover:bg-rose-50'
                              : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={
                            u.is_active
                              ? 'Nonaktifkan Akun Guru (Revokasi Instan D-52)'
                              : 'Aktifkan Kembali Akun'
                          }
                        >
                          <Power className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah Staf Guru (D-67 murni TEACHER) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Pendaftaran Akun Guru Baru"
        description="Pendaftaran staf dikhususkan secara eksklusif untuk peran Guru (D-67)"
      >
        <form onSubmit={handleCreateStaff} className="space-y-4">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800">
            <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Kebijakan Akun Sekolah (D-67 & D-68):</p>
              <p className="mt-0.5">
                Sekolah hanya memiliki 1 Administrator. Form ini mendaftarkan akun dengan peran Guru (`TEACHER`). Sandi awal diberikan langsung oleh Admin tanpa memblokir akses guru pada login pertama.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Lengkap Guru
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Ustadzah Fatimah, S.Pd."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: fatimah_guru"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alamat Email Resmi
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Contoh: fatimah@sdit-alfarih.sch.id"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kata Sandi Awal (Minimal 6 Karakter)
            </label>
            <div className="relative">
              <input
                type="text"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Buat sandi awal..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setPassword('GuruEduJi' + Math.floor(1000 + Math.random() * 9000) + '!')}
                className="absolute right-2 top-2 px-2 py-1 text-[11px] font-semibold bg-slate-200 hover:bg-slate-300 rounded text-slate-700 transition-colors"
              >
                Acak Sandi
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Catat sandi ini untuk diserahkan kepada guru yang bersangkutan.
            </p>
          </div>

          <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center gap-2 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mendaftarkan Guru...</span>
                </>
              ) : (
                <span>Daftarkan Guru</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
