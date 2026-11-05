# 03 · FONDASI: TOOLS PENGEMBANGAN RESMI (OFFICIAL TOOLING SPEC)
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/03_FONDASI_TOOLS_PENGEMBANGAN.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Resmi Terbaik & Terkunci (S-Tier Best-in-Class Matrix)**

---

## 1. DAFTAR TOOLS PENGEMBANGAN TERBAIK (100% GRATIS & OPEN SOURCE)

Dokumen ini menetapkan seluruh perangkat lunak bantu pengembangan (*tooling ecosystem*) resmi yang digunakan dalam rekonstruksi dan pengulangan proyek EdUji. Seluruh tool diprioritaskan gratis, open-source, dan berkinerja tinggi sesuai arsitektur **CBT Offline LAN**.

### A. Code Editor & AI Environment
* **Tool Utama:** **Visual Studio Code (VS Code)** + **Google Antigravity IDE / Extension**
* **Lisensi:** Gratis (Free / MIT Core)
* **Peran Kritis:**
  * Pusat pengembangan kode sumber terpadu (Full-stack TypeScript & Kotlin).
  * Pair-programming bersama Antigravity untuk otomatisasi penulisan kode, eksekusi pipeline pengujian di latar belakang, dan verifikasi visual berdampingan.
* **Ekstensi VS Code Wajib:**
  1. *Tailwind CSS IntelliSense* (Autocomplete class Tailwind & token Stage 3).
  2. *ESLint* & *Prettier* (Penjaga konsistensi gaya kode TypeScript).
  3. *DotENV* (Pengelolaan variabel lingkungan `.env` lokal).
  4. *Git Graph* (Visualisasi percabangan dan snapshot Git).

### B. Version Control & Kolaborasi
* **Tool Utama:** **Git CLI** + **GitHub Free Repository**
* **GUI Tambahan:** **GitHub Desktop** (Opsional, mempermudah inspeksi commit visual)
* **Lisensi:** Open-Source / Gratis
* **Peran Kritis:**
  * Perlindungan mutlak *Golden Reference* melalui Git Tag tak-terubah (`golden-prototype-stage3`).
  * Manajemen percabangan (*branching model*) berbasis layar terisolasi: setiap layar baru dikerjakan di cabang khusus dan baru digabung (*merge*) setelah lolos pengujian visual 1:1.
  * Pencatatan riwayat perubahan terperinci (*Change Register*) untuk audit jangka panjang.

### C. Database Management System (DBMS Client)
* **Tool Utama:** **DBeaver Community Edition**
* **Lisensi:** Open-Source (GPLv2, 100% Gratis)
* **Koneksi:** PostgreSQL 16 Lokal (`127.0.0.1:5432`, Database: `eduji_db`)
* **Keunggulan Dibanding pgAdmin:**
  * Jauh lebih ringan, cepat dibuka (*native desktop application*), dan hemat memori RAM.
  * Fitur **Visual Entity Relationship Diagram (ERD)** otomatis untuk memetakan relasi 11 tabel PostgreSQL EdUji (users, exams, questions, attempts, answers, class_groups, dll.).
  * Kemampuan manipulasi dan inspeksi data tabular seperti spreadsheet Excel saat sesi debugging offline.

### D. API Testing & Automation
* **Tool Utama:** **Bruno API Client**
* **Lisensi:** Open-Source (MIT, 100% Gratis)
* **Keunggulan Dibanding Postman / Insomnia:**
  * **100% Offline-First Murni:** Tidak mewajibkan login akun cloud atau koneksi internet publik.
  * Koleksi request disimpan langsung di dalam folder proyek dalam format teks biasa (`.bru`), sehingga koleksi API test otomatis tersimpan dan ter-versioning di Git repository.
  * Otomatisasi script pengujian untuk login akun `guru` dan `admin`, penangkapan token akses instan, dan penembakan 55+ endpoint backend NestJS.

### E. Android Development Environment
* **Tool Utama:** **Android Studio (Official Google Release - Ladybug / Koala)**
* **Lisensi:** Gratis (Official Google Developer Tools)
* **Komponen Wajib Diinstal:**
  * *Android SDK Platform 34 (Android 14)* & *Platform 33 (Android 13)*.
  * *Android Emulator* dengan Skin Tablet 10 Inci (simulasi perangkat siswa SDIT Al-Farih).
  * *Android Build-Tools* & *Platform-Tools (ADB)*.
* **Peran Kritis:**
  * Kompilasi aplikasi native Kotlin & Jetpack Compose.
  * Pengujian ketat **Kiosk / Lock-Task Mode** (penguncian hardware agar siswa tidak bisa membuka browser atau aplikasi lain saat ujian).
  * **Database Inspector**: Memantau isi basis data lokal Room SQLite secara langsung dari memori tablet saat simulasi pengisian soal tanpa internet.

### F. Testing & Dokumentasi Teknis
* **1. End-to-End (E2E) & Visual Regression Testing:**
  * **Tool:** **Playwright (Microsoft)**
  * **Lisensi:** Open-Source (Apache 2.0, 100% Gratis)
  * **Peran:** Mengotomatiskan simulasi pengerjaan ujian dari sisi peramban, perekaman video uji, dan *Pixel-by-Pixel Visual Comparison* antara hasil website Next.js dengan prototipe asli.
* **2. Unit & Integration Testing:**
  * **Tool:** **Jest** + **React Testing Library** (Frontend) & **@nestjs/testing** (Backend)
  * **Lisensi:** Open-Source (MIT)
  * **Peran:** Menjamin 29+ pengujian logika unit selalu lulus 100% sebelum kode di-commit.
* **3. Dokumentasi REST API Otomatis:**
  * **Tool:** **Swagger / OpenAPI 3.0 (Bawaan `@nestjs/swagger`)**
  * **Peran:** Menyediakan portal dokumentasi API interaktif offline yang dapat diakses langsung di jaringan lokal (`http://localhost:3000/api/docs`).
* **4. Dokumentasi Arsitektur Proyek:**
  * **Format:** **Markdown (GFM)** di folder `Persiapan Pengulangan/` dan `docs/`.

---

## 2. MATRIKS TOOLS RESMI TERKUNCI (LOCKED TOOLING MATRIX)

| No | Kategori | Tool Terpilih | Lisensi / Biaya | Platform | Status |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 1 | **Code Editor** | VS Code + Antigravity | Free / Official | Windows x64 | **LOCKED** |
| 2 | **Version Control** | Git + GitHub Free | Open-Source / Free | Windows / Web | **LOCKED** |
| 3 | **Database Client** | DBeaver Community | Open-Source (GPL) | Desktop Windows | **LOCKED** |
| 4 | **API Client** | Bruno | Open-Source (MIT) | Desktop Windows | **LOCKED** |
| 5 | **Android IDE** | Android Studio Official | Free (Google) | Desktop Windows | **LOCKED** |
| 6 | **E2E Visual Test**| Playwright | Open-Source (Apache) | Node.js Engine | **LOCKED** |
| 7 | **Unit Testing** | Jest + React Testing Lib | Open-Source (MIT) | Node.js Engine | **LOCKED** |
| 8 | **API Documentation**| Swagger (OpenAPI 3.0) | Open-Source (Apache) | NestJS Module | **LOCKED** |

---

*Dokumen ini menjadi standar baku lingkungan kerja pengembangan pada tahap rekonstruksi dan pengulangan proyek EdUji.*
