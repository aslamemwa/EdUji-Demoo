# 02 · FONDASI: BAHASA PEMROGRAMAN & TECHNOLOGY STACK
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/02_FONDASI_TECH_STACK_DAN_VERSI_TERKUNCI.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Resmi Terbaik & Terkunci (Gold Standard Matrix)**

---

## 1. BAHASA PEMROGRAMAN & TECHNOLOGY STACK TERBAIK

### A. Bahasa Frontend
* **Teknologi:** **TypeScript (Strict Mode)**
* **Spesifikasi & Versi:** `v5.6.3`
* **Alasan Pemilihan Terbaik:**
  * Standar industri modern untuk aplikasi web mission-critical.
  * Mencegah potensi error *runtime* (misal: `undefined is not a function`).
  * Integrasi *type safety* 100% dua arah: tipe data butir soal, skema formulir, status pengerjaan, dan respons backend NestJS sinkron tanpa tebak-tebakan.

### B. Framework Website
* **Teknologi:** **Next.js (App Router) + React + shadcn/ui (Tailwind CSS)**
* **Spesifikasi & Versi:**
  * Framework: `Next.js v14.2.15`
  * UI Engine: `React v18.3.1`
  * Component System: `shadcn/ui` (berbasis Radix UI Primitives)
  * CSS Engine: `Tailwind CSS v3.4.14`
  * Tema Visual: **Slate / Zinc** dengan aksen utama Dark Slate `#0D1526` (*Clean Slate & Calm Precision*)
* **Alasan Pemilihan Terbaik:**
  * Dipakai oleh platform SaaS terkemuka dunia (Vercel, Supabase, Linear, Raycast).
  * Menghadirkan antarmuka pengguna yang sangat mewah, presisi, dan responsif untuk berbagai resolusi laptop/PC guru (1366×768 hingga Full HD).
  * Kepatuhan penuh **CBT Offline-First (Zero CDN)**: Font `Inter` dan `Geist` di-bundle lokal via `next/font`, ikon di-bundle lokal via `lucide-react`, tanpa memerlukan akses internet saat hari ujian.

### C. Bahasa dan Framework Backend
* **Teknologi:** **TypeScript + NestJS (Express Engine) + PostgreSQL**
* **Spesifikasi & Versi:**
  * Framework: `NestJS v11.0.0`
  * Runtime: `Node.js v20.18.0 LTS` (atau `v22.x LTS`)
  * Database: `PostgreSQL v16.4` (Driver native `pg` Pool max 20 koneksi)
  * Autentikasi: JWT Dual-Token (Access Token in-memory + Refresh Token HttpOnly Cookie)
  * Utilitas: `bcryptjs` (12 salt rounds), `exceljs` (generator rekapitulasi nilai D-65), `class-validator`, `@nestjs/schedule`
* **Alasan Pemilihan Terbaik:**
  * Arsitektur modular enterprise (*Clean Architecture*) yang teruji andal.
  * Ringan dan tangguh menahan konkurensi ratusan pengiriman lembar jawaban siswa secara serentak di server lokal sekolah (Mini PC / laptop LAN).
  * Integritas data transaksional ACID pada PostgreSQL menjamin tidak ada lembar jawaban yang korup atau hilang.

### D. Bahasa dan Framework Android
* **Teknologi:** **Kotlin + Jetpack Compose + Room SQLite (Native Android)**
* **Spesifikasi & Versi:**
  * Bahasa: `Kotlin v1.9.24` (atau `v2.0.x`)
  * UI Framework: `Jetpack Compose (BOM 2024.09.00)`
  * Database Lokal: `Room SQLite v2.6.1`
  * Jaringan: `Retrofit 2 / OkHttp 4`
* **Alasan Pemilihan Terbaik:**
  * Bahasa resmi mutlak yang direkomendasikan Google untuk performa maksimal pada tablet/HP siswa.
  * Stabilitas penuh untuk mengaktifkan **Kiosk / Lock-Task Mode**: mengunci perangkat secara native agar siswa tidak bisa split-screen, membuka browser, atau berpindah aplikasi saat ujian.
  * Arsitektur *Offline-First*: seluruh jawaban siswa tersimpan detik per detik ke penyimpanan fisik lokal perangkat melalui Room Database, aman dari kendala putus sinyal Wi-Fi.

---

## 2. MATRIKS VERSI TEKNOLOGI YANG DIKUNCI (LOCKED VERSION MATRIX)

Seluruh versi dependensi utama di bawah ini berstatus **LOCKED (DIKUNCI)** untuk mencegah konflik dependensi dan menjamin stabilitas jangka panjang:

| No | Layer Aplikasi | Teknologi Terpilih | Versi Terkunci | Status | Peran di Sistem |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | **Frontend Language** | TypeScript | `v5.6.3` | **LOCKED** | Type safety, interface DTO & schema |
| 2 | **Frontend Framework** | Next.js (App Router) | `v14.2.15` | **LOCKED** | Portal Guru & Portal Admin |
| 3 | **Frontend Library** | React | `v18.3.1` | **LOCKED** | Komponen UI reaktif |
| 4 | **UI Components** | shadcn/ui (Radix UI) | `Latest Stable` | **LOCKED** | Modal, Button, Table, Form Input |
| 5 | **Styling Engine** | Tailwind CSS | `v3.4.14` | **LOCKED** | Utility classes & token Stage 3 |
| 6 | **Iconography** | Lucide React | `v0.453.0` | **LOCKED** | Ikon antarmuka offline |
| 7 | **Backend Language** | TypeScript | `v5.6.3` | **LOCKED** | Logika bisnis & controller server |
| 8 | **Backend Framework** | NestJS | `v11.0.0` | **LOCKED** | REST API, RBAC, Scheduler |
| 9 | **Backend Runtime** | Node.js | `v20.18.0 LTS` | **LOCKED** | Server runtime LAN |
| 10 | **Database Engine** | PostgreSQL | `v16.4` | **LOCKED** | Penyimpanan data relasional |
| 11 | **Android Language** | Kotlin | `v1.9.24` | **LOCKED** | Aplikasi siswa native |
| 12 | **Android UI** | Jetpack Compose | `BOM 2024.09` | **LOCKED** | Antarmuka ujian tablet/HP |
| 13 | **Android Storage** | Room SQLite | `v2.6.1` | **LOCKED** | Penyimpanan offline lembar jawaban |

---

*Dokumen ini menjadi acuan mutlak spesifikasi fondasi teknologi dalam fase pengulangan dan rekonstruksi frontend EdUji.*
