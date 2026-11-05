'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  FileText,
  FileCheck,
  Clock,
  BookOpen,
  ArrowRight,
  ShieldAlert,
  Bell,
  CheckCircle2,
  Users,
  AlertCircle,
  Plus,
} from 'lucide-react';

export default function TeacherDashboardPage() {
  const [activeExams] = useState([
    {
      id: 'e1',
      title: 'Latihan Matematika Bab Pecahan',
      subject: 'Matematika',
      classGroup: 'Kelas 4A',
      status: 'OPEN',
      submittedCount: 28,
      totalStudents: 30,
      pct: 93,
      pendingEssayCount: 4,
    },
    {
      id: 'e2',
      title: 'Ulangan IPAS Siklus Air & Cuaca',
      subject: 'IPAS (IPA & IPS)',
      classGroup: 'Kelas 5A',
      status: 'OPEN',
      submittedCount: 15,
      totalStudents: 32,
      pct: 47,
      pendingEssayCount: 0,
    },
  ]);

  const todoItems = [
    {
      id: 'td1',
      type: 'review',
      icon: 'fileCheck',
      text: '4 jawaban esai/isian menunggu penilaian manual (D-16) · Latihan Matematika · Kelas 4A',
      actionLabel: 'Periksa',
      href: '/teacher/grading',
      tone: 'caution' as const,
    },
    {
      id: 'td2',
      type: 'sub',
      icon: 'users',
      text: '28 lembar jawaban dikumpulkan dari perangkat siswa · Latihan Matematika · Kelas 4A',
      actionLabel: 'Lihat',
      href: '/teacher/monitoring',
      tone: 'info' as const,
    },
    {
      id: 'td3',
      type: 'sec',
      icon: 'shieldAlert',
      text: '1 indikasi perpindahan aplikasi tercatat (bukan bukti pasti kecurangan) · Kelas 4A',
      actionLabel: 'Periksa',
      href: '/teacher/monitoring',
      tone: 'caution' as const,
    },
    {
      id: 'td4',
      type: 'acc',
      icon: 'bell',
      text: 'Perubahan akses ujian oleh Admin telah disetujui untuk Kelas 5A',
      actionLabel: 'Buka',
      href: '/notifications',
      tone: 'neutral' as const,
    },
  ];

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/dashboard">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/teacher/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Dashboard Guru (W08)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Dashboard Guru &amp; Pengajar
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Ringkasan pekerjaan pengajaran, antrean penilaian manual, dan pemantauan ujian kelas aktif.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/teacher/question-banks"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Bank Soal</span>
            </Link>
            <Link
              href="/teacher/exams/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 text-white" />
              <span>+ Buat Ujian Baru</span>
            </Link>
          </div>
        </div>

        {/* 4 Kartu Metrik Ringkasan Guru */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Ujian Aktif Berjalan</div>
              <div className="text-[20px] font-bold text-[#0D1526] font-mono">2 <span className="text-[13px] font-normal text-[#475569]">Sesi</span></div>
              <div className="text-[11.5px] text-[#15803D] font-medium">Kelas 4A &amp; 5A</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Menunggu Penilaian (D-16)</div>
              <div className="text-[20px] font-bold text-[#B45309] font-mono">4 <span className="text-[13px] font-normal text-[#475569]">Esai</span></div>
              <div className="text-[11.5px] text-[#B45309] font-medium">Koreksi manual guru</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Bank Soal Tersimpan</div>
              <div className="text-[20px] font-bold text-[#0D1526] font-mono">7 <span className="text-[13px] font-normal text-[#475569]">Butir</span></div>
              <div className="text-[11.5px] text-[#64748B]">Lintas 5 mata pelajaran</div>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[12px] font-medium text-[#64748B]">Sesi Sekolah (D-07)</div>
              <div className="text-[14px] font-bold text-[#15803D] flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                <span>Terbuka</span>
              </div>
              <div className="text-[11.5px] text-[#64748B] font-mono">Kunci otomatis: 16.00 WITA</div>
            </div>
          </div>
        </div>

        {/* Antrean Tindakan Guru (.todo) */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#B45309]" />
              <h2 className="text-[14px] font-bold text-[#0D1526]">
                Perlu Ditindaklanjuti Guru
              </h2>
            </div>
            <span className="text-[12px] text-[#64748B]">
              {todoItems.length} jenis pekerjaan menunggu aksi
            </span>
          </div>

          <div className="divide-y divide-[#F1F5F9]">
            {todoItems.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-[13px]"
              >
                <div className="flex items-start sm:items-center gap-2.5 text-[#334155]">
                  <span
                    className={`w-7 h-7 rounded-[6px] border flex items-center justify-center shrink-0 ${
                      item.tone === 'caution'
                        ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                        : item.tone === 'info'
                        ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                        : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#64748B]'
                    }`}
                  >
                    {item.type === 'review' && <FileCheck className="w-3.5 h-3.5" />}
                    {item.type === 'sub' && <Users className="w-3.5 h-3.5" />}
                    {item.type === 'sec' && <ShieldAlert className="w-3.5 h-3.5" />}
                    {item.type === 'acc' && <Bell className="w-3.5 h-3.5" />}
                  </span>
                  <span className="font-medium text-[#1E293B]">{item.text}</span>
                </div>

                <Link
                  href={item.href}
                  className="px-3 py-1 text-[12px] font-semibold text-[#0D1526] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] rounded-[4px] self-start sm:self-auto shrink-0 transition-colors"
                >
                  {item.actionLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Ujian Saya yang Sedang Berlangsung (.cls-grid) */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[#0D1526]">
                Ujian Saya yang Sedang Berlangsung
              </h2>
              <p className="text-[12.5px] text-[#64748B]">
                Hanya menampilkan ujian yang aktif dibuka di kelas. Draf dan paket ujian lengkap dikelola di halaman Ujian dan Soal.
              </p>
            </div>

            <Link
              href="/teacher/exams"
              className="text-[13px] font-medium text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
            >
              <span>Semua Ujian &amp; Soal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeExams.map((exam) => (
              <div
                key={exam.id}
                className="p-4 border border-[#E3E8F0] rounded-[8px] bg-[#F8FAFC] flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 bg-white border border-[#CBD5E1] rounded text-[11.5px] font-semibold text-[#334155]">
                      {exam.classGroup} · {exam.subject}
                    </span>
                    <StatusBadge tone="positive" label="Sedang Berlangsung" />
                  </div>

                  <h3 className="font-bold text-[14.5px] text-[#0D1526] mb-1">
                    {exam.title}
                  </h3>
                  <div className="text-[12px] text-[#64748B]">
                    Akses dibuka oleh Admin · Server LAN offline aktif
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[12px] font-medium text-[#475569]">
                    <span>Progres Pengumpulan:</span>
                    <span className="font-mono font-bold text-[#0D1526]">
                      {exam.submittedCount} / {exam.totalStudents} Siswa ({exam.pct}%)
                    </span>
                  </div>

                  <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#15803D] rounded-full transition-all duration-300"
                      style={{ width: `${exam.pct}%` }}
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-2">
                    {exam.pendingEssayCount > 0 ? (
                      <span className="text-[11.5px] font-medium text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                        {exam.pendingEssayCount} esai menunggu skor
                      </span>
                    ) : (
                      <span className="text-[11.5px] text-[#15803D] font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Semua terotomatisasi</span>
                      </span>
                    )}

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/teacher/monitoring?exam=${exam.id}`}
                        className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded transition-colors"
                      >
                        Pantau
                      </Link>
                      <Link
                        href={`/teacher/grading?exam=${exam.id}`}
                        className="px-2.5 py-1 text-[12px] font-semibold text-white bg-[#0D1526] hover:bg-[#1E293B] rounded transition-colors"
                      >
                        Hasil &amp; Nilai
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pemberitahuan SOP & Kewenangan Guru */}
        <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#475569] flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#0D1526]">Kewenangan Akademik Guru (Baseline MTADP):</span>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">
              Guru berwenang penuh menyusun butir soal, membuat wadah ujian, dan memeriksa jawaban esai manual kapan saja. Akses pengerjaan siswa ke server LAN diatur dan diaktifkan secara terpusat oleh Admin Sekolah (Baseline D-40 &amp; D-39).
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
