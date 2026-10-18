# ANTIGRAVITY HANDOFF — KONDISI FAKTUAL PROYEK EDUEXAM SAAT SERAH-TERIMA

**Waktu Serah-Terima:** 2026-10-18 (WITA / UTC+8)  
**Repositori GitHub:** `https://github.com/aslamemwa/EduExamm.git`  
**Branch Aktif:** `main`  
**Lokasi Direktori di Laptop Lama:** `C:\Users\User\Documents\ASlam\EduExam`

Dokumen ini mencatat kondisi faktual proyek EduExam pada saat perpindahan perangkat. Setiap item ditandai secara eksplisit dengan status:
- `SELESAI` — Pekerjaan telah selesai dibuat dan diverifikasi ada di dalam file repositori.
- `MENUNGGU PERSETUJUAN` — Audit/konsep sudah disiapkan dan dilaporkan, menunggu persetujuan pemilik sebelum dieksekusi ke kode.
- `BELUM SELESAI` — Pekerjaan sudah direncanakan dalam tahapan proyek tetapi belum dikerjakan.
- `BELUM DIVERIFIKASI` — Membutuhkan pengujian/verifikasi aktual pada tahap selanjutnya.

---

## 1. Tahap Proyek Saat Ini dan Tujuan Tahap Berikutnya

