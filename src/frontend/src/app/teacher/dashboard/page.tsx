'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  Plus,
  FileSearch,
  Send,
  ShieldAlert,
  Unlock,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { INITIAL_NOTIFICATIONS, NotificationItem } from '@/lib/mock-system';

interface ExamCardItem {
  id: string;
  cls: string;
  subject: string;
  title: string;
  created: string;
  status: 'OPEN';
  statusLabel: string;
  timeSub: string;
  submitted: number;
  total: number;
  pct: number;
}

export default function TeacherDashboardPage() {
  const router = useRouter();

  // Accordion toggle states (Default tertutup sesuai prototype Stage 3)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    todo: false,
    mine: false,
  });

  const [unreadNotifsCount, setUnreadNotifsCount] = useState<number>(1);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('eduji_notifications');
      if (stored) {
        const parsed: NotificationItem[] = JSON.parse(stored);
        const unread = parsed.filter(
          (n) => n.roles.includes('teacher') && !n.read
        ).length;
        setUnreadNotifsCount(unread);
      } else {
        const unread = INITIAL_NOTIFICATIONS.filter(
          (n) => n.roles.includes('teacher') && !n.read
        ).length;
        setUnreadNotifsCount(unread);
      }
    } catch {
      setUnreadNotifsCount(1);
    }
  }, []);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Todo Items for Teacher (sesuai todoItems() di prototype pages-3.js)
  const todoList = [
    {
      id: 'td-review',
      icon: <FileSearch className="w-4 h-4 text-[#D97706]" />,
      text: '4 jawaban esai/isian menunggu penilaian · Latihan Matematika Bab Pecahan · Kelas 4A',
      act: 'Periksa',
      href: '/teacher/grading',
    },
    {
      id: 'td-sub',
      icon: <Send className="w-4 h-4 text-[#2563EB]" />,
      text: '28 pengumpulan dari layar siswa simulasi · Latihan Matematika Bab Pecahan · Kelas 4A',
      act: 'Lihat',
      href: '/teacher/monitoring',
    },
    {
      id: 'td-sec',
      icon: <ShieldAlert className="w-4 h-4 text-[#DC2626]" />,
      text: '1 indikasi perpindahan aplikasi (bukan bukti pasti kecurangan) · Latihan Matematika Bab Pecahan · Kelas 4A',
      act: 'Periksa',
      href: '/teacher/monitoring',
    },
    {
      id: 'td-acc',
      icon: <Unlock className="w-4 h-4 text-[#3B82F6]" />,
      text: '1 perubahan akses ujian oleh Admin belum dibaca',
      act: 'Buka',
      href: '/notifications',
    },
  ];

  // Active Ongoing Exams for Guru (sesuai groupedExams(mine) di prototype pages-3.js)
  const activeExams: ExamCardItem[] = [
    {
      id: 'e1',
      cls: '4A',
      subject: 'Matematika',
      title: 'Latihan Matematika Bab Pecahan',
      created: 'Hari ini 07.30',
      status: 'OPEN',
      statusLabel: 'Ujian Dibuka',
      timeSub: 'Latihan Matematika Bab Pecahan · Dibuka hari ini 07.30',
      submitted: 28,
      total: 30,
      pct: 93,
    },
    {
      id: 'e2',
      cls: '5A',
      subject: 'IPAS',
      title: 'Ulangan IPAS Siklus Air & Cuaca',
      created: 'Hari ini 08.00',
      status: 'OPEN',
      statusLabel: 'Ujian Dibuka',
      timeSub: 'Ulangan IPAS Siklus Air & Cuaca · Dibuka hari ini 08.00',
      submitted: 15,
      total: 32,
      pct: 47,
    },
  ];

  const sumTodo = `${todoList.length} jenis pekerjaan · 4 jawaban menunggu penilaian`;
  const sumMine = `${activeExams.length} sesi ujian sedang berlangsung · dikelompokkan per kelas dan mata pelajaran`;

  return (
    <AppShell initialRole="teacher" currentPath="/teacher/dashboard">
      <div className="space-y-4 max-w-[1020px]">
        {/* Header Halaman (H.head W05) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W05</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Dashboard
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Ringkasan pekerjaan Guru · SDIT Al-Farih
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/teacher/question-banks"
              className="btn ghost text-[12.5px] inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Bank Soal</span>
            </Link>
            <Link
              href="/teacher/exams/new"
              className="btn primary text-[12.5px] inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Buat Ujian Baru</span>
            </Link>
          </div>
        </div>

        {/* Akordeon 1: Perlu Ditindaklanjuti (todo) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.todo}
              onClick={() => toggleSection('todo')}
            >
              <span
                className={`acc-chev transition-transform ${
                  openSections.todo ? 'rotate-90' : ''
                }`}
                aria-hidden="true"
              >
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Perlu ditindaklanjuti</span>
              <span className="acc-n">{todoList.length}</span>
              {!openSections.todo && <span className="acc-sum">{sumTodo}</span>}
            </button>
          </h2>

          {openSections.todo && (
            <div className="acc-b space-y-2">
              <div className="divide-y divide-[#E3E8F0] border border-[#E3E8F0] rounded-[8px] overflow-hidden bg-white">
                {todoList.map((item) => (
                  <div key={item.id} className="todo p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="todo-ic shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="text-[13px] text-[#334155] truncate">
                        {item.text}
                      </span>
                    </div>
                    <Link
                      href={item.href}
                      className="btn ghost text-[12px] h-[30px] px-2.5 shrink-0"
                    >
                      {item.act}
                    </Link>
                  </div>
                ))}
              </div>
              <p className="todo-note text-[12px] text-[#64748B] pt-1">
                Permintaan remedial dari siswa belum disimulasikan (layar siswa belum punya alur permintaan). Izin remedial diberikan Guru di menu Hasil dan Penilaian.
              </p>
            </div>
          )}
        </section>

        {/* Akordeon 2: Ujian Saya (mine) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.mine}
              onClick={() => toggleSection('mine')}
            >
              <span
                className={`acc-chev transition-transform ${
                  openSections.mine ? 'rotate-90' : ''
                }`}
                aria-hidden="true"
              >
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Ujian saya</span>
              <span className="acc-n">{activeExams.length}</span>
              {!openSections.mine && <span className="acc-sum">{sumMine}</span>}
            </button>
          </h2>

          {openSections.mine && (
            <div className="acc-b space-y-3">
              <div className="cls-grid grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeExams.map((item) => {
                  const notSubm = Math.max(0, item.total - item.submitted);
                  return (
                    <div key={item.id} className="cls-card cls-exam">
                      {/* Baris 1: Kelas Tag + Badge Status */}
                      <div className="cls-card-top flex items-center justify-between">
                        <span className="cls-tag-clean">Kelas {item.cls}</span>
                        <StatusBadge tone="positive" label={item.statusLabel} />
                      </div>

                      {/* Baris 2: Judul Mapel & Subtitle */}
                      <div className="cls-card-title-block mt-2">
                        <div className="cls-exam-t font-semibold text-[15px] text-[#0D1526]">
                          {item.subject}
                        </div>
                        <div className="cls-exam-sub text-[12.5px] text-[#64748B] mt-0.5">
                          {item.timeSub}
                        </div>
                      </div>

                      {/* Baris 3: Progress Box Pengumpulan */}
                      <div className="cls-prog-box mt-3 p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px]">
                        <div className="cls-prog-top flex items-center justify-between text-[12.5px] text-[#334155] mb-1.5">
                          <span>
                            <b className="num font-mono">{item.submitted}</b> dari{' '}
                            <b className="num font-mono">{item.total}</b> siswa mengumpulkan
                          </span>
                          <b className="num font-mono font-semibold">{item.pct}%</b>
                        </div>
                        <div
                          className="pbar w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden"
                          role="img"
                          aria-label={`${item.pct}% siswa mengumpulkan`}
                        >
                          <div
                            className="bg-[#2563EB] h-full rounded-full transition-all"
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                        <div className="cls-prog-bot flex items-center justify-between text-[11.5px] text-[#64748B] mt-1.5">
                          <span className="cls-prog-stat flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                            Sudah mengumpulkan:{' '}
                            <b className="num font-mono">{item.submitted}</b>
                          </span>
                          <span className="cls-prog-stat flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                            Belum: <b className="num font-mono">{notSubm}</b>
                          </span>
                        </div>
                      </div>

                      {/* Baris 4: Tombol Aksi Seragam */}
                      <div className="cls-exam-act mt-3">
                        <Link
                          href="/teacher/monitoring"
                          className="btn primary w-full text-center justify-center text-[12.5px]"
                        >
                          Pantau ujian
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="meta text-[12px] text-[#64748B]">
                Hanya menampilkan ujian yang sedang berlangsung. Draf dan ujian mendatang dikelola di halaman{' '}
                <Link href="/teacher/exams" className="text-[#2563EB] underline hover:text-[#1D4ED8]">
                  Ujian dan Soal
                </Link>
                . Angka pengerjaan di atas adalah data contoh di memori peramban.
              </p>
            </div>
          )}
        </section>

        {/* Footer Meta Note */}
        <p className="meta text-[12px] text-[#64748B] pt-2 border-t border-[#E3E8F0]">
          Guru dapat menyiapkan atau mengedit ujian dan memeriksa jawaban kapan saja. Pembukaan akses ujian bagi siswa diatur oleh Admin.{' '}
          {unreadNotifsCount > 0 && (
            <Link href="/notifications" className="text-[#2563EB] underline font-medium">
              {unreadNotifsCount} notifikasi belum dibaca.
            </Link>
          )}
        </p>
      </div>
    </AppShell>
  );
}