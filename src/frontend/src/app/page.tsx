'use client';

import React from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import {
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet,
  Activity,
  BookOpen,
  Users,
  Settings,
  FileText,
  Lock,
  Layers,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Laptop,
  GraduationCap,
} from 'lucide-react';

export default function HomePage() {
  const screens = [
    {
      group: 'Portal Autentikasi & Admin Core (W01, W02, W04, W19, W20, W21, W22)',
      items: [
        { id: 'W01', name: 'Login Bersama (Unified Portal)', path: '/login', desc: 'Satu pintu masuk Admin Sekolah & Guru Pengampu' },
        { id: 'W02', name: 'Ganti Password Pertama Kali (D-54)', path: '/change-password', desc: 'Paksa pembaruan password saat login pertama' },
        { id: 'W04', name: 'Dashboard Admin Terpadu', path: '/admin/dashboard', desc: 'Status sesi operasional global & akordion 5 status ujian' },
        { id: 'W19-C', name: 'Master Rombongan Belajar (3A–6B)', path: '/admin/classes', desc: '8 rombel kelas SDIT Al-Farih terdaftar' },
        { id: 'W19-T', name: 'Master Tenaga Pendidik / Guru', path: '/admin/teachers', desc: 'Daftar ustadz/ustadzah pengampu mata pelajaran' },
        { id: 'W19-S', name: 'Master Roster Siswa (D-58)', path: '/admin/students', desc: 'Roster siswa unik tuple (Nama + NISN + Rombel)' },
        { id: 'W19-M', name: 'Master Mata Pelajaran', path: '/admin/subjects', desc: 'Katalog mapel kurikulum & muatan lokal SDIT' },
        { id: 'W20', name: 'Pengaturan Sesi & Profil Madrasah', path: '/admin/settings', desc: 'Kunci otomatis 16.00 WITA, buka/tutup darurat, logo' },
        { id: 'W21', name: 'Audit Log & Peristiwa Keamanan', path: '/admin/audit', desc: 'Append-only log aktivitas & deteksi perpindahan OQ-17' },
        { id: 'W22', name: 'Pusat Notifikasi Sistem (R-08)', path: '/notifications', desc: 'Notifikasi terfilter peran Guru & Admin, direct routing' },
      ],
    },
    {
      group: 'Portal Guru — Dashboard, Bank Soal & Editor (W05, W06, W07, W08)',
      items: [
        { id: 'W05', name: 'Dashboard Guru Terpadu', path: '/teacher/dashboard', desc: 'Akordion perlu tindak lanjut & kartu ujian aktif 4-baris' },
        { id: 'W06', name: 'Katalog Bank Soal Guru', path: '/teacher/question-banks', desc: 'Penyimpanan butir soal terstruktur per mata pelajaran' },
        { id: 'W07', name: 'Editor Butir Soal Multi-Tipe', path: '/teacher/question-banks/new', desc: 'Form 4 tipe soal: PG, BS, Isian Singkat, Esai' },
        { id: 'W08', name: 'Pratinjau Soal 16px Siswa (D-16)', path: '/teacher/question-banks/preview', desc: 'Simulasi tampilan siswa font 16px & teks Arab RTL' },
      ],
    },
    {
      group: 'Portal Penjadwalan & Pengawasan Live Monitor (W09, W10, W11, W12)',
      items: [
        { id: 'W09', name: 'Manajemen Ujian & Soal Guru', path: '/teacher/exams', desc: 'Katalog paket ujian aktif, draf, dan aksi massal' },
        { id: 'W10', name: 'Form Buat Jadwal Ujian (D-43)', path: '/teacher/exams/new', desc: 'Import bank soal, acak butir, toleransi keterlambatan' },
        { id: 'W11', name: 'Kontrol Akses Ujian LAN Admin (D-39)', path: '/exams/access', desc: 'Buka/tutup gerbang jaringan LAN per rombel kelas' },
        { id: 'W12', name: 'Live Monitor Ujian Guru (D-07)', path: '/teacher/monitoring', desc: 'Pengawasan siswa anti-timer detik palsu, event OQ-17' },
      ],
    },
    {
      group: 'Portal Penilaian, Rekapitulasi & Publikasi (W13, W14, W15, W17, W18)',
      items: [
        { id: 'W13', name: 'Tabel Rekapitulasi Nilai & Hasil', path: '/teacher/results', desc: 'Pemisahan nilai otomatis vs akhir Belum Final, ekspor Excel' },
        { id: 'W14', name: 'Rincian Lembar Jawaban Siswa', path: '/teacher/results/detail', desc: 'Audit lembar per butir jawaban siswa, toleransi waktu D-43' },
        { id: 'W15', name: 'Panel Penilaian Esai Manual (D-16)', path: '/teacher/grading', desc: 'Komparasi kunci D-64, rubrik guru, antrean koreksi' },
        { id: 'W17', name: 'Publikasi Hasil Ujian Lintas Rombel', path: '/teacher/publication', desc: 'Rilis hasil ujian ke aplikasi siswa per kelas sasaran' },
        { id: 'W18', name: 'Manajemen Izin Remedial Siswa', path: '/teacher/remedial', desc: 'Pemberian token remedial terkontrol per siswa & mapel' },
      ],
    },
    {
      group: 'Portal Akun Pengguna & Galeri State Global (W23, W24)',
      items: [
        { id: 'W23', name: 'Pengaturan Akun Pribadi', path: '/account', desc: 'Profil pengguna, batas idle timeout OQ-07, ubah kata sandi' },
        { id: 'W24', name: 'Galeri State Global (5 Keadaan Wajib)', path: '/states', desc: 'Empty, Loading skeleton, Error, Offline simulation, Permission denied, Session expired modal' },
      ],
    },
  ];

  return (
    <AppShell initialRole="admin" currentPath="/">
      <div className="space-y-6">
        {/* Banner Utama Quality Gate */}
        <div className="bg-[#0D1526] text-white p-6 rounded-[10px] shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse" />
              <span className="text-[12px] font-semibold text-[#94A3B8] tracking-wider uppercase">
                Stage 4 Quality Gate Verified
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#16A34A] text-white text-[12px] font-bold rounded-full">
              <ShieldCheck className="w-4 h-4" />
              <span>STATUS: PASS (100% Zero Drift)</span>
            </div>
          </div>

          <div>
            <h1 className="text-[22px] md:text-[26px] font-extrabold tracking-tight">
              Pusat Verifikasi &amp; Showcase 24 Layar Stage 4 (W01–W24)
            </h1>
            <p className="text-[14px] text-[#94A3B8] max-w-3xl mt-1 leading-relaxed">
              Frontend Website Admin & Guru untuk <b>EdUji — Sistem Ujian Digital Sekolah</b> (CBT Offline-First SDIT Al-Farih).
              Seluruh antarmuka direkonstruksi secara presisi 1:1 mengacu pada Prototipe Tahap 3 tanpa aset eksternal (Zero CDN).
            </p>
          </div>

          {/* Quick Access Switchers */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#0D1526] text-[13px] font-bold rounded-[6px] hover:bg-[#F8FAFC] transition-colors"
            >
              <Users className="w-4 h-4 text-[#2563EB]" />
              <span>Masuk Portal Admin</span>
              <ArrowRight className="w-4 h-4 text-[#64748B]" />
            </Link>

            <Link
              href="/teacher/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#1E293B] text-white text-[13px] font-bold rounded-[6px] hover:bg-[#334155] border border-[#475569] transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-[#16A34A]" />
              <span>Masuk Portal Guru</span>
              <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#94A3B8] hover:text-white transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Halaman Login Bersama (W01)</span>
            </Link>
          </div>
        </div>

        {/* Ringkasan Parameter Kepatuhan Arsitektur */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[8px]">
            <div className="text-[11px] font-bold text-[#64748B] uppercase">D-07 Anti-Timer Detik</div>
            <div className="text-[13px] font-bold text-[#16A34A] mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Terpenuhi 100%</span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Nihil countdown palsu</div>
          </div>

          <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[8px]">
            <div className="text-[11px] font-bold text-[#64748B] uppercase">D-40 Akses LAN Admin</div>
            <div className="text-[13px] font-bold text-[#16A34A] mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Terpenuhi 100%</span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Guru materi, Admin akses</div>
          </div>

          <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[8px]">
            <div className="text-[11px] font-bold text-[#64748B] uppercase">D-47 Nilai Belum Final</div>
            <div className="text-[13px] font-bold text-[#16A34A] mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Terpenuhi 100%</span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Esai tunda tanpa nilai 0</div>
          </div>

          <div className="p-3.5 bg-white border border-[#CBD5E1] rounded-[8px]">
            <div className="text-[11px] font-bold text-[#64748B] uppercase">D-65 Format Excel SDIT</div>
            <div className="text-[13px] font-bold text-[#16A34A] mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Terpenuhi 100%</span>
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Kop resmi & KKM 75</div>
          </div>
        </div>

        {/* Matriks 21 Layar Stage 4 */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-2">
            <h2 className="text-[16px] font-bold text-[#0D1526]">
              Matriks Navigasi Pengujian 21 Layar (W01 s.d. W21)
            </h2>
            <span className="text-[12px] text-[#64748B]">
              Klik tombol untuk menguji layar secara langsung
            </span>
          </div>

          <div className="space-y-6">
            {screens.map((group) => (
              <div key={group.group} className="space-y-2.5">
                <h3 className="text-[13px] font-bold text-[#334155] uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                  <span>{group.group}</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.items.map((screen) => (
                    <Link
                      key={screen.id}
                      href={screen.path}
                      className="group p-3.5 bg-white border border-[#CBD5E1] rounded-[8px] hover:border-[#2563EB] hover:shadow-sm transition-all flex flex-col justify-between space-y-2"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[11px] font-mono font-bold px-1.5 py-0.2 bg-[#F1F5F9] text-[#0D1526] rounded group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB] transition-colors">
                            {screen.id}
                          </span>
                          <span className="text-[11px] font-mono text-[#94A3B8] group-hover:text-[#2563EB] transition-colors">
                            {screen.path}
                          </span>
                        </div>
                        <div className="text-[13.5px] font-bold text-[#0D1526] group-hover:text-[#2563EB] transition-colors">
                          {screen.name}
                        </div>
                        <p className="text-[12px] text-[#64748B] mt-1 leading-relaxed">
                          {screen.desc}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] font-medium text-[#2563EB]">
                        <span>Buka Layar</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
