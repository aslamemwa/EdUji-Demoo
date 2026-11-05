# AUDIT TEKNIS STAGE 3 DAN KONDISI AWAL
**Proyek: EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)**  
**Folder Dokumen: `Persiapan Pengulangan`**  
**Tanggal Audit: 5 November 2026**

---

## 1. STATUS INTEGRITAS PROTOTYPE ASLI

> [!IMPORTANT]
> **Prototype asli di direktori `prototype/` berstatus 100% AMAN, UTUH, dan TIDAK PERNAH TERSENTUH.**
> * Bukti Git: Terakhir kali berkas di `prototype/` disentuh adalah pada **Minggu, 1 November 2026 pukul 20:45 WITA** (Commit: `b7835d06ab8bdc497ed8edac65061241acb0cfd2`).
> * Verifikasi diff (`git diff b7835d06ab8bdc497ed8edac65061241acb0cfd2 -- prototype/`): **0 berkas berubah, 0 baris terhapus/tertimpa**.

---

## 2. AUDIT TEKNOLOGI PROTOTYPE STAGE 3

Berikut adalah rincian fakta teknis dari arsitektur yang digunakan di dalam `prototype/`:

| Parameter | Kondisi di Prototype Stage 3 | Fakta & Penjelasan Detail |
| :--- | :--- | :--- |
| **Framework** | **TIDAK ADA (Vanilla HTML5 Murni)** | Prototype tidak menggunakan framework apa pun (Bukan React, Bukan Next.js, Bukan Vue). Halaman web berjalan sebagai Single Page Application (SPA) sederhana dengan router hash buatan tangan (`web-core.js`). |
| **Bahasa Pemrograman** | **Vanilla JavaScript (ES5 / ES6 Polos)** | Tidak ada TypeScript. Manipulasi tampilan dilakukan murni menggunakan script JavaScript dasar yang menggabungkan string HTML (`"<div>" + content + "</div>"`). |
| **Styling / CSS** | **Custom CSS Murni (~70 KB)** | **TIDAK MEMAKAI Tailwind CSS**. Seluruh tampilan, warna, spasi, dan layout diatur oleh dua berkas CSS kustom buatan tangan:<br>1. `prototype/assets/tokens.css` (108 baris variabel CSS warna Slate/Zinc)<br>2. `prototype/assets/web.css` (**3.368 baris** CSS spesifik). |
| **shadcn/ui** | **TIDAK MEMAKAI Library shadcn/ui** | Di baris awal berkas `web.css` tertulis:<br>*"Referensi prinsip: Supabase Studio, Vercel, Linear, Plain, Cal.com, shadcn/ui, Lucide Icons. Arsitektur: HTML/CSS/JS statis murni tanpa framework eksternal."*<br>Artinya, prototype **hanya meniru gaya/estetika desainnya saja**, bukan memasang package/library komponen shadcn/ui. |
| **Library Eksternal** | **0 Dependency (Zero npm package)** | Tidak ada `package.json`, tidak ada `node_modules`, dan tidak ada bundler (Vite/Webpack) di dalam prototype. Berkas HTML langsung dibuka oleh peramban. |
| **Ikonografi** | **Inline SVG String** | Ikon tidak diimpor dari package icon, melainkan di-render dari fungsi JavaScript yang mengeluarkan kode SVG manual (berpedoman pada bentuk Lucide Icons). |
| **Database & Auth** | **Simulasi di Memori (`sim-store.js`)** | Tidak terhubung ke database dan tidak ada backend nyata. Semua data guru, siswa, soal, dan riwayat ujian hanyalah variabel memori peramban yang otomatis ter-reset saat halaman di-refresh. |

---

## 3. PERBANDINGAN: PROTOTYPE VS WEBSITE NYATA (`frontend/teacher`)

Tabel perbandingan ini menjelaskan mengapa hasil pengerjaan sebelumnya terasa "tidak sesuai / tidak klop":

| Aspek | Prototype Stage 3 (`prototype/web`) | Website Nyata (`frontend/teacher`) |
| :--- | :--- | :--- |
| **Kategori** | Prototipe Simulasi Visual Statis | Aplikasi Web Produksi Nyata |
| **Framework & Engine** | Vanilla HTML5 + JS DOM | **Next.js 14 (App Router) + React 18** |
| **Bahasa** | JavaScript Polos | **TypeScript 5.6** (Strict Type Safety) |
| **Mesin CSS** | **Custom CSS Murni (`web.css` 3.368 baris)** | **Tailwind CSS 3.4 (Utility-first classes)** |
| **Komponen UI** | String HTML gabungan | Komponen Modular JSX/TSX |
| **Aliran Data** | Mock lokal di memori browser | **NestJS REST API + PostgreSQL 16** via Axios |