| Tahap (Sesuai `PROJECT_BASELINE.md` §29) | Status | Keterangan Faktual |
|---|---|---|
| **Tahap 1 — Validasi PRD dan App Flow** | `SELESAI` | Seluruh dokumen spesifikasi inti (`PRD.md`, `APP_FLOW.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `API_CONTRACT.md`, `SECURITY.md`, `TESTING.md`, `DECISION_LOG.md`) telah dibuat dan diselaraskan dengan keputusan pemilik `D-01` s.d. `D-48`. |
| **Tahap 2 — Sitemap, Eksplorasi Visual, & Design System Awal** | `SELESAI` | Sitemap Web (`W01–W24`) & Android (`A01–A16`), matriks evaluasi akses 4 variabel, penanganan 3 kondisi identitas siswa, dan spesifikasi awal Design System telah terdokumentasi di `docs/UI_UX_GUIDELINES.md`. |
| **Tahap 3A — Wireframe Tekstual & Prototipe HTML Statis Versi 1 (v1)** | `SELESAI` | Wireframe tekstual (`WEB_WIREFRAMES.md`, `ANDROID_WIREFRAMES.md`) dan prototipe HTML/CSS/JS statis interaktif v1 di folder `prototype/` telah selesai dibuat untuk seluruh halaman `W01–W24` dan layar `A01–A16`. |
| **Tahap 3B — Revisi Desain Website (Arah `shadcn/ui`, Sidebar Collapsible, Breadcrumbs)** | `MENUNGGU PERSETUJUAN` / `BELUM SELESAI` | **Posisi Aktif Terakhir:** Audit desain awal (`tokens.css`, `web.css`, `web-core.js`) dan konsep navigasi baru telah selesai ditulis di `docs/prototype/PROGRESS_REPORT.md` (`SELESAI`), tetapi **pengubahan kode CSS/JS prototipe belum dimulai (`BELUM SELESAI`)** karena menunggu persetujuan pemilik (`MENUNGGU PERSETUJUAN`). |
| **Tahap 4 — Struktur Proyek, Model Data Final, Kontrak API, & Dokumentasi** | `BELUM SELESAI` | Belum dimulai. Dilarang dimulai sebelum revisi Tahap 3 disetujui selesai oleh pemilik. |
| **Tahap 5 s.d. Tahap 9 — Implementasi Frontend, Backend, Android, Uji Beban, Deployment** | `BELUM SELESAI` | Belum dimulai. Tidak ada kode Next.js, Node.js/Express, database SQL/migration, maupun proyek Android Kotlin di repositori saat ini. |

---

## 2. Rincian Pekerjaan yang Sudah Selesai, Sedang Dikerjakan, dan Belum Dikerjakan

### 2.1 Bagian yang Sudah Selesai (`SELESAI`) beserta Bukti File
1. **Dokumentasi Spesifikasi & Keputusan (`docs/`):**
   - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) — Dokumen baseline asli (834 baris di editor / 31.455 byte), utuh dan tidak pernah dimodifikasi.
   - [`README.md`](../README.md) — Pintu masuk dokumentasi, aturan `appName` vs `schoolName`, aturan AI, dan tautan prototipe.
   - [`docs/PRD.md`](PRD.md) — Kebutuhan fungsional/nonfungsional, glosarium kanonis, pembagian hak akses Admin, Guru, dan Siswa.
   - [`docs/APP_FLOW.md`](APP_FLOW.md) — Mesin status `ExamClassAccess`, alur peran, penanganan gangguan jaringan, dan diagram sekuens sinkronisasi.
   - [`docs/ARCHITECTURE.md`](ARCHITECTURE.md) — Komponen sistem, prinsip *single source of truth*, evaluasi akses 4 variabel, dan kebijakan jawaban tertunda.
   - [`docs/DATA_MODEL.md`](DATA_MODEL.md) — Definisi konseptual 17 entitas (`SchoolProfile`, `User`, `ClassGroup`, `Student`, `Subject`, `Question`, `QuestionOption`, `Exam`, `ExamQuestion`, `ExamClassAccess`, `OperationalSession`, `ExamAttempt`, `Answer`, `RemedialGrant`, `Notification`, `SecurityEvent`, `AuditLog`, `AnswerExceptionRequest`, serta `FileAsset` yang ditunda untuk MVP).
   - [`docs/API_CONTRACT.md`](API_CONTRACT.md) — Aturan kontrak API, matriks kapabilitas per peran, aturan idempotensi, dan kode galat konseptual.
   - [`docs/UI_UX_GUIDELINES.md`](UI_UX_GUIDELINES.md) — Sitemap terintegrasi, 5 sumbu status terpisah, aturan identitas siswa, arah visual, dan token desain awal Tahap 3.
   - [`docs/SECURITY.md`](SECURITY.md) — Model ancaman, otoritas waktu server, perlindungan kunci jawaban, dan audit.
   - [`docs/TESTING.md`](TESTING.md) — Matriks pengujian aturan bisnis dan rencana uji beban bertahap (10–300 VU).
   - [`docs/DECISION_LOG.md`](DECISION_LOG.md) — Log keputusan `D-01` s.d. `D-48`, rekomendasi `R-01` s.d. `R-13`, pertanyaan terbuka `OQ-01` s.d. `OQ-32`, konflik yang diselesaikan `I-01` s.d. `I-11`, dan analisis dampak keputusan terbuka.
2. **Wireframe Tekstual & Prototipe Visual HTML v1 (`docs/prototype/` & `prototype/`):**
   - [`docs/prototype/README.md`](prototype/README.md) — Konvensi wireframe, pemisahan 5 sumbu status, matriks cakupan state, dan daftar placeholder keputusan terbuka.
   - [`docs/prototype/WEB_WIREFRAMES.md`](prototype/WEB_WIREFRAMES.md) — Spesifikasi wireframe tekstual halaman Web `W01` s.d. `W24`.
   - [`docs/prototype/ANDROID_WIREFRAMES.md`](prototype/ANDROID_WIREFRAMES.md) — Spesifikasi wireframe tekstual layar Android `A01` s.d. `A16`.
   - [`prototype/index.html`](../prototype/index.html) — Halaman hub pemilih prototipe Web vs Android.
   - [`prototype/assets/config.js`](../prototype/assets/config.js) — Konfigurasi terpisah `appName: "EduExam"`, `schoolName: "SDIT Al-Farih"`, `tzLabel: "WITA (Asia/Makassar)"`, `lockTimeExample: "16.00"`.
   - [`prototype/assets/tokens.css`](../prototype/assets/tokens.css), [`prototype/assets/web.css`](../prototype/assets/web.css), [`prototype/assets/android.css`](../prototype/assets/android.css) — Stylesheet prototipe v1.
   - [`prototype/web/index.html`](../prototype/web/index.html), [`prototype/web/web-core.js`](../prototype/web/web-core.js), [`prototype/web/pages-1.js`](../prototype/web/pages-1.js), [`prototype/web/pages-2.js`](../prototype/web/pages-2.js) — Aplikasi prototipe statis Web Admin/Guru (`W01–W24`).
   - [`prototype/android/index.html`](../prototype/android/index.html), [`prototype/android/android.js`](../prototype/android/android.js) — Simulasi visual layar Android Siswa (`A01–A16`).
3. **Audit Awal Revisi Desain Tahap 3 (`docs/prototype/PROGRESS_REPORT.md`):**
   - [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md) — Laporan audit atas `tokens.css`, `web.css`, dan `web-core.js` beserta konsep desain baru bergaya `shadcn/ui`.

### 2.2 Bagian yang Sedang / Belum Dikerjakan (`MENUNGGU PERSETUJUAN` & `BELUM SELESAI`)
1. **Audit Tambahan Detail Komponen di `pages-1.js` & `pages-2.js` (`SELESAI` sebagian, dicatat di Handoff ini):**
   - Pada saat `PROGRESS_REPORT.md` ditulis, baru `tokens.css`, `web.css`, dan `web-core.js` yang diaudit baris demi baris. Dalam persiapan serah-terima ini, [`pages-1.js`](../prototype/web/pages-1.js) dan [`pages-2.js`](../prototype/web/pages-2.js) juga telah dibaca penuh dan ditemukan beberapa hal yang harus ikut direvisi saat kode diperbarui:
     - Di `pages-1.js` baris 83–86 (`W05` Dashboard Guru), terdapat `grid2` berisi 4 panel angka besar (`4`, `86 soal`, `2 izin Aktif`, `4`) yang tampak seperti kartu statistik generik dan harus diubah menjadi tampilan ringkas/tabel fungsional.
     - Di `pages-1.js` dan `pages-2.js`, beberapa tombol dan teks masih menggunakan simbol Unicode manual (`▸`, `🔒`, `⚠`, `●`, `○`, `ⓘ`) yang perlu diseragamkan dengan komponen badge/ikon SVG bersih bergaya Lucide Icons.
2. **Implementasi Kode Revisi Desain Website Tahap 3 (`BELUM SELESAI` — `MENUNGGU PERSETUJUAN`):**
   - Belum ada satu baris pun di `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, atau `prototype/web/pages-2.js` yang diubah untuk revisi desain `shadcn/ui` karena sesuai prosedur wajib menunggu persetujuan pemilik terlebih dahulu.
3. **Sinkronisasi Dokumentasi Pasca-Revisi Desain (`BELUM SELESAI`):**
   - Setelah kode prototipe Web direvisi dan disetujui pemilik, bagian Design System di `docs/UI_UX_GUIDELINES.md` dan `docs/prototype/WEB_WIREFRAMES.md` perlu diselaraskan dengan navigasi sidebar collapsible dan breadcrumb baru.

---

## 3. Struktur Direktori dan Manifest File Lengkap

Berikut adalah daftar seluruh file proyek di dalam repositori `EduExamm`:

```text
EduExam/
├── .gitattributes                         # Konfigurasi line-ending Git
├── PROJECT_BASELINE.md                    # [ACUAN UTAMA - JANGAN DIUBAH] Baseline PRD, App Flow, UI/UX & Engineering (31.455 B)
├── README.md                              # Pintu masuk dokumentasi & panduan membuka prototipe (6.057 B)
├── docs/
│   ├── ANTIGRAVITY_HANDOFF.md             # [BARU] Dokumen kondisi faktual serah-terima proyek ini
│   ├── ANTIGRAVITY_MEMORY.md              # [BARU] Dokumen memori kerja jangka panjang & keputusan proyek
│   ├── ANTIGRAVITY_RESTORE_CHECKLIST.md   # [BARU] Checklist pemulihan & verifikasi di laptop baru
│   ├── ANTIGRAVITY_RESUME_PROMPT.md       # [BARU] Prompt siap salin untuk sesi Antigravity di laptop baru
│   ├── API_CONTRACT.md                    # Konvensi kontrak API & matriks kapabilitas per peran (8.281 B)
│   ├── APP_FLOW.md                        # Alur kerja Admin, Guru, Siswa & mesin status (11.241 B)
│   ├── ARCHITECTURE.md                    # Arsitektur sistem, evaluasi 4 variabel, sinkronisasi offline (10.601 B)
│   ├── DATA_MODEL.md                      # Model data konseptual 17 entitas & relasi ER (15.761 B)
│   ├── DECISION_LOG.md                    # Log keputusan D-01..D-48, R-01..R-13, OQ-01..OQ-32 (30.481 B)
│   ├── PRD.md                             # Product Requirements Document terperinci (19.003 B)
│   ├── SECURITY.md                        # Model ancaman, sesi login, & aturan keamanan (6.946 B)
│   ├── TESTING.md                         # Matriks pengujian aturan bisnis & skenario uji beban (5.999 B)
│   ├── UI_UX_GUIDELINES.md                # Pedoman UI/UX, sitemap W01-W24 & A01-A16, design system awal (44.800 B)
│   └── prototype/
│       ├── ANDROID_WIREFRAMES.md          # Wireframe tekstual aplikasi Android A01–A16 (22.603 B)
│       ├── PROGRESS_REPORT.md             # Laporan progres terakhir & hasil audit awal revisi desain Tahap 3 (6.245 B)
│       ├── README.md                      # Panduan wireframe, 5 sumbu status, matriks cakupan state (7.158 B)
│       └── WEB_WIREFRAMES.md              # Wireframe tekstual website Admin/Guru W01–W24 (30.255 B)
└── prototype/
    ├── index.html                         # Hub utama pembuka prototipe di browser (2.516 B)
    ├── android/
    │   ├── android.js                     # Logika simulasi layar Android A01–A16 (33.867 B)
    │   └── index.html                     # Entry point HTML simulasi Android (697 B)
    ├── assets/
    │   ├── android.css                    # Stylesheet simulasi Android "Calm & Friendly Learning Space" (6.339 B)
    │   ├── config.js                      # Konfigurasi terpisah appName, schoolName, timezone, lockTimeExample (692 B)
    │   ├── tokens.css                     # Token CSS bersama (1.585 B) — [TARGET REVISI TAHAP 3B]
    │   └── web.css                        # Stylesheet Web Admin/Guru (8.426 B) — [TARGET REVISI TAHAP 3B]
    └── web/
        ├── index.html                     # Entry point HTML prototipe Web Admin/Guru (544 B)
        ├── pages-1.js                     # Render halaman Web W01, W02, W04–W12 (24.776 B) — [TARGET REVISI TAHAP 3B]
        ├── pages-2.js                     # Render halaman Web W13–W24 (34.340 B) — [TARGET REVISI TAHAP 3B]
        └── web-core.js                    # Router hash, state memori, shell W03, badge status (14.000 B) — [TARGET REVISI TAHAP 3B]
```

---

## 4. File yang Terakhir Dibaca dan Diubah

- **File yang Terakhir Dibaca dalam Sesi Ini:**
  - `PROJECT_BASELINE.md`, `README.md`, `docs/DECISION_LOG.md`, `docs/UI_UX_GUIDELINES.md`, `docs/PRD.md`, `docs/DATA_MODEL.md`, `docs/ARCHITECTURE.md`, `docs/prototype/README.md`, `docs/prototype/PROGRESS_REPORT.md`.
  - Seluruh file kode prototipe: `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`, `prototype/android/android.js`.
  - Log transkrip percakapan lengkap: `transcript.jsonl` & `transcript_full.jsonl` (327 langkah / seluruh 14 prompt pemilik proyek).
- **File yang Terakhir Dibuat / Diubah Sebelum Serah-Terima:**
  1. `docs/prototype/PROGRESS_REPORT.md` (dibuat pada `2026-10-18 22:11 WITA`, sudah masuk dalam commit `fde4b3e`).
  2. `docs/ANTIGRAVITY_MEMORY.md` (dibuat pada tugas serah-terima ini).
  3. `docs/ANTIGRAVITY_HANDOFF.md` (dibuat pada tugas serah-terima ini).
  4. `docs/ANTIGRAVITY_RESUME_PROMPT.md` (dibuat pada tugas serah-terima ini).
  5. `docs/ANTIGRAVITY_RESTORE_CHECKLIST.md` (dibuat pada tugas serah-terima ini).
  6. `EduExam_Handoff_Docs.zip` (arsip ZIP cadangan berisi keempat dokumen serah-terima + `PROGRESS_REPORT.md`).

---

## 5. Status Git, Branch, Commit, dan Repositori Terkait

1. **Repositori Utama (`EduExam`):**
   - **Lokasi Lokal:** `C:\Users\User\Documents\ASlam\EduExam`
   - **Remote `origin`:** `https://github.com/aslamemwa/EduExamm.git` (terverifikasi di `.git/config`).
   - **Branch Aktif:** `main` (melacak `origin/main`).
   - **Commit Awal di `origin/main`:** `fde4b3ec9a2c61c65b428c68c48afceb7312a373` (*"Initial commit"*, `2026-10-18 22:43:05 +0800`), berisi seluruh 25 file proyek + `docs/prototype/PROGRESS_REPORT.md` + `.gitattributes`.
   - **Commit Serah-Terima Lokal (Menunggu Push via GitHub Desktop):**
     - Keempat dokumen handoff (`docs/ANTIGRAVITY_MEMORY.md`, `docs/ANTIGRAVITY_HANDOFF.md`, `docs/ANTIGRAVITY_RESUME_PROMPT.md`, `docs/ANTIGRAVITY_RESTORE_CHECKLIST.md`) serta salinan arsip `docs/EduExam_Handoff_Docs.zip` telah di-commit ke branch `main` lokal tanpa mengubah satu pun file kode/dokumen proyek lainnya.
     - **Catatan Penting Autentikasi Push:** Ketika `git.exe push origin main` dijalankan dari terminal PowerShell, GitHub mengembalikan `remote: Repository not found` karena kredensial akun `aslamemwa` disimpan di dalam sesi aplikasi **GitHub Desktop** (bukan di *Git Credential Manager* terminal global) dan/atau repositori bersifat privat. Oleh karena itu, **pemilik proyek WAJIB menekan tombol "Push origin" di aplikasi GitHub Desktop pada laptop lama sebelum menghapus/mereset laptop lama** agar commit serah-terima ini naik ke `origin/main` di GitHub.
   - **Catatan File `.tmp.driveupload/*`:** Direktori `C:\Users\User\Documents\ASlam` sedang disinkronkan secara otomatis oleh *Google Drive for Desktop*, yang membuat/menghapus file sementara di `.tmp.driveupload/`. File sementara tersebut **bukan bagian dari kode proyek** dan sengaja tidak dimasukkan ke dalam commit serah-terima.
2. **Catatan Mengenai Folder `EdUji` di Laptop Lama:**
   - Di dalam `C:\Users\User\Documents\ASlam\`, ditemukan juga satu folder bernama `EdUji` yang memiliki `.git` dengan remote `https://github.com/aslamemwa/EdUji.git`.
   - Kondisi folder `EdUji` tersebut **kosong (belum memiliki commit dan tidak memiliki file proyek)**. Seluruh pekerjaan proyek berada di repositori `aslamemwa/EduExamm`.
3. **Catatan Mengenai Instalasi Git di Laptop Lama:**
   - Git tidak terdaftar di `PATH` global sistem, melainkan berada di instalasi bundel GitHub Desktop: `C:\Users\User\AppData\Local\GitHubDesktop\app-3.6.7\resources\app\git\cmd\git.exe`. Di laptop baru, disarankan menginstal Git agar tersedia langsung di terminal (`PATH`).

---

## 6. Masalah Teknis yang Diketahui dan Risiko yang Masih Terbuka

1. **Revisi Desain Website Tahap 3 Belum Diterapkan ke Kode (`BELUM SELESAI`):**
   - Prototipe Web di `prototype/web/` saat ini masih menampilkan desain Tahap 3 v1 (masih ada border putus-putus kuning pada `.demo` dan `.open`, badge dengan simbol Unicode, sidebar statis tanpa hamburger desktop & tanpa submenu accordion, belum ada breadcrumb, serta 4 panel angka di Dashboard Guru `W05`).
2. **Pengujian Kontras Warna WCAG 2.1 AA (`BELUM DIVERIFIKASI`):**
   - Sesuai `D-48`, rasio kontras pada token warna baru berupa target perencanaan; pengujian aktual belum dilakukan dan wajib diuji ulang setelah palet `shadcn/ui` diterapkan.
3. **Keputusan Bisnis & Teknis yang Masih `[TERBUKA]` (`OQ-xx`):**
   - Kewenangan publikasi hasil & aturan publikasi nilai sementara (`OQ-18`, `OQ-12`), mekanisme penyelesaian nama siswa kembar di kelas yang sama (`OQ-31`), nilai default jam penguncian sekolah (`OQ-01`), serta pemeriksaan merek resmi DJKI (`OQ-29`).

---

## 7. Langkah Berikutnya yang Konkret (Berdasarkan Urutan Prioritas)

1. **Prioritas 1 (Di Laptop Baru — Verifikasi Lingkungan):**
   - Clone repositori `https://github.com/aslamemwa/EduExamm.git`, verifikasi keberadaan seluruh file sesuai [`docs/ANTIGRAVITY_RESTORE_CHECKLIST.md`](ANTIGRAVITY_RESTORE_CHECKLIST.md), dan buka [`prototype/index.html`](../prototype/index.html) di browser untuk memastikan prototipe v1 berjalan normal.
2. **Prioritas 2 (Mulai Sesi Baru Antigravity):**
   - Buka folder repositori di Antigravity pada laptop baru dan tempelkan prompt dari [`docs/ANTIGRAVITY_RESUME_PROMPT.md`](ANTIGRAVITY_RESUME_PROMPT.md).
3. **Prioritas 3 (Eksekusi Revisi Desain Website Tahap 3B):**
   - Berikan persetujuan kepada Antigravity untuk mengeksekusi revisi desain Website (`tokens.css`, `web.css`, `web-core.js`, `pages-1.js`, `pages-2.js`) sesuai arah: gaya tenang ala `shadcn/ui` / Linear / Supabase, palet Slate netral tanpa kuning dominan/border dashed, ikon vektor SVG Lucide, *top header* dengan tombol Hamburger (desktop & mobile) + *Breadcrumb* dinamis, serta *Sidebar* yang mendukung *collapse* dan *collapsible submenu (accordion)* dengan tetap mempertahankan seluruh halaman `W01–W24` dan 5 sumbu status baseline.
4. **Prioritas 4 (Verifikasi Visual & Penyelarasan Dokumen Tahap 3):**
   - Tinjau hasil revisi desain di browser, perbarui `docs/UI_UX_GUIDELINES.md` & `docs/prototype/WEB_WIREFRAMES.md` agar konsisten dengan struktur navigasi baru, lalu putuskan apakah siap melangkah ke Tahap 4.

---

## 8. Cara Membuka, Menjalankan, dan Memverifikasi Proyek di Laptop Baru

Karena proyek masih berada pada **Tahap 3 (Prototipe UI/UX Statis & Dokumentasi)** dan belum menggunakan *build tool* atau *backend server*:
- **Tidak diperlukan `npm install` atau server lokal** untuk membuka prototipe saat ini.
- **Cara Membuka Prototipe:**
  1. Buka file `prototype/index.html` secara langsung di browser modern (Chrome, Edge, atau Firefox) melalui klik ganda di File Explorer atau perintah `Start-Process "prototype\index.html"` di PowerShell.
  2. Dari halaman Hub, klik **Buka Prototipe Web (W01)** (`prototype/web/index.html`) untuk menguji seluruh halaman Admin/Guru (`W01–W24`) beserta toolbar kontrol demo di bagian atas.
  3. Klik **Buka Prototipe Android (A01)** (`prototype/android/index.html`) untuk menguji seluruh layar siswa (`A01–A16`) beserta panel kontrol simulasi di sebelah kanan.

---

## 9. Lokasi Dokumen Referensi Utama

| Urutan Baca | Dokumen | Lokasi Relatif | Fungsi Utama |
|---|---|---|---|
| **1** | **Project Baseline** | [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) | Sumber kebenaran tertinggi (PRD, App Flow, UI/UX, Standar Engineering). |
| **2** | **Antigravity Memory** | [`docs/ANTIGRAVITY_MEMORY.md`](ANTIGRAVITY_MEMORY.md) | Memori kerja jangka panjang, konteks sekolah, preferensi kerja, keputusan `D-01..D-48`. |
| **3** | **Antigravity Handoff** | [`docs/ANTIGRAVITY_HANDOFF.md`](ANTIGRAVITY_HANDOFF.md) | Status faktual proyek saat serah-terima, manifest file, dan langkah prioritas. |
| **4** | **Progress Report Prototipe** | [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md) | Hasil audit desain Tahap 3 dan konsep revisi `shadcn/ui` yang menunggu eksekusi. |
| **5** | **Decision Log** | [`docs/DECISION_LOG.md`](DECISION_LOG.md) | Catatan lengkap keputusan final (`D-xx`), rekomendasi (`R-xx`), dan pertanyaan terbuka (`OQ-xx`). |
| **6** | **UI/UX Guidelines** | [`docs/UI_UX_GUIDELINES.md`](UI_UX_GUIDELINES.md) | Sitemap, 5 sumbu status, matriks evaluasi akses 4 variabel, dan spesifikasi awal Design System. |
| **7** | **Wireframes** | [`docs/prototype/WEB_WIREFRAMES.md`](prototype/WEB_WIREFRAMES.md) & [`ANDROID_WIREFRAMES.md`](prototype/ANDROID_WIREFRAMES.md) | Spesifikasi tata letak dan state per halaman (`W01–W24` dan `A01–A16`). |
