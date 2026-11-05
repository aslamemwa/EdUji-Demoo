'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  LockOpen,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface ExamCardData {
  id: string;
  cls: string;
  subject: string;
  title: string;
  status: 'OPEN' | 'NOT_OPEN' | 'ACCESS_CLOSED' | 'COMPLETED';
  statusLabel: string;
  timeSub: string;
  submitted: number;
  total: number;
  pct: number;
}

export default function AdminDashboardPage() {
  // Accordion toggle states (Default tertutup / false saat Dashboard pertama kali dimasuki sesuai prototipe Stage 3)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    adminTodo: false,
    adminOpen: false,
    adminNotOpen: false,
    adminClosed: false,
    adminDone: false,
  });

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const ongoingExams: ExamCardData[] = [
    {
      id: 'e1',
      cls: '4A',
      subject: 'Matematika',
      title: 'Latihan Matematika Bab Pecahan',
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
      status: 'OPEN',
      statusLabel: 'Ujian Dibuka',
      timeSub: 'Ulangan IPAS Siklus Air & Cuaca · Dibuka hari ini 08.00',
      submitted: 15,
      total: 32,
      pct: 47,
    },
  ];

  const readyExams: ExamCardData[] = [
    {
      id: 'e3',
      cls: '6B',
      subject: 'Bahasa Arab',
      title: 'Evaluasi Bahasa Arab Mufradat',
      status: 'NOT_OPEN',
      statusLabel: 'Siap Dibuka',
      timeSub: 'Evaluasi Bahasa Arab Mufradat · Siap dibuka untuk siswa',
      submitted: 0,
      total: 28,
      pct: 0,
    },
  ];

  const renderExamCard = (item: ExamCardData) => {
    const notSubm = Math.max(0, item.total - item.submitted);
    return (
      <div key={item.id} className="cls-card cls-exam">
        <div className="cls-card-top">
          <span className="cls-tag-clean">Kelas {item.cls}</span>
          <StatusBadge
            tone={item.status === 'OPEN' ? 'positive' : 'neutral'}
            label={item.statusLabel}
          />
        </div>

        <div className="cls-card-title-block">
          <div className="cls-exam-t">{item.subject}</div>
          <div className="cls-exam-sub">{item.timeSub}</div>
        </div>

        {item.status === 'NOT_OPEN' && item.submitted === 0 ? (
          <div className="cls-prog-box">
            <div className="cls-prog-top">
              <span>Sudah disiapkan Guru · Belum ada siswa mengerjakan</span>
              <b className="num font-mono">0%</b>
            </div>
            <div className="pbar" role="img" aria-label="0% siswa mengumpulkan">
              <i style={{ width: '0%' }} />
            </div>
            <div className="cls-prog-bot">
              <span className="cls-prog-stat">
                Sudah mengumpulkan: <b className="num font-mono">0</b>
              </span>
              <span className="cls-prog-stat">
                Belum: <b className="num font-mono">0</b>
              </span>
            </div>
          </div>
        ) : (
          <div className="cls-prog-box">
            <div className="cls-prog-top">
              <span>
                <b className="num font-mono">{item.submitted}</b> dari{' '}
                <b className="num font-mono">{item.total}</b> siswa mengumpulkan
              </span>
              <b className="num font-mono">{item.pct}%</b>
            </div>
            <div className="pbar" role="img" aria-label={`${item.pct}% siswa mengumpulkan`}>
              <i style={{ width: `${item.pct}%` }} />
            </div>
            <div className="cls-prog-bot">
              <span className="cls-prog-stat">
                Sudah mengumpulkan: <b className="num font-mono">{item.submitted}</b>
              </span>
              <span className="cls-prog-stat">
                Belum: <b className="num font-mono">{notSubm}</b>
              </span>
            </div>
          </div>
        )}

        <div className="cls-exam-act">
          {item.status === 'OPEN' ? (
            <>
              <Link
                href="/admin/monitoring"
                className="btn primary flex-1 text-center justify-center text-[12.5px]"
              >
                Pantau ujian
              </Link>
              <Link
                href="/admin/monitoring"
                className="btn ghost flex-1 text-center justify-center text-[12.5px]"
              >
                Atur akses
              </Link>
            </>
          ) : (
            <Link
              href="/admin/monitoring"
              className="btn primary w-full text-center justify-center text-[12.5px]"
            >
              Atur akses
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/dashboard">
      <div className="space-y-4">
        {/* Header Halaman (H.head) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="wf">W04</span>
              <span className="sample">SIMULASI</span>
            </div>
            <h1 className="text-[22px] font-bold tracking-tight text-[#0D1526]">
              Dashboard
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Ringkasan operasional ujian sekolah · SDIT Al-Farih
            </p>
          </div>

          <div>
            <Link href="/admin/monitoring" className="btn primary">
              Kontrol Akses Ujian
            </Link>
          </div>
        </div>

        {/* Operational Session Banner (.ses-card) */}
        <div className="ses-card">
          <div className="ses-info">
            <StatusBadge
              tone="positive"
              label="Sesi operasional aktif · kunci 16.00 WITA (contoh)"
            />
            <span className="meta">
              Berlaku untuk seluruh kelas · tidak memutus siswa yang sedang mengerjakan (D-07, D-43)
            </span>
          </div>
          <div>
            <Link href="/admin/settings" className="btn ghost">
              Pengaturan sesi
            </Link>
          </div>
        </div>

        {/* Akordeon 1: Perlu Tindakan (adminTodo) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.adminTodo}
              onClick={() => toggleSection('adminTodo')}
            >
              <span className="acc-chev" aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Perlu tindakan</span>
              <span className="acc-n">2</span>
              {!openSections.adminTodo && (
                <span className="acc-sum">2 butir operasional menunggu tindak lanjut</span>
              )}
            </button>
          </h2>
          {openSections.adminTodo && (
            <div className="acc-b space-y-1">
              <div className="todo">
                <span className="todo-ic" aria-hidden="true">
                  <LockOpen className="w-4 h-4 text-[#3B5BDB]" />
                </span>
                <span>
                  1 ujian sudah disiapkan Guru dan menunggu dibuka aksesnya (Kelas 6B)
                </span>
                <Link href="/admin/monitoring" className="btn ghost">
                  Atur akses
                </Link>
              </div>
              <div className="todo">
                <span className="todo-ic" aria-hidden="true">
                  <ShieldAlert className="w-4 h-4 text-[#B45309]" />
                </span>
                <span>
                  1 indikasi keamanan ujian tercatat (indikasi perpindahan aplikasi, bukan bukti pasti kecurangan)
                </span>
                <Link href="/admin/audit" className="btn ghost">
                  Lihat catatan
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Akordeon 2: Ujian sedang berlangsung (adminOpen) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.adminOpen}
              onClick={() => toggleSection('adminOpen')}
            >
              <span className="acc-chev" aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Ujian sedang berlangsung</span>
              <span className="acc-n">{ongoingExams.length}</span>
              {!openSections.adminOpen && (
                <span className="acc-sum">
                  {ongoingExams.length} sesi kelas · sedang berlangsung di kelas
                </span>
              )}
            </button>
          </h2>
          {openSections.adminOpen && (
            <div className="acc-b">
              <div className="cls-grid">
                {ongoingExams.map((item) => renderExamCard(item))}
              </div>
            </div>
          )}
        </section>

        {/* Akordeon 3: Ujian belum dimulai (adminNotOpen) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.adminNotOpen}
              onClick={() => toggleSection('adminNotOpen')}
            >
              <span className="acc-chev" aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Ujian belum dimulai</span>
              <span className="acc-n">{readyExams.length}</span>
              {!openSections.adminNotOpen && (
                <span className="acc-sum">
                  {readyExams.length} sesi kelas · belum dimulai (siap dibuka oleh Admin)
                </span>
              )}
            </button>
          </h2>
          {openSections.adminNotOpen && (
            <div className="acc-b">
              <div className="cls-grid">
                {readyExams.map((item) => renderExamCard(item))}
              </div>
            </div>
          )}
        </section>

        {/* Akordeon 4: Akses ditutup (adminClosed) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.adminClosed}
              onClick={() => toggleSection('adminClosed')}
            >
              <span className="acc-chev" aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Akses ditutup</span>
              <span className="acc-n">0</span>
              {!openSections.adminClosed && (
                <span className="acc-sum">Tidak ada ujian berstatus akses ditutup</span>
              )}
            </button>
          </h2>
          {openSections.adminClosed && (
            <div className="acc-b">
              <div className="todo-empty">Tidak ada ujian berstatus akses ditutup.</div>
            </div>
          )}
        </section>

        {/* Akordeon 5: Ujian selesai (adminDone) */}
        <section className="acc">
          <h2 className="m-0">
            <button
              type="button"
              className="acc-h"
              aria-expanded={openSections.adminDone}
              onClick={() => toggleSection('adminDone')}
            >
              <span className="acc-chev" aria-hidden="true">
                <ChevronRight className="w-4 h-4" />
              </span>
              <span className="acc-t">Ujian selesai</span>
              <span className="acc-n">0</span>
              {!openSections.adminDone && (
                <span className="acc-sum">Belum ada ujian yang ditandai selesai</span>
              )}
            </button>
          </h2>
          {openSections.adminDone && (
            <div className="acc-b">
              <div className="todo-empty">Belum ada ujian yang ditandai selesai.</div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