### Mengapa Hasil Transplantasi Sebelumnya Meleset dari Rasa Aslinya?
1. **Perbedaan Mesin CSS (Custom CSS vs Tailwind Utility):**
   * Di dalam Prototype, setiap elemen (misalnya kartu ujian `.cls-card`, antrean `.todo`, tombol `.btn.primary`, dan tabel `.table-base`) memiliki **ukuran padding pixel-perfect, line-height, border khusus, dan transisi** yang ditulis spesifik di `web.css`.
   * Pada pengerjaan sebelumnya di `frontend/teacher`, pengembang mencoba meniru tampilan tersebut dengan menggabungkan class utilitas bawaan Tailwind (misal: `px-4 py-2 border rounded-lg`). Karena dirangkai dengan pendekatan perkiraan (*approximation*), **proporsi spasi, bayangan, kerapatan visual, dan rasa (feel) aslinya tidak sama persis dengan prototipe**.
2. **Sisa Template Lama ST4-12:**
   * Pondasi awal `frontend/teacher` dari ST4-12 menggunakan template yang memuat class-class generik asing, gradasi warna yang tidak pas, dan font yang belum terkalibrasi dengan baik.

---

## 4. APA YANG DIPERTAHANKAN DAN APA YANG PERLU DISIAPKAN?

### A. Komponen yang WAJIB DIPERTAHANKAN:
1. **Folder `prototype/` (Golden Reference):**
   * Merupakan acuan visual mutlak (1:1) yang tidak boleh diubah.
2. **Backend NestJS & Database PostgreSQL (`backend/`):**
   * Seluruh fungsionalitas server, tabel PostgreSQL 16, autentikasi sesi JWT/Cookie, sistem kalkulasi nilai, dan endpoint API di `backend/` **sudah bekerja 100% dan harus dipertahankan seutuhnya**. Tidak ada yang perlu dibongkar di backend.
3. **Kontrak Tipe Data TypeScript (`frontend/teacher/src/types/index.ts`):**
   * Antarmuka data DTO antara frontend dan backend sudah sinkron dan siap pakai.

### B. Komponen yang PERLU DISIAPKAN untuk Pengulangan:
1. **Keputusan Arsitektur CSS Frontend:**
   * **Pilihan 1 (Transplantasi CSS Murni Stage 3 — Paling Aman & 100% Identik):**
     Memasukkan langsung berkas `tokens.css` dan `web.css` ke dalam Next.js, sehingga komponen React tinggal merender class CSS yang sama persis (`.cls-card`, `.btn.primary`, `.table-base`) tanpa menebak-nebak utilitas Tailwind.
   * **Pilihan 2 (Pemasangan shadcn/ui Resmi):**
     Menginisialisasi framework komponen `shadcn/ui` asli pada Next.js (`npx shadcn@latest init`), lalu mengonfigurasi palet warna Slate/Zinc `#0D1526`.
2. **Lingkungan Pengujian Visual Berdampingan (Side-by-Side):**
   * Menyiapkan terminal yang menjalankan:
     * Port **8080**: Prototipe asli (untuk dilihat sebagai acuan).
     * Port **3002**: Website Next.js yang sedang dibangun.
3. **Metode Eksekusi Bertahap (Layar per Layar):**
   * Pengerjaan tidak boleh diborong sekaligus. Setiap menyelesaikan 1 layar (misal: W01 Login saja), hasilnya harus dicek dan disetujui visualnya oleh pengguna sebelum melangkah ke layar berikutnya.

---

## 5. BAGAIMANA CARA MELINDUNGI PROTOTYPE ASLI?

Agar berkas prototipe asli terlindungi secara mutlak selama proses pengulangan:

1. **Penguncian dengan Git Tag Permanen:**
   * Membuat tag permanen khusus: `git tag golden-prototype-stage3` yang mengunci kondisi commit `b7835d0`. Kapan pun dibutuhkan, versi asli ini dapat dipanggil ulang tanpa risiko kehilangan riwayat.
2. **Aturan Read-Only Absolut (Guardrail Strict):**
   * Direktori `prototype/` ditetapkan sebagai zona terlarang untuk penulisan (*read-only*).
   * Tidak boleh ada perintah build, script pembersih, atau agen coding yang memodifikasi isi berkas di dalam `prototype/`.
3. **Pemisahan Jalur Server:**
   * Server untuk prototipe dijalankan hanya membaca file statis secara pasif di port terpisah (port 8080), terisolasi dari proses build Next.js di port 3002.

---

*Dokumen ini dibuat sebagai dasar pijakan teknis yang objektif dan transparan sebelum memulai persiapan pengulangan.*
