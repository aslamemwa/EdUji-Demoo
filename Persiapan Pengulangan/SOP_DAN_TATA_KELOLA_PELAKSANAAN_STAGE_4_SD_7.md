# SOP DAN TATA KELOLA PELAKSANAAN STAGE 4 S/D 7
**Pedoman Disiplin AI, Prosedur 7 Langkah Substage, Pembagian Tahapan, Uji Mandiri, dan Manajemen Git**  
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Tanggal Pengesahan: 5 November 2026**  
**Status: STANDAR OPERASIONAL RESMI (MANDATORY & BINDING)**

---

## DAFTAR ISI
1. [Poin 1: Prosedur Pencegahan Penyimpangan (Disiplin & Kontrol AI)](#poin-1-prosedur-pencegahan-penyimpangan-disiplin--kontrol-ai)
2. [Poin 2: Prosedur Baku 7 Langkah Pelaksanaan Substage](#poin-2-prosedur-baku-7-langkah-pelaksanaan-substage)
3. [Poin 3: Pembagian Stage 4 s/d 7 & Alokasi Uji Coba Mandiri](#poin-3-pembagian-stage-4-sd-7--alokasi-uji-coba-mandiri)
4. [Poin 4: Rincian Rencana Substage per Tiap Stage](#poin-4-rincian-rencana-substage-per-tiap-stage)
5. [Poin 5: Strategi dan Penetapan Branch Git](#poin-5-strategi-dan-penetapan-branch-git)

---

## POIN 1: PROSEDUR PENCEGAHAN PENYIMPANGAN (DISIPLIN & KONTROL AI)

Penyebab kegagalan pada implementasi terdahulu adalah ketiadaan pagar pembatas bagi asisten AI: melompat koding tanpa konfirmasi, merombak styling sesuka hati, dan membuat asumsi sepihak.

Mulai detik ini, **seluruh interaksi koding dengan AI wajib tunduk pada 5 Aturan Pengendalian Mutlak**:

### 1. Rule of "One Substage, One Scope"
AI hanya memiliki izin untuk membaca dan memodifikasi file yang secara eksplisit masuk dalam ruang lingkup substage aktif. AI dilarang keras melakukan *refactoring*, merapikan file lain, atau membuat file baru di luar izin pengguna.

### 2. Kepatuhan 4 Pilar Kebenaran
Setiap usulan logika, formulir, atau struktur data wajib memiliki dasar rujukan tertulis dari 4 dokumen utama:
* [PROJECT_BASELINE.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/PROJECT_BASELINE.md) (khususnya batasan `D-01` s.d. `D-75`).
* [docs/PRD.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/PRD.md).
* [docs/APP_FLOW.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/APP_FLOW.md).
* [Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/Persiapan%20Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md) (MTADP).

### 3. Prototype Stage 3 Adalah "Golden Source" Visual Mutlak
Visual antarmuka (warna Slate/Zinc `#0D1526`, background canvas `#F3F5F9`, border `#E3E8F0`, padding, bentuk tombol, dan ikon) **tidak boleh diimprovisasi**. Semuanya wajib mereplikasi [index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html), [tokens.css](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/tokens.css), dan [web.css](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css) Stage 3 menggunakan Tailwind CSS v3.4.14.

### 4. Zero Unsolicited Code Changes
AI dilarang mengubah dependensi package, mengganti konfigurasi build, atau mengubah skema arsitektur tanpa mengajukan rencana dan meminta izin pengguna terlebih dahulu.

### 5. Strict Canonical Glossary (Anti-Inkonsistensi Istilah)
Seluruh layer aplikasi wajib menggunakan penamaan baku:
* `exam_id` (bukan *ujian_id* atau *test_id*).
* `question_id` (bukan *soal_id*).
* `student_id VARCHAR(50)` (bukan *nis* atau *nisn* di level kolom database).
* `class_group_id` (bukan *rombel_id* atau *kelas_id*).
* `attempt_id` (bukan *session_id* pengerjaan).
* `answer_value TEXT` (bukan *jawaban* atau *selected_option*).

> [!IMPORTANT]
> **HEADER AUDIT WAJIB PADA SETIAP PERENCANAAN SUBSTAGE**  
> Setiap kali AI mengajukan rencana kerja (Langkah 2), AI wajib menyertakan blok kontrol audit berikut di awal penjelasannya:
> ```markdown
> ### [KONTROL SUBSTAGE: <ID_SUBSTAGE>]
> - Ruang Lingkup: <Daftar file & komponen yang akan disentuh>
> - Rujukan Dokumen: <Nomor D-xx Baseline, Bab PRD, Layar AppFlow, Layar Prototype>
> - Standar Visual: <Kesesuaian dengan tokens.css & web.css Stage 3>
> - Larangan Koding: "Belum ada file yang dimodifikasi sebelum persetujuan pengguna."
> ```

---

## POIN 2: PROSEDUR BAKU 7 LANGKAH PELAKSANAAN SUBSTAGE

Setiap substage wajib melewati 7 tahapan berurutan tanpa jalan pintas:

```mermaid
flowchart TD
    Step1["1. Inspection (Inspeksi Dokumen & Prototype)"] --> Step2["2. Planning (Proposal Rencana Kerja AI)"]
    Step2 --> Step3["3. Review & Approval (Persetujuan Pengguna)"]
    Step3 --> Step4["4. Implementation (Koding Terbatas)"]
    Step4 --> Step5["5. Testing & Evidence (Uji Build & Error Check)"]
    Step5 --> Step6["6. Independent Audit (Uji Visual Berdampingan)"]
    Step6 --> Step7["7. Stage Gate (Penetapan PASS / FAIL / BLOCKED)"]
```

1. **Langkah 1: Inspection (Pemeriksaan Fondasi)**  
   AI memeriksa file prototype yang bersangkutan, membaca rincian kebutuhan di PRD dan Baseline, serta memastikan prasyarat teknis sebelumnya telah berstatus PASS.
2. **Langkah 2: Planning (Pengajuan Rencana Kerja)**  
   AI menyusun rencana rinci: file apa yang akan dibuat/diubah, komponen apa yang dipasang, penamaan class Tailwind yang dipakai, dan mock data yang disiapkan.
3. **Langkah 3: Review & Approval (Persetujuan Pengguna)**  
   Pengguna memeriksa rencana tersebut. **AI dilarang keras menulis atau menyentuh file kode sebelum pengguna memberikan kata "Setuju" atau "Lanjut".**
4. **Langkah 4: Implementation (Penulisan Kode Terarah)**  
   AI melakukan koding strictly hanya pada file yang telah disetujui.
5. **Langkah 5: Testing & Evidence (Pengujian & Bukti Nyata)**  
   Menjalankan `npm run build` dan linter untuk membuktikan tidak ada error TypeScript, peringatan syntax, atau broken imports. Menampilkan log hasil uji ke pengguna.
6. **Langkah 6: Independent Audit (Verifikasi Visual Berdampingan)**  
   Membuka halaman web hasil koding berdampingan (*side-by-side*) dengan [index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html) Stage 3. Memastikan tidak ada pergeseran tata letak, warna, atau font.
7. **Langkah 7: Stage Gate (Keputusan Kelulusan & Commit)**  
   * **PASS:** Seluruh syarat terpenuhi ➔ Lakukan Git Commit resmi ➔ Boleh melangkah ke substage berikutnya.
   * **FAIL:** Ditemukan ketidakcocokan visual atau error ➔ Wajib diperbaiki saat itu juga.
   * **BLOCKED:** Terhenti karena ada keputusan produk yang belum selesai dibahas.

---

## POIN 3: PEMBAGIAN STAGE 4 S/D 7 & ALOKASI UJI COBA MANDIRI

Siklus rekonstruksi dibagi ke dalam 4 stage besar yang terisolasi dan berkesinambungan:

```
┌────────────────────────────────────────────────────────────────────────┐
│ STAGE 4: FRONTEND WEBSITE ADMIN & GURU (Next.js 14 + Tailwind v3.4)    │
│ • Menghidupkan 21 Layar Web Prototype Stage 3 secara interaktif.       │
│ • State Management, Form Validation, dan Mock Data API Provider.       │
├────────────────────────────────────────────────────────────────────────┤
│ ──> JEDA UJI COBA MANDIRI 1: Uji Alur Web di Browser Pengembang        │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ STAGE 5: BACKEND & DATABASE MANAGEMENT (NestJS 11 + PostgreSQL 16)     │
│ • Eksekusi DDL 18 Tabel Relasional ACID, Dual-Token JWT, RBAC.         │
│ • Engine Penilaian Otomatis, ExcelJS Generator, Uji Konkurensi k6.     │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ STAGE 6: INTEGRASI PENUH & PENGUJIAN END-TO-END                        │
│ • Menghubungkan Frontend Stage 4 ke Backend Stage 5 (Lepas Mock Data). │
│ • Validasi alur nyata: Buat Soal ➔ Jadwalkan ➔ Pantau ➔ Rekap Nilai.   │
├────────────────────────────────────────────────────────────────────────┤
│ ──> JEDA UJI COBA MANDIRI 2: Uji Mandiri Web + API di Server Lokal/Web │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ STAGE 7: APLIKASI ANDROID SISWA (Kotlin Native + Compose + Room DB)    │
│ • Layar Ujian M01–M05, Kiosk Lock-Task Mode (Anti-Contek Hardware).    │
│ • Room SQLite offline-first (local_answers) & Idempotent Batch Sync.   │
├────────────────────────────────────────────────────────────────────────┤
│ ──> JEDA UJI COBA MANDIRI 3 (PILOT BESAR): Sideload APK ke HP Pribadi  │
│     Uji coba simulasi ujian di rumah tanpa komputer sekolah.           │
└────────────────────────────────────────────────────────────────────────┘
```

### Alokasi Waktu Uji Coba Mandiri (Independent Pilot Window):
Sebelum sistem dipasang di komputer sekolah SDIT Al-Farih (Environment 3), **wajib ada 3 fase uji coba mandiri oleh pengguna (Environment 2)**:
1. **Uji Coba Mandiri 1 (Akhir Stage 4):**  
   Pengguna menguji seluruh klik, perpindahan modal, navigasi 21 layar di browser laptop untuk memastikan pengalaman pengguna (*feel and look*) sudah 100% sempurna.
2. **Uji Coba Mandiri 2 (Akhir Stage 6):**  
   Pengguna menguji pengisian data guru, input butir soal nyata, pembuatan jadwal ujian, dan pengunduhan rekap Excel resmi format sekolah.
3. **Uji Coba Mandiri 3 / Pilot Mandiri Android (Akhir Stage 7):**  
   * Pengguna menginstal file APK rilis di HP/tablet Android pribadi.
   * Menjalankan ujian dari rumah menggunakan kuota seluler/Wi-Fi rumah via Cloudflare Tunnel / Cloud DB.
   * **Simulasi Lapangan Mandiri:** Mematikan paket data (offline), mematikan HP tiba-tiba, menyalakan kembali, membuka aplikasi lagi, dan memverifikasi bahwa jawaban tersimpan utuh di Room DB serta terkirim saat internet menyala.

---

## POIN 4: RINCIAN RENCANA SUBSTAGE PER TIAP STAGE

### A. Stage 4: Frontend Website Admin & Guru (7 Substage)
* **ST4-00: Inisialisasi Fondasi & Shell Layout**
  * Setup Next.js 14 (App Router) + TypeScript + Tailwind CSS v3.4.14 + shadcn/ui.
  * Pemetaan token warna Stage 3 (`tokens.css`) ke `tailwind.config.js`.
  * Pembangunan Shell Layout terpadu (Header 52px, Sidebar navigasi Admin & Guru, mode responsif laptop 1366×768).
* **ST4-01: Portal Autentikasi Bersama (Layar W01)**
  * Halaman Login (`/login`) untuk Admin dan Guru pada URL terpadu.
  * Form input, toggle intip password, pesan validasi merah/hijau, simulasi redirect role.
* **ST4-02: Portal Admin Core (Layar W02 s.d. W07)**
  * `W02`: Dashboard Admin (ringkasan statistik siswa, guru, server).
  * `W03`: Manajemen Guru (tabel data, modal tambah/edit guru).
  * `W04`: Manajemen Kelas & Rombel (tabel rombel, modal tambah kelas).
  * `W05`: Manajemen Siswa (tabel siswa, filter kelas, modal tambah siswa).
  * `W06`: Pengaturan Kuota & Sistem.
  * `W07`: Log Audit & Keamanan (tabel audit trail).
* **ST4-03: Portal Guru - Bank Soal & Editor Soal (Layar W08 s.d. W10)**
  * `W08`: Dashboard Guru (kartu kelas, metrik soal).
  * `W09`: Daftar Bank Soal (kartu/tabel bank soal, filter mapel).
  * `W10`: Editor Soal Multi-Tipe (Pilihan Ganda, Benar/Salah, Menjodohkan, Esai, preview soal).
* **ST4-04: Portal Guru - Jadwal Ujian & Live Monitor (Layar W11 s.d. W13)**
  * `W11`: Manajemen Jadwal Ujian (tabel jadwal aktif, draf, selesai).
  * `W12`: Form Pembuat Jadwal Ujian Baru (pilih bank soal, kelas, tanggal, opsi acak).
  * `W13`: Monitor Ujian Berjalan (tabel kehadiran & progres siswa, tanpa klaim timer sinkron D-07).
* **ST4-05: Portal Guru - Penilaian & Rekap Nilai (Layar W14 s.d. W15)**
  * `W14`: Panel Penilaian Esai Manual (input skor guru per butir esai).
  * `W15`: Tabel Rekap Nilai Ujian & Preview Ekspor Excel resmi format SDIT Al-Farih (D-65).
* **ST4-06: Mock Data Provider & Stage 4 Quality Gate**
  * Seluruh 21 layar terhubung ke Mock Data Store interaktif (dapat disimulasikan dari login hingga nilai).
  * Audit komparasi Side-by-Side dengan Prototype Stage 3. Penetapan kelulusan **PASS**.

---

### B. Stage 5: Backend & Database Management (6 Substage)
* **ST5-00: Inisialisasi NestJS & PostgreSQL DDL (18 Tabel)**
  * Setup NestJS 11 + Node 20 LTS + Connection Pool `pg`.
  * Eksekusi skrip DDL 18 tabel PostgreSQL lengkap (foreign keys, index, tipe data canonical).
  * Skrip inisialisasi akun Admin pertama (`npm run init-admin` kepatuhan D-57).
* **ST5-01: Auth Module & RBAC Guard**
  * Endpoint login, refresh token, me.
  * Dual-Token JWT (Access Token in-memory + Refresh Token HttpOnly Cookie).
* **ST5-02: Master Data Module (Admin APIs)**
  * REST API CRUD Guru, Kelas/Rombel, Siswa (validasi tuple `D-58`), dan Audit Logging.
* **ST5-03: Question Bank & Media Module**
  * REST API CRUD Bank Soal dan Butir Soal 4 tipe.
  * Service penyimpanan gambar butir soal (kompresi WebP lokal / Cloudflare R2).
* **ST5-04: Exam Engine & Auto-Scoring Module**
  * Manajemen siklus ujian (Draft ➔ Published ➔ Active ➔ Closed).
  * Mesin kalkulasi nilai otomatis untuk Pilihan Ganda, Benar/Salah, dan Jawaban Kompleks.
* **ST5-05: ExcelJS Reporting Service & Stage 5 Gate**
  * Service generator file `.xlsx` rekap nilai resmi SDIT Al-Farih (kepatuhan D-65).
  * Uji beban konkurensi dengan k6 CLI (skenario 300 siswa serentak). Penetapan **PASS**.

---

### C. Stage 6: Integrasi Penuh & Pengujian End-to-End (4 Substage)
* **ST6-01: Client API Adapter (Penghubung Web ke Backend)**
  * Mengganti mock service di Frontend Stage 4 dengan HTTP Client nyata yang memanggil API NestJS.
* **ST6-02: End-to-End Workflow Testing**
  * Uji alur nyata: Admin input data ➔ Guru login ➔ buat bank soal ➔ buat jadwal ujian ➔ pantau status pengerjaan ➔ unduh rekap nilai.
* **ST6-03: Network Resilience & Error Handling**
  * Uji penanganan saat backend mati, token expired, atau jaringan bermasalah di browser.
* **ST6-04: Stage 6 Quality Gate**
  * Verifikasi menyeluruh Web + Backend. Penetapan **PASS**.

---

### D. Stage 7: Aplikasi Android Siswa (6 Substage)
* **ST7-00: Inisialisasi Project Kotlin & Room Database**
  * Setup Android Studio, Kotlin 1.9, Jetpack Compose, Room SQLite, dan Retrofit.
* **ST7-01: Auth Siswa & Temukan Ujian (Layar M01 & M02)**
  * Input tuple identitas `(class_group_id, student_id, full_name)` tanpa kata sandi (kepatuhan D-58).
  * Layar daftar ujian aktif dan konfirmasi mulai ujian.
* **ST7-02: Exam Sheet Engine & Offline Storage (Layar M03)**
  * Antarmuka pengerjaan soal CBT di layar HP/tablet.
  * Penyimpanan jawaban detik demi detik ke tabel Room DB `local_answers` saat offline.
* **ST7-03: Kiosk / Lock-Task Security Engine**
  * Penguncian layar penuh (*Lock-Task Mode*), pemblokiran tombol navigasi sistem, deteksi perpindahan jendela (*cheat warning*).
* **ST7-04: Offline-First Batch Sync Engine**
  * Pengiriman berkala jawaban ke backend via REST API secara *idempotent* tanpa menguras baterai atau router.
* **ST7-05: Sideloading APK Signing & Pilot Mandiri Final Gate**
  * Build APK Release bertanda tangan (*Signed Release Keystore*).
  * Pelaksanaan **Uji Coba Mandiri 3 (Pilot Mandiri)** di HP pribadi. Penetapan **PASS FINAL**.

---

## POIN 5: STRATEGI DAN PENETAPAN BRANCH GIT

Pengelolaan repositori GitHub ([EduExamm](https://github.com/aslamemwa/EduExamm.git)) diatur dengan aturan branch yang sangat disiplin:

| Branch Name | Status & Kriteria Akses |
| :--- | :--- |
| **`main`** | **Production Holy Branch.** Bersih, stabil, dan selalu siap rilis. Hanya menerima *merge* dari branch stage yang telah berstatus **PASS 100%**. Dilarang koding langsung di sini. |
| **`stage4/frontend`** | Branch aktif pengerjaan **Stage 4 (Frontend Website)**. Dibuat langsung dari `main`. |
| **`stage5/backend`** | Branch aktif pengerjaan **Stage 5 (Backend & Database)**. Dibuat dari `main` setelah Stage 4 selesai. |
| **`stage6/integration`** | Branch aktif penggabungan Web dan Backend. |
| **`stage7/android`** | Branch aktif pengerjaan aplikasi Android siswa native. |

### Aturan Format Commit Substage:
Setiap commit di dalam substage wajib menggunakan format *Conventional Commits*:
* `feat(st4-01): implement login screen W01 matching prototype stage 3`
* `test(st4-01): verify side-by-side visual match and validation errors`
* `fix(st4-02): adjust student table padding to match prototype web.css`
* `docs(st4-gate): record stage 4 substage gate pass evidence`

### Protokol Penggabungan (*Merge Protocol*):
1. Cabang kerja substage digabungkan ke branch stage setelah Langkah 5 & 6 lolos.
2. Branch stage (misal `stage4/frontend`) hanya boleh di-merge ke `main` setelah seluruh substage di stage tersebut selesai dan memperoleh status **STAGE GATE: PASS**.
3. Setiap kali stage berhasil di-merge ke `main`, kita wajib menyematkan Git Tag permanen, contoh:
   * `v4.0.0-frontend-pass`
   * `v5.0.0-backend-pass`
   * `v6.0.0-integration-pass`
   * `v7.0.0-production-ready`

---

*Dokumen SOP dan Tata Kelola ini resmi berlaku sebagai acuan operasional mutlak bagi pengembang dan asisten AI dalam seluruh siklus pembangunan EdUji.*