'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { DataTable } from '@/components/ui/data-table';
import { MasterDataTabs } from '@/components/admin/master-data-tabs';
import { Users, ArrowRight, Loader2 } from 'lucide-react';
import { masterDataService } from '@/lib/api/services/master-data.service';

interface ClassGroup {
  id: string;
  name: string;
  grade: number;
  homeroomTeacher: string;
  studentCount: number;
}

export default function AdminClassesPage() {
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchClasses() {
      setIsLoading(true);
      try {
        const data = await masterDataService.getClasses();
        const mapped = data.map((c: any) => ({
          id: c.id,
          name: `Kelas ${c.name}`,
          grade: c.level || parseInt(c.name.charAt(0), 10) || 4,
          homeroomTeacher: c.homeroomTeacher || 'Wali Kelas SDIT Al-Farih',
          studentCount: Number(c.studentCount) || 30,
        }));
        setClasses(mapped);
      } catch (err) {
        console.error('Failed to fetch classes:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchClasses();
  }, []);

  const totalStudents = classes.reduce((acc, c) => acc + c.studentCount, 0);

  return (
    <AppShell initialRole="admin" currentPath="/admin/classes">
      <div className="space-y-4">
        {/* Page Header (H.head W19) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W19</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Data Master Sekolah
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Daftar 8 rombongan belajar resmi SDIT Al-Farih (Tingkat 3 s.d. 6) · Total {totalStudents} siswa terdaftar
            </p>
          </div>

          <div>
            <Link href="/admin/students" className="btn primary">
              <Users className="w-3.5 h-3.5" />
              <span>Kelola Roster Siswa</span>
            </Link>
          </div>
        </div>

        {/* Master Data Sub-Navigation Tabs */}
        <MasterDataTabs activeTab="classes" />

        {/* Tabel Rombel Resmi SDIT (Sentence Case Headers) */}
        <DataTable
          headers={['Rombongan Belajar', 'Tingkat', 'Wali Kelas', 'Jumlah Siswa', 'Aksi']}
          isEmpty={classes.length === 0}
        >
          {classes.map((c) => (
            <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors border-b border-[#F1F5F9]">
              <td className="px-3.5 py-3 font-semibold text-[#0D1526]">{c.name}</td>
              <td className="px-3.5 py-3 text-[#475569]">Kelas {c.grade} SDIT</td>
              <td className="px-3.5 py-3 text-[#334155]">{c.homeroomTeacher}</td>
              <td className="px-3.5 py-3 font-mono text-[13px] text-[#0D1526]">
                <b className="num">{c.studentCount}</b> siswa
              </td>
              <td className="px-3.5 py-3">
                <div className="td-acts">
                  <Link
                    href={`/admin/students?class=${c.id}`}
                    className="btn ghost text-[12px] h-[30px] px-2.5 inline-flex items-center gap-1"
                  >
                    <span>Buka Roster</span>
                    <ArrowRight className="w-3 h-3 text-[#64748B]" />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>

        <p className="meta mt-2">
          Struktur rombongan belajar SDIT Al-Farih bersifat tetap (8 rombel paralel A & B untuk jenjang kelas 3 hingga 6). Penambahan dan perpindahan siswa dilakukan melalui menu Roster Siswa.
        </p>
      </div>
    </AppShell>
  );
}
