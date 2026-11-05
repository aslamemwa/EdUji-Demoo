# PROTOKOL AUDIT PASCA-SUBSTAGE DAN SIGN-OFF PENGGUNA
**Standar Operasional Prosedur Pengujian Pasca-Koding, Verifikasi Visual Side-by-Side, dan Keputusan Kelulusan**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: STANDAR AUDIT MUTLAK (POST-IMPLEMENTATION GATE)**

---

## DAFTAR ISI
1. [Kedudukan & Tujuan Audit Pasca-Pengerjaan](#1-kedudukan--tujuan-audit-pasca-pengerjaan)
2. [Alur 4 Langkah Prosedur Audit Pasca-Koding](#2-alur-4-langkah-prosedur-audit-pasca-koding)
3. [Prosedur Audit Pasca-Koding Spesifik Tiap Stage (Stage 4 s/d 7)](#3-prosedur-audit-pasca-koding-spesifik-tiap-stage-stage-4-sd-7)
4. [Tabel Pemetaan URL Verifikasi Visual Side-by-Side (Stage 4: W01 s/d W21)](#4-tabel-pemetaan-url-verifikasi-visual-side-by-side-stage-4-w01-sd-w21)
5. [Katalog Kata Perintah Pengguna untuk Audit & Keputusan Sign-Off](#5-katalog-kata-perintah-pengguna-untuk-audit--keputusan-sign-off)
6. [Format Baku Lembar Bukti Audit Pasca-Substage](#6-format-baku-lembar-bukti-audit-pasca-substage)

---

## 1. KEDUDUKAN & TUJUAN AUDIT PASCA-PENGERJAAN

Audit Pasca-Pengerjaan (*Post-Implementation Audit*) adalah **gerbang pengaman terakhir** sebelum kode dinyatakan selesai dan di-commit ke Git.

### Prinsip Dasar:
> **"Kodingan selesai BUKAN berarti pekerjaan selesai."**  
> Setelah AI selesai mengetik kode di Fase C, AI **dilarang keras** langsung melakukan Git Commit atau mengklaim status selesai. Kode wajib diuji secara fisik, diverifikasi berdampingan dengan prototype/dokumen master, dan memperoleh **Persetujuan Resmi (Sign-Off)** dari pengguna.

---

## 2. ALUR 4 LANGKAH PROSEDUR AUDIT PASCA-KODING

Setiap kali Fase C (Implementasi Koding) selesai, alur kerja otomatis beralih ke 4 langkah audit berikut:

```
┌─────────────────────────────────┐
│ LANGKAH 1: UJI MANDIRI OLEH AI  │ ──> Jalankan build terminal, cek linter, periksa git status/diff.
└────────────────┬────────────────┘
                 ▼
┌─────────────────────────────────┐
│ LANGKAH 2: PENERBITAN LEMBAR    │ ──> AI menyusun laporan audit lengkap memuat bukti empiris & diff.
│            BUKTI AUDIT LENGKAP  │
└────────────────┬────────────────┘
                 ▼
┌─────────────────────────────────┐
│ LANGKAH 3: VERIFIKASI FISIK     │ ──> Pengguna & Konsultan membuka browser / terminal / HP nyata.
│            PENGGUNA & KONSULTAN │
└────────────────┬────────────────┘
                 ▼
┌─────────────────────────────────┐
│ LANGKAH 4: KEPUTUSAN FINAL      │ ──> [ PASS / SIGN-OFF ] ➔ Commit Git & Lanjut ke Substage Berikutnya.
│            SIGN-OFF PENGGUNA    │ ──> [ REWORK / GAGAL ]  ➔ Perbaiki bagian yang cacat sebelum diaudit ulang.
└─────────────────────────────────┘
```

---

## 3. PROSEDUR AUDIT PASCA-KODING SPESIFIK TIAP STAGE (STAGE 4 S/D 7)

---

### A. STAGE 4: FRONTEND WEBSITE ADMIN & GURU (NEXT.JS 14 + TAILWIND)
Setiap substage di Stage 4 (ST4-00 s/d ST4-06) wajib melewati 5 lapis audit:

1. **Audit Kompilasi & Tipe Data:**
   * Eksekusi perintah: `npm run build` di dalam `src/frontend/`.
   * *Syarat Mutlak:* Wajib menghasilkan exit code 0, 0 TypeScript error, dan 0 peringatan tipe data implisit `any`.
2. **Audit Pembatasan Ruang Lingkup File (Git Scope Check):**
   * Eksekusi perintah: `git status --short`.
   * *Syarat Mutlak:* HANYA berkas yang tercantum pada proposal Fase B yang berstatus modified (`M`) atau untracked (`??`). Dilarang ada file lain yang tersentuh.
3. **Audit Verifikasi Visual Berdampingan (Side-by-Side Check):**
   * Pengguna membuka dua tab berdampingan di browser:
     * Tab Kiri: Halaman Next.js `http://localhost:3000/[rute_substage]`.
     * Tab Kanan: File prototype [prototype/web/index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html) pada layar yang bersangkutan.
   * *Poin yang Diperiksa Secara Fisik:*
     * **Warna Token:** Background canvas wajib `#F3F5F9`, card surface `#FFFFFF`, tombol utama Dark Slate `#0D1526`, border `#E3E8F0`.
     * **Jarak & Tipografi:** Padding tombol, ukuran font judul/teks, dan jarak antar elemen tidak boleh bergeser lebih dari 2px.
     * **Ikon:** Menggunakan `lucide-react` dengan ukuran dan proporsi yang identik dengan prototype Stage 3.
4. **Audit Responsivitas Layar Laptop Sekolah:**
   * Tekan tombol F12 (DevTools) ➔ Atur viewport ke resolusi **1366×768** (resolusi standar laptop guru sekolah).
   * *Syarat Mutlak:* Tidak boleh ada elemen yang terpotong, teks yang bertumpuk, atau scroll horizontal yang tidak semestinya.
5. **Audit Interaktivitas & Validasi Form:**
   * Coba klik tombol submit saat form kosong ➔ Pesan validasi teks merah wajib muncul.
   * Coba input teks dan toggle intip password ➔ Respon UI wajib instan dan reaktif.

---

### B. STAGE 5: BACKEND & DATABASE MANAGEMENT (NESTJS 11 + POSTGRESQL 16)
Setiap substage di Stage 5 (ST5-00 s/d ST5-05) wajib melewati 5 lapis audit:

1. **Audit Skema Database (DDL & Integritas Relasional):**
   * Buka database via DBeaver / psql.
   * *Syarat Mutlak:* Tabel terbuat dengan Primary Key UUID, Foreign Key relasional, dan constraint `ON DELETE RESTRICT` untuk entitas bersangkutan.
2. **Audit Kepatuhan Kamus Istilah (Canonical Glossary):**
   * Periksa nama atribut pada skema dan DTO.
   * *Syarat Mutlak:* Wajib memakai `exam_id`, `question_id`, `student_id VARCHAR(50)`, `class_group_id`, `answer_value TEXT`. Pelanggaran nama = REWORK mutlak.
3. **Audit Otomasi Pengujian (Automated Jest Tests):**
   * Eksekusi perintah: `npm test` di `src/backend/`.
   * *Syarat Mutlak:* 100% test cases berstatus *Passed* (warna hijau), 0 failed, 0 skipped tanpa alasan sah.
4. **Audit Keamanan & RBAC Guard:**
   * Panggil endpoint rute terlindungi tanpa token ➔ Server wajib membalas `401 Unauthorized`.
   * Panggil endpoint Admin menggunakan token Guru ➔ Server wajib membalas `403 Forbidden`.
   * Periksa tabel `audit_logs` ➔ Setiap kali ada aksi modifikasi data, wajib tercatat aktor, timestamp, dan IP address.
5. **Audit Kepatuhan Spesifik Baseline:**
   * *Pada ST5-00:* Cek inisialisasi admin `npm run init-admin` (D-57: interaktif tanpa password default).
   * *Pada ST5-02:* Cek input siswa `(class_group_id, student_id, full_name)` tanpa password (D-58), soft delete siswa (D-62).
   * *Pada ST5-05:* Cek generator Excel (D-65) dan uji konkurensi k6 (300 virtual users error rate 0%).

---

### C. STAGE 6: INTEGRASI PENUH WEB + BACKEND (END-TO-END)
Setiap substage di Stage 6 (ST6-01 s/d ST6-04) wajib melewati 4 lapis audit:

1. **Audit Pembersihan Total Data Mock (Zero Mock Assertion):**
   * Buka DevTools Network Tab di browser saat menggunakan web.
   * *Syarat Mutlak:* Seluruh data guru, kelas, siswa, bank soal, dan jadwal ujian terbukti berasal dari panggilan HTTP ke `http://localhost:4000/api/...`. Tidak ada sisa dummy/mock array di frontend.
2. **Audit Alur Bisnis Nyata (Real Database Round-Trip):**
   * Admin membuat guru dan rombel baru di browser ➔ Guru login di browser ➔ Guru membuat bank soal dan butir soal ➔ Jadwalkan ujian.
   * *Syarat Mutlak:* Cek PostgreSQL; seluruh data tersimpan utuh dan relasinya terkunci sempurna.
3. **Audit Ketahanan Jaringan & Pemulihan Sesi:**
   * Matikan service NestJS backend secara tiba-tiba saat form sedang diedit ➔ Form input tidak boleh hilang, muncul toast error yang ramah.
   * Biarkan access token kadaluarsa ➔ Klik aksi di browser ➔ Token refresh otomatis berjalan di background tanpa me-logout pengguna.
4. **Audit Integritas Nilai & Laporan Excel:**
   * Guru menginput nilai esai di browser ➔ Nilai total terhitung akurat ➔ Klik ekspor Excel ➔ File `.xlsx` terunduh dengan angka yang 100% cocok dengan data di database.

---

### D. STAGE 7: APLIKASI ANDROID SISWA (NATIVE KOTLIN CBT CLIENT)
Setiap substage di Stage 7 (ST7-00 s/d ST7-05) wajib melewati 5 lapis audit:

1. **Audit Penyimpanan Offline Detik demi Detik (Room DB Crash Test):**
   * Siswa memilih jawaban di HP ➔ Aktifkan *Airplane Mode* ➔ Matikan paksa aplikasi (*Force Stop*) atau restart HP ➔ Buka kembali aplikasi.
   * *Syarat Mutlak:* Jawaban detik terakhir yang dipilih siswa WAJIB tetap ada dan tersimpan utuh di Room SQLite fisik HP.
2. **Audit Keamanan Kiosk Lock-Task:**
   * Saat ujian berjalan, coba tekan tombol Home, Recent Apps, dan sapukan layar dari atas untuk membuka notifikasi.
   * *Syarat Mutlak:* Seluruh tombol navigasi sistem diblokir total oleh Android OS; siswa tidak bisa membuka aplikasi lain atau browsing.
3. **Audit Anti-Tangkapan Layar (FLAG_SECURE):**
   * Coba lakukan screenshot dengan menekan tombol Power + Volume Down.
   * *Syarat Mutlak:* Tangkapan layar ditolak dengan peringatan keamanan sistem Android.
4. **Audit Idempotent Batch Sync:**
   * Kerjakan 10 soal secara offline ➔ Sambungkan kembali koneksi Wi-Fi/data.
   * *Syarat Mutlak:* Seluruh 10 jawaban tersinkronisasi ke server secara batch (< 5 KB); server tidak membuat duplikasi jawaban; status di Room DB berubah menjadi `SYNCED`.
5. **Audit Grand Solo Pilot (Pengujian Mandiri di Rumah):**
   * File APK rilis terpasang di HP fisik pribadi, lulus simulasi pengerjaan ujian dari awal hingga submit nilai tanpa komputer sekolah.

---

## 4. TABEL PEMETAAN URL VERIFIKASI VISUAL SIDE-BY-SIDE (STAGE 4: W01 S/D W21)

Untuk mempermudah verifikasi Side-by-Side di Stage 4, gunakan tabel rujukan URL resmi berikut:

| ID Layar | Nama Layar & Komponen | URL Next.js (Localhost:3000) | Rujukan Prototype Stage 3 | Target Elemen Utama |
| :---: | :--- | :--- | :--- | :--- |
| **W01** | Login Bersama (Unified Portal) | `/login` | [prototype/web/pages-1.js](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-1.js) (`renderW01`) | `.auth-card`, `#em`, `#pw`, tombol masuk |
| **W02** | Dashboard Admin | `/admin/dashboard` | `pages-1.js` (`renderW02`) | Kartu statistik metrik, header ringkasan |
| **W03** | Manajemen Staf Guru | `/admin/teachers` | `pages-1.js` (`renderW03`) | Tabel guru `.tbl`, modal tambah guru |
| **W04** | Manajemen Kelas & Rombel | `/admin/classes` | `pages-1.js` (`renderW04`) | Tabel rombel, modal tambah kelas |
| **W05** | Manajemen Siswa | `/admin/students` | `pages-1.js` (`renderW05`) | Tabel siswa, filter kelas, modal tuple D-58 |
| **W06** | Pengaturan Kuota & Sistem | `/admin/settings` | `pages-1.js` (`renderW06`) | Form kuota 300 siswa, toggle keamanan |
| **W07** | Log Audit & Keamanan | `/admin/audit` | `pages-1.js` (`renderW07`) | Tabel log audit trail, filter tanggal |
| **W08** | Dashboard Guru | `/teacher/dashboard` | [prototype/web/pages-2.js](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js) (`renderW08`) | Kartu rombel ajar, antrean koreksi |
| **W09** | Daftar Bank Soal Guru | `/teacher/question-banks` | `pages-2.js` (`renderW09`) | Kartu/tabel bank soal, filter mapel |
| **W10** | Editor Soal Multi-Tipe | `/teacher/question-banks/[id]/edit` | `pages-2.js` (`renderW10`) | Panel two-pane, form 4 tipe, preview |
| **W11** | Manajemen Jadwal Ujian | `/teacher/exams` | [prototype/web/pages-3.js](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) (`renderW11`) | Tabel jadwal ujian (draft/aktif/selesai) |
| **W12** | Form Buat Jadwal Ujian | `/teacher/exams/create` | `pages-3.js` (`renderW12`) | Form durasi, opsi acak, rilis token |
| **W13** | Live Monitor Ujian Berjalan | `/teacher/exams/[id]/monitor` | `pages-3.js` (`renderW13`) | Grid status siswa (kepatuhan D-07) |
| **W14** | Panel Penilaian Esai Manual | `/teacher/exams/[id]/grading` | `pages-3.js` (`renderW14`) | Two-pane grading, input skor per butir |
| **W15** | Rekap Nilai & Ekspor Excel | `/teacher/exams/[id]/results` | `pages-3.js` (`renderW15`) | Tabel rekap nilai resmi, dialog Excel D-65 |
| **W16–W21** | Dialog Konfirmasi & Bantuan | Terpasang di modal terkait | `pages-1.js` s/d `pages-3.js` | Modal hapus siswa D-62, dialog error |

---

## 5. KATALOG KATA PERINTAH PENGGUNA UNTUK AUDIT & KEPUTUSAN SIGN-OFF

Pengguna dapat menyalin kata perintah baku di bawah ini untuk mengendalikan proses audit pasca-pengerjaan:

### Perintah A: Meminta Penerbitan Lembar Audit Pasca-Pengerjaan
> *"Fase C selesai. Terbitkan Lembar Bukti Audit Pasca-Pengerjaan untuk <ID_SUBSTAGE>. Tampilkan bukti kompilasi build, status git diff, dan checklist verifikasi sesuai protokol audit."*

### Perintah B: Memberikan Persetujuan Kelulusan (SIGN-OFF PASS)
> *"Audit pasca-pengerjaan untuk <ID_SUBSTAGE> telah diverifikasi dan DINYATAKAN PASS. Lakukan Git Commit resmi dengan pesan terstandar dan persiapkan perencanaan untuk substage berikutnya."*

### Perintah C: Menolak dan Meminta Perbaikan (REWORK / GAGAL)
> *"Audit pasca-pengerjaan untuk <ID_SUBSTAGE> DITOLAK (REWORK). Ditemukan ketidakcocokan pada bagian berikut: [sebutkan cacat visual/error/inkonsistensi]. Perbaiki bagian tersebut sekarang dan terbitkan ulang lembar audit."*

---

## 6. FORMAT BAKU LEMBAR BUKTI AUDIT PASCA-SUBSTAGE

AI **wajib** menggunakan format laporan resmi di bawah ini setiap kali menerbitkan hasil audit pasca-pengerjaan:

```markdown
# LEMBAR BUKTI AUDIT PASCA-SUBSTAGE: <ID_SUBSTAGE>
- **Nama Substage:** <Nama Substage>
- **Stage Induk:** <Stage 4 / 5 / 6 / 7>
- **Tanggal & Waktu Uji:** <Contoh: 5 November 2026, 19:30 WITA>
- **Status Audit Saat Ini:** MENUNGGU SIGN-OFF PENGGUNA

---

### 1. BUKTI TEKNIS KOMPILASI & BUILD
- Perintah Dijalankan: `npm run build` / `./gradlew assembleRelease`
- Exit Code: `0 (Success)`
- Jumlah Error: `0`
- Jumlah Warning Tipe Data: `0`
- Cuplikan Log Terminal:
  ```
  <Tempelkan potongan log output build bersih di sini>
  ```

---

### 2. BUKTI INTEGRITAS FILE (GIT DIFF SCOPE CHECK)
- Perintah Dijalankan: `git status --short`
- Berkas yang Dimodifikasi/Dibuat:
  * `[M/A] <path_file_1>`
  * `[M/A] <path_file_2>`
- Konfirmasi Scope: "100% file yang disentuh berada di dalam ruang lingkup yang telah disetujui pada proposal Fase B."

---

### 3. BUKTI VERIFIKASI KHUSUS STAGE
- **Untuk Stage 4 (Visual Side-by-Side):**
  * Halaman Uji: `http://localhost:3000/...` vs `prototype/web/index.html#...`
  * Warna Card & Canvas: [ Cocok Slate Canvas #F3F5F9 ]
  * Warna Tombol Utama: [ Cocok Dark Slate #0D1526 ]
  * Border & Margin: [ Cocok #E3E8F0, tidak bergeser ]
  * Tampilan Layar 1366×768: [ Responsif, tidak ada overflow ]
- **Untuk Stage 5/6/7 (Sesuai Prosedur Substage):**
  * Uji Endpoint / Database / Android: [ Teruji Lolos ]

---

### 4. KEPATUHAN DOKUMEN MASTER
- Baseline Compliance: [ Memenuhi D-xx ]
- MTADP & Canonical Glossary: [ exam_id, question_id, student_id valid ]

---

### 5. REKOMENDASI AI & MENUNGGU KEPUTUSAN PENGGUNA
AI merekomendasikan status **PASS**.  
Silakan Pengguna membalas dengan **Perintah B (SIGN-OFF PASS)** atau **Perintah C (REWORK)**.
```

---

*Protokol Audit Pasca-Substage dan Sign-Off ini resmi mengikat dan menjadi hukum kualitas mutlak bagi seluruh pengerjaan sistem EdUji.*