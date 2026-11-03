'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { ClassGroup, Student } from '@/types';
import { ArrowLeft, Users, GraduationCap, AlertCircle, ShieldCheck } from 'lucide-react';

interface ClassDetailResponse extends ClassGroup {
  students: Student[];
}

export default function ClassDetailPage() {
  const params = useParams();
  const classId = params.id as string;

  const [classData, setClassData] = useState<ClassDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadClassDetail() {
      try {
        const res: any = await apiClient.get(`/admin/classes/${classId}`);
        if (res?.success) {
          setClassData(res.data);
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'Gagal memuat detail rombel.');
      } finally {
        setIsLoading(false);
      }
    }

    if (classId) {
      loadClassDetail();
    }
  }, [classId]);

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link
          href="/rombel"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-600 font-semibold mb-3 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Rombel</span>
        </Link>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>Rombel Kelas {classData?.name || '...'}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                Tingkat {classData?.grade_level || '-'} SD
              </span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Daftar seluruh siswa terdaftar pada rombel ini (Total: {classData?.students?.length || 0} Siswa)
            </p>
          </div>
          <Link
            href={`/siswa?class_id=${classId}`}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors text-center"
          >
            Kelola di Halaman Siswa Global
          </Link>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {/* Student List in Class */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Roster Siswa Rombel {classData?.name}</span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Format NIS / SATU ID Permanen (D-58)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5 w-12 text-center">No</th>
                <th className="px-6 py-3.5">Kode Siswa (NIS / SATU ID)</th>
                <th className="px-6 py-3.5">Nama Lengkap Siswa</th>
                <th className="px-6 py-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-xs text-slate-400">
                    Memuat data siswa kelas...
                  </td>
                </tr>
              ) : !classData?.students || classData.students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-xs text-slate-400">
                    Belum ada siswa yang terdaftar di rombel ini.
                  </td>
                </tr>
              ) : (
                classData.students.map((std, idx) => (
                  <tr key={std.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 text-center font-medium text-slate-400 text-xs">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-slate-900 text-xs flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {std.student_id}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {std.full_name}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {std.is_active ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          AKTIF
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          NONAKTIF
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
