'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import {
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  Radio,
  Clock,
  ArrowRight,
  ShieldAlert,
  Building,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { AccessStatusBadge, OverrideBadge } from '@/components/ui/badge';
import { ExamClassAccess, OperationalSession } from '@/types';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalClasses: 8,
    totalSubjects: 0,
    totalTeachers: 0,
  });
  const [session, setSession] = useState<OperationalSession | null>(null);
  const [recentAccesses, setRecentAccesses] = useState<ExamClassAccess[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [classesRes, subjectsRes, studentsRes, teachersRes, sessionRes, accessRes]: any = await Promise.all([
          apiClient.get('/classes'),
          apiClient.get('/subjects'),
          apiClient.get('/admin/students'),
          apiClient.get('/admin/users'),
          apiClient.get('/operational-session'),
          apiClient.get('/exam-access'),
        ]);

        const studentList = Array.isArray(studentsRes?.data) ? studentsRes.data : [];
        const teacherList = Array.isArray(teachersRes?.data) ? teachersRes.data.filter((u: any) => u.role === 'TEACHER') : [];

        setStats({
          totalClasses: classesRes?.data?.length || 8,
          totalSubjects: subjectsRes?.data?.length || 0,
          totalStudents: studentList.length,
          totalTeachers: teacherList.length,
        });

        if (sessionRes?.success) setSession(sessionRes.data);
        if (accessRes?.success) setRecentAccesses(accessRes.data.slice(0, 5));
      } catch (err) {
        // Fallback gracefully
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  return (
    <AdminLayout>
      {/* Page Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Dashboard Ringkasan</h1>
          <p className="text-sm text-slate-500 mt-1">
            Pusat kendali operasional dan master data SDIT Al-Farih (WITA / Asia/Makassar)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/kontrol-akses"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
          >
            <Radio className="w-4 h-4" />
            <span>Kontrol Akses Ujian (W11)</span>
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Siswa */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Siswa Aktif</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1.5">{isLoading ? '...' : stats.totalStudents}</h3>
            <Link href="/siswa" className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold hover:underline mt-2">
              Kelola Roster <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Rombel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rombel Kelas</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1.5">{stats.totalClasses} Rombel</h3>
            <Link href="/rombel" className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold hover:underline mt-2">
              3A s.d. 6B (D-70) <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Mata Pelajaran */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mata Pelajaran</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1.5">{isLoading ? '...' : stats.totalSubjects}</h3>
            <Link href="/mata-pelajaran" className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold hover:underline mt-2">
              Daftar Mapel <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        {/* Guru */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Guru Terdaftar</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1.5">{isLoading ? '...' : stats.totalTeachers}</h3>
            <Link href="/staf" className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold hover:underline mt-2">
              Kelola Staf <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Operational Session Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 mt-0.5">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                Status Sesi Operasional Sekolah Hari Ini
                {session?.is_manually_closed ? (
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                    DARURAT DITUTUP
                  </span>
                ) : session?.is_open ? (
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    TERBUKA (NORMAL)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    DI LUAR JAM OPERASIONAL
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Jam Penguncian: <span className="font-semibold text-slate-800">{session?.lock_time ? session.lock_time.substring(0, 5) + ' WITA' : '16:00 WITA'}</span>. Siswa yang sedang mengerjakan tetap diizinkan menyelesaikan ujian (D-43).
              </p>
            </div>
          </div>
          <Link
            href="/sesi-operasional"
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs transition-colors shrink-0 text-center"
          >
            Pengaturan Sesi & Sakelar Darurat (D-69)
          </Link>
        </div>
      </div>

      {/* Live Exam Class Access Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-base font-bold text-slate-900">Pemantauan Akses Ujian Kelas Terkini</h3>
            <p className="text-xs text-slate-500 mt-0.5">Ringkasan status pembukaan ujian per rombel (W11)</p>
          </div>
          <Link
            href="/kontrol-akses"
            className="text-xs text-emerald-600 font-semibold hover:underline inline-flex items-center gap-1"
          >
            Buka Kontrol Lengkap <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Ujian</th>
                <th className="px-6 py-3.5">Rombel Kelas</th>
                <th className="px-6 py-3.5">Status Akses</th>
                <th className="px-6 py-3.5">Override Manual</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {recentAccesses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Belum ada sesi ujian kelas yang dikonfigurasi.
                  </td>
                </tr>
              ) : (
                recentAccesses.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {acc.exam_title || 'Ujian Sekolah'}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      Kelas {acc.class_name}
                    </td>
                    <td className="px-6 py-4">
                      <AccessStatusBadge status={acc.access_status} />
                    </td>
                    <td className="px-6 py-4">
                      <OverrideBadge status={acc.manual_override_status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/kontrol-akses"
                        className="text-xs font-semibold text-emerald-600 hover:text-emerald-800"
                      >
                        Kelola
                      </Link>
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
