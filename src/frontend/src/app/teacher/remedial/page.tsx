'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import {
  RemedialGrant,
  INITIAL_REMEDIAL_GRANTS,
} from '@/lib/mock-grading';
import {
  Plus,
  CheckCircle2,
  AlertTriangle,
  History,
  X,
  Info,
  Clock,
  ShieldAlert,
} from 'lucide-react';

function RemedialContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const role = searchParams.get('role');
  const isAdmin = role === 'admin';

  const [grants, setGrants] = useState<RemedialGrant[]>(INITIAL_REMEDIAL_GRANTS);
  const [revokeModalGrant, setRevokeModalGrant] = useState<RemedialGrant | null>(null);
  const [historyModalGrant, setHistoryModalGrant] = useState<RemedialGrant | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync state dari localStorage dan periksa toast dari halaman new
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('eduji_remedial_grants');
        if (stored) {
          setGrants(JSON.parse(stored) as RemedialGrant[]);
        }
        const savedToast = sessionStorage.getItem('eduji_remedial_toast');
        if (savedToast) {
          showToast(savedToast);
          sessionStorage.removeItem('eduji_remedial_toast');
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const handleOpenRevoke = (grant: RemedialGrant) => {
    setRevokeModalGrant(grant);
  };

  const handleConfirmRevoke = () => {
    if (!revokeModalGrant) return;
    const updated = grants.map((g) =>
      g.id === revokeModalGrant.id ? { ...g, status: 'REVOKED' as const } : g
    );
    setGrants(updated);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('eduji_remedial_grants', JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
    }
    showToast('SIMULASI: izin remedial dicabut di memori.');
    setRevokeModalGrant(null);
  };

  return (
    <AppShell initialRole={isAdmin ? 'admin' : 'teacher'} currentPath="/teacher/remedial">
      <div className="space-y-6">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-16 right-4 z-50 flex items-center gap-2 px-4 py-2 bg-[#0D1526] text-white text-[13px] rounded-[6px] shadow-lg animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#CBD5E1]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded uppercase font-mono">
                W18
              </span>
              <span className="text-[12px] text-[#64748B]">
                Pengelolaan Izin Remedial
              </span>
              <span className="text-[11px] font-bold text-[#D97706] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded uppercase">
                Contoh
              </span>
            </div>
            <h1 className="text-[20px] font-bold text-[#0D1526] mt-0.5">
              Pengelolaan Izin Remedial
            </h1>
            <p className="text-[13px] text-[#64748B]">
              {isAdmin
                ? 'Mode pemantauan operasional lintas kelas (Admin)'
                : 'Kewenangan penuh Guru: memberikan dan mencabut izin remedial sebelum digunakan tanpa persetujuan Admin'}
            </p>
          </div>

          {!isAdmin && (
            <Link
              href="/teacher/remedial/new"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold text-white bg-[#2563EB] rounded-[4px] hover:bg-[#1D4ED8] transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>+ Beri Izin Remedial</span>
            </Link>
          )}
        </div>

        {/* Table of Remedial Grants */}
        <div className="bg-white border border-[#CBD5E1] rounded-[8px] overflow-hidden shadow-sm">
          <div className="overflow-x-auto touch-scroll">
            <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#334155] border-b border-[#CBD5E1]">
                <th className="py-3 px-4 font-semibold">Siswa</th>
                <th className="py-3 px-4 font-semibold text-center w-24">Kelas</th>
                <th className="py-3 px-4 font-semibold">Ujian</th>
                <th className="py-3 px-4 font-semibold text-center w-20">Kuota</th>
                <th className="py-3 px-4 font-semibold text-center w-48">Masa Berlaku</th>
                <th className="py-3 px-4 font-semibold text-center w-28">Luar Jam</th>
                <th className="py-3 px-4 font-semibold text-center w-52">Status Izin</th>
                <th className="py-3 px-4 font-semibold text-right w-36">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {grants.map((g) => (
                <tr key={g.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0D1526]">{g.studentName}</div>
                    <div className="text-[11px] text-[#64748B] font-mono">ID: {g.sid}</div>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className="font-mono font-bold text-[12px] text-[#0D1526]">
                      {g.cls}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <div className="text-[13px] text-[#0D1526] font-medium">{g.examTitle}</div>
                  </td>

                  <td className="py-3 px-4 text-center">
                    <span className="font-mono font-bold text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded text-[12px]">
                      {g.quota}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-center text-[12px] text-[#475569]">
                    {g.until}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {g.allowOutsideHours ? (
                      <span className="text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] px-2 py-0.5 rounded">
                        Diizinkan
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-[#64748B]">
                        Tidak
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-center">
                    {g.status === 'ACTIVE' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] bg-[#DCFCE7] border border-[#BBF7D0] px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span>Izin aktif{g.allowOutsideHours ? ' · termasuk luar jam' : ''}</span>
                      </span>
                    )}
                    {g.status === 'USED' && (
                      <span className="text-[11px] font-medium text-[#0284C7] bg-[#E0F2FE] border border-[#BAE6FD] px-2 py-0.5 rounded">
                        Sudah digunakan
                      </span>
                    )}
                    {g.status === 'REVOKED' && (
                      <span className="text-[11px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FCA5A5] px-2 py-0.5 rounded">
                        Dicabut
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {!isAdmin && g.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() => handleOpenRevoke(g)}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#DC2626] bg-white border border-[#CBD5E1] rounded hover:bg-[#FEF2F2] transition-colors"
                        >
                          Cabut Izin
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setHistoryModalGrant(g)}
                          className="px-2.5 py-1 text-[11px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded hover:bg-[#F8FAFC] transition-colors"
                        >
                          {isAdmin ? 'Lihat' : 'Riwayat'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>

        {/* Baseline D-11, D-42 Note */}
        <p className="text-[12.5px] text-[#64748B] leading-relaxed">
          Dasar remedial (D-11, D-42): 1 izin hanya berlaku untuk 1 siswa pada roster, 1 ujian, dan 1 percobaan tambahan (dibuat sebagai record ExamAttempt baru tanpa menimpa nilai lama). Tidak membuka akses ujian bagi siswa lain.
        </p>

        {/* Modal Cabut Izin */}
        {revokeModalGrant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
            <div className="w-full max-w-md bg-white rounded-[8px] p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                <h3 className="text-[16px] font-bold text-[#0D1526]">Cabut Izin Remedial?</h3>
                <button
                  type="button"
                  onClick={() => setRevokeModalGrant(null)}
                  className="text-[#64748B] hover:text-[#0D1526]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-[13px] text-[#334155] leading-relaxed space-y-2">
                <p>
                  Izin remedial untuk <b>{revokeModalGrant.studentName}</b> pada ujian <b>{revokeModalGrant.examTitle}</b> belum digunakan oleh siswa dan akan diubah menjadi berstatus <b>Dicabut</b> (<code className="font-mono text-[12px] bg-[#F1F5F9] px-1 py-0.5 rounded">REVOKED</code>).
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Siswa tidak akan dapat memulai sesi remedial tambahan setelah izin ini dicabut.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setRevokeModalGrant(null)}
                  className="px-4 py-2 text-[12.5px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRevoke}
                  className="px-4 py-2 text-[12.5px] font-semibold text-white bg-[#DC2626] rounded-[4px] hover:bg-[#B91C1C] transition-colors shadow-sm"
                >
                  Cabut Izin
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Riwayat Izin */}
        {historyModalGrant && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
            <div className="w-full max-w-md bg-white rounded-[8px] p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                <h3 className="text-[16px] font-bold text-[#0D1526]">Riwayat Izin Remedial</h3>
                <button
                  type="button"
                  onClick={() => setHistoryModalGrant(null)}
                  className="text-[#64748B] hover:text-[#0D1526]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-[13px] text-[#334155]">
                <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[6px] space-y-1.5">
                  <div><span className="text-[#64748B]">Siswa:</span> <b>{historyModalGrant.studentName}</b> (ID: {historyModalGrant.sid})</div>
                  <div><span className="text-[#64748B]">Kelas:</span> Kelas {historyModalGrant.cls}</div>
                  <div><span className="text-[#64748B]">Ujian:</span> {historyModalGrant.examTitle}</div>
                  <div><span className="text-[#64748B]">Diberikan:</span> {historyModalGrant.issuedAt || 'Tercatat di sistem'}</div>
                  <div><span className="text-[#64748B]">Status:</span> <b>{historyModalGrant.status === 'USED' ? 'Sudah Digunakan' : historyModalGrant.status === 'REVOKED' ? 'Dicabut' : 'Izin Aktif'}</b></div>
                </div>

                <p className="text-[12px] text-[#64748B]">
                  Percobaan remedial menghasilkan record ExamAttempt terisolasi tanpa menimpa riwayat nilai ujian pertama siswa (D-11).
                </p>
              </div>

              <div className="flex items-center justify-end pt-3 border-t border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setHistoryModalGrant(null)}
                  className="px-4 py-2 text-[12.5px] font-medium text-[#475569] bg-white border border-[#CBD5E1] rounded-[4px] hover:bg-[#F8FAFC] transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function TeacherRemedialPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#64748B]">Memuat data remedial...</div>}>
      <RemedialContent />
    </Suspense>
  );
}
