'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import {
  WifiOff,
  ShieldAlert,
  ServerCrash,
  Inbox,
  Clock,
  RotateCw,
  AlertTriangle,
  X,
  CheckCircle2,
} from 'lucide-react';

export default function GlobalStatesGalleryPage() {
  const router = useRouter();
  const [isOfflineSimulated, setIsOfflineSimulated] = useState(false);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <AppShell initialRole="admin" currentPath="/states">
      <div className="space-y-5 max-w-[1020px]">
        {/* Toast Notifikasi */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg animate-fade-in border border-[#1E293B]">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Banner Simulasi Mode Offline Global (Sesuai web-core.js:319) */}
        {isOfflineSimulated && (
          <div className="banner tone-caution flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] rounded-[8px] text-[13px] gap-2 shadow-xs animate-fade-in">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <span>
                Koneksi ke server terputus. Tindakan yang mengubah status ujian dinonaktifkan sementara sampai koneksi pulih.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOfflineSimulated(false);
                showToast('Mode online dipulihkan.');
              }}
              className="btn ghost text-[12px] h-[30px] px-2.5 shrink-0 self-end sm:self-auto border border-[#FDE68A] hover:bg-[#FEF3C7]"
            >
              Coba Lagi (simulasi)
            </button>
          </div>
        )}

        {/* Header Halaman (H.head W24) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W24</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Galeri State Global
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Standar 5 keadaan wajib halaman (Empty, Loading, Error, Offline, Permission Denied) &amp; dialog sesi
            </p>
          </div>
        </div>

        {/* Grid 6 Keadaan Wajib (.grid2) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Panel 1: Offline / Gangguan Jaringan */}
          <div className="panel bg-white border border-[#E3E8F0] rounded-[8px] p-5 space-y-3.5 shadow-xs">
            <h2 className="text-[15px] font-bold text-[#0D1526] border-b border-[#E2E8F0] pb-2">
              1. Offline / Gangguan Jaringan
            </h2>
            <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] rounded-[6px] flex items-start gap-2.5 text-[12.5px] leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <span>
                Koneksi ke server terputus. Tindakan perubahan status ujian dinonaktifkan sementara sampai koneksi pulih.
              </span>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsOfflineSimulated(!isOfflineSimulated);
                  showToast(
                    isOfflineSimulated
                      ? 'Mode online dipulihkan.'
                      : 'Simulasi mode offline global diaktifkan.'
                  );
                }}
                className={`btn text-[12px] h-[32px] px-3 font-semibold rounded-[4px] border transition-colors ${
                  isOfflineSimulated
                    ? 'bg-[#DC2626] text-white border-[#DC2626] hover:bg-[#B91C1C]'
                    : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                {isOfflineSimulated
                  ? 'Matikan Simulasi Offline'
                  : 'Simulasikan Mode Offline Global'}
              </button>
            </div>
          </div>

          {/* Panel 2: Akses Ditolak (Permission Denied) */}
          <div className="panel bg-white border border-[#E3E8F0] rounded-[8px] p-5 space-y-3.5 shadow-xs">
            <h2 className="text-[15px] font-bold text-[#0D1526] border-b border-[#E2E8F0] pb-2">
              2. Akses Ditolak (Permission Denied)
            </h2>
            <div className="center py-4 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-4">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FEF2F2] border border-[#FCA5A5] mb-2 text-[#DC2626]">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-[14.5px] font-bold text-[#0D1526]">
                Kamu tidak punya izin untuk halaman ini.
              </h3>
              <p className="text-[12.5px] text-[#475569] mt-1">
                Halaman ini khusus peran lain.
              </p>
              <p className="meta text-[11.5px] text-[#64748B] mt-1">
                Penolakan sebenarnya ditegakkan oleh backend server; tampilan ini hanya penjelasan antarmuka. (Simulasi)
              </p>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => showToast('SIMULASI: kembali ke ringkasan dashboard')}
                  className="btn primary text-[12px] h-[30px] px-3 font-semibold"
                >
                  Kembali ke Dashboard
                </button>
              </div>
            </div>
          </div>

          {/* Panel 3: Gangguan Server (Error State) */}
          <div className="panel bg-white border border-[#E3E8F0] rounded-[8px] p-5 space-y-3.5 shadow-xs">
            <h2 className="text-[15px] font-bold text-[#0D1526] border-b border-[#E2E8F0] pb-2">
              3. Gangguan Server (Error State)
            </h2>
            <div className="center py-6 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-4">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FEF2F2] border border-[#FCA5A5] mb-2 text-[#DC2626]">
                <ServerCrash className="w-5 h-5" />
              </div>
              <h3 className="text-[14.5px] font-bold text-[#0D1526]">
                Halaman belum bisa dimuat.
              </h3>
              <p className="meta text-[12.5px] text-[#64748B] mt-1">
                Terjadi gangguan komunikasi dengan server, bukan pada datamu.
              </p>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => showToast('SIMULASI: mencoba menghubungkan ulang ke server...')}
                  className="btn primary text-[12px] h-[30px] px-3 font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            </div>
          </div>

          {/* Panel 4: Memuat Data (Skeleton Tanpa Layout Shift) */}
          <div className="panel bg-white border border-[#E3E8F0] rounded-[8px] p-5 space-y-3.5 shadow-xs">
            <h2 className="text-[15px] font-bold text-[#0D1526] border-b border-[#E2E8F0] pb-2">
              4. Memuat Data (Skeleton Tanpa Layout Shift)
            </h2>
            <div
              aria-busy="true"
              aria-label="Memuat data contoh"
              className="space-y-2.5 p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px]"
            >
              <div className="h-4 bg-[#E2E8F0] rounded w-3/4 animate-pulse" />
              <div className="h-3.5 bg-[#E2E8F0] rounded w-full animate-pulse" />
              <div className="h-3.5 bg-[#E2E8F0] rounded w-5/6 animate-pulse" />
              <div className="h-3 bg-[#E2E8F0] rounded w-1/2 animate-pulse" />
            </div>
          </div>

          {/* Panel 5: Keadaan Kosong (Empty State) */}
          <div className="panel bg-white border border-[#E3E8F0] rounded-[8px] p-5 space-y-3.5 shadow-xs">
            <h2 className="text-[15px] font-bold text-[#0D1526] border-b border-[#E2E8F0] pb-2">
              5. Keadaan Kosong (Empty State)
            </h2>
            <div className="center py-6 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] p-4">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] mb-2 text-[#64748B]">
                <Inbox className="w-5 h-5" />
              </div>
              <h3 className="text-[14.5px] font-bold text-[#0D1526]">
                Belum ada data pada tampilan ini.
              </h3>
              <p className="meta text-[12.5px] text-[#64748B] mt-1 max-w-sm mx-auto">
                Menampilkan penjelasan tenang beserta alasan dan tombol tindakan jika relevan.
              </p>
            </div>
          </div>

          {/* Panel 6: Sesi Berakhir (Session Expired) */}
          <div className="panel bg-white border border-[#E3E8F0] rounded-[8px] p-5 space-y-3.5 shadow-xs">
            <h2 className="text-[15px] font-bold text-[#0D1526] border-b border-[#E2E8F0] pb-2">
              6. Sesi Berakhir (Session Expired)
            </h2>
            <p className="meta text-[12.5px] text-[#64748B] leading-relaxed">
              Ditampilkan saat sesi tidak lagi valid di server, tanpa mengunci angka timeout yang masih berstatus rekomendasi (OQ-07).
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsSessionModalOpen(true)}
                className="btn text-[12px] h-[32px] px-3 font-semibold rounded-[4px] border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC] transition-colors"
              >
                Tampilkan Dialog Sesi Berakhir
              </button>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <p className="meta text-[12px] text-[#64748B] pt-2 border-t border-[#E3E8F0]">
          Anda juga dapat menguji setiap state secara langsung pada halaman mana pun menggunakan <b>Kontrol Simulasi</b> di bar bagian atas.
        </p>

        {/* Modal Sesi Berakhir (A.sesEnd) */}
        {isSessionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
            <div className="w-full max-w-md bg-white rounded-[8px] p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                <h3 className="text-[16px] font-bold text-[#0D1526]">
                  Sesimu Telah Berakhir
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSessionModalOpen(false)}
                  className="text-[#64748B] hover:text-[#0D1526]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-[13px] text-[#334155] leading-relaxed">
                Sesi masuk Anda sudah tidak aktif. Silakan masuk kembali untuk melanjutkan pekerjaan.
              </p>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => {
                    setIsSessionModalOpen(false);
                    router.push('/login');
                  }}
                  className="btn primary px-4 py-2 text-[12.5px] font-semibold text-white bg-[#0D1526] rounded-[4px] hover:bg-[#1E293B] transition-colors shadow-sm"
                >
                  Masuk Kembali
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}