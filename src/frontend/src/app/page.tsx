'use client';

import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ShieldCheck, CheckCircle2, AlertTriangle, Info, XCircle, Layout, Sparkles } from 'lucide-react';

export default function HomePage() {
  return (
    <AppShell initialRole="admin" currentPath="/dashboard">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="border-b border-[#E3E8F0] pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <span>EdUji</span>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A]">Fondasi Proyek (ST4-00)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">
              Shell Layout & Verifikasi Token Visual
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Antarmuka terpadu Next.js 14 mereplikasi 100% token Slate/Zinc Stage 3 (Clean Slate & Calm Precision).
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12.5px] font-medium self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <span>Kepatuhan Baseline & Prototype Terpenuhi</span>
          </div>
        </div>

        {/* Status Evaluasi Fondasi */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center">
                <Layout className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[12px] font-medium text-[#64748B]">Header & Sidebar</div>
                <div className="text-[14px] font-semibold text-[#0F172A]">Header 52px + Collapsible Rail</div>
              </div>
            </div>
            <p className="text-[12.5px] text-[#475569] mt-3">
              Tinggi header 52px, logo brand EdUji #0D1526, dan sidebar 264px / 60px collapsed siap melayani Admin dan Guru.
            </p>
          </div>

          <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[12px] font-medium text-[#64748B]">Palet Slate / Zinc</div>
                <div className="text-[14px] font-semibold text-[#0F172A]">Zero Styling Drift</div>
              </div>
            </div>
            <p className="text-[12.5px] text-[#475569] mt-3">
              Canvas #F3F5F9, Surface #FFFFFF, Border #E3E8F0. Tanpa modifikasi styling di luar tokens.css Stage 3.
            </p>
          </div>

          <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[12px] font-medium text-[#64748B]">Offline Architecture</div>
                <div className="text-[14px] font-semibold text-[#0F172A]">Zero CDN Dependency</div>
              </div>
            </div>
            <p className="text-[12.5px] text-[#475569] mt-3">
              Ikon vector offline Lucide React, font sans-serif aman, siap untuk kompilasi statis di jaringan lokal sekolah.
            </p>
          </div>
        </div>

        {/* Palet 5 Sumbu Status (D-15, D-48) */}
        <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs">
          <h2 className="text-[14px] font-semibold text-[#0F172A] mb-1">
            Uji Verifikasi 5 Sumbu Status Semantik (D-15 & D-48)
          </h2>
          <p className="text-[12.5px] text-[#64748B] mb-4">
            Status semantik tenang dan terukur, tidak dicampur aduk antar domain:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="px-3 py-2.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] text-[12.5px] font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#334155]" />
              <span>Neutral (#334155)</span>
            </div>
            <div className="px-3 py-2.5 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12.5px] font-medium flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Positive (#15803D)</span>
            </div>
            <div className="px-3 py-2.5 rounded-[6px] bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-[12.5px] font-medium flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" />
              <span>Caution (#B45309)</span>
            </div>
            <div className="px-3 py-2.5 rounded-[6px] bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[12.5px] font-medium flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>Info (#1D4ED8)</span>
            </div>
            <div className="px-3 py-2.5 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12.5px] font-medium flex items-center gap-2">
              <XCircle className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span>Critical (#B91C1C)</span>
            </div>
          </div>
        </div>

        {/* Petunjuk Langkah Lanjutan */}
        <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#475569] flex items-start gap-3">
          <Info className="w-4 h-4 text-[#3B5BDB] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#0F172A]">Petunjuk Pengujian Interaktif:</span>
            <ul className="list-disc list-inside mt-1 space-y-0.5">
              <li>Klik ikon panel di pojok kiri atas header atau tombol di bawah sidebar untuk menguji mode collapsed 60px.</li>
              <li>Klik tombol profil akun di kanan atas untuk beralih antara menu peran <strong>ADMIN</strong> dan <strong>GURU</strong>.</li>
              <li>Selanjutnya sistem siap memasuki implementasi <strong>ST4-01 (Portal Autentikasi Bersama Layar W01)</strong>.</li>
            </ul>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
