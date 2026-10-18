# ANTIGRAVITY RESTORE CHECKLIST — DAFTAR PERIKSA PEMULIHAN DI LAPTOP BARU

Dokumen ini adalah panduan langkah demi langkah bagi pemilik proyek untuk memastikan perpindahan dari laptop lama ke laptop baru berjalan aman tanpa kehilangan satu pun file, keputusan, atau progres kerja EduExam.

---

## Bagian 1 — Pemeriksaan Terakhir di Laptop Lama (Sebelum Uninstall Antigravity)

Pastikan seluruh poin berikut sudah tercentang sebelum menghapus Antigravity atau mereset laptop lama:

- [ ] **1. Tekan "Push origin" di GitHub Desktop & Verifikasi di Browser GitHub (`WAJIB`):**
  - Buka aplikasi **GitHub Desktop** di laptop lama (pastikan repositori aktif adalah `EduExam` / `aslamemwa/EduExamm`).
  - Anda akan melihat **1 commit lokal yang siap di-push** (`docs: add Antigravity handoff, memory, resume prompt, and restore checklist`). Klik tombol **"Push origin"** di bagian atas GitHub Desktop hingga proses selesai.
  - Buka browser dan kunjungi `https://github.com/aslamemwa/EduExamm`.
  - Pastikan keempat dokumen serah-terima sudah terlihat di dalam folder `docs/` di GitHub:
    - `docs/ANTIGRAVITY_MEMORY.md`
    - `docs/ANTIGRAVITY_HANDOFF.md`
    - `docs/ANTIGRAVITY_RESUME_PROMPT.md`
    - `docs/ANTIGRAVITY_RESTORE_CHECKLIST.md`
  - Pastikan juga `docs/prototype/PROGRESS_REPORT.md`, `PROJECT_BASELINE.md`, dan folder `prototype/` tersedia di GitHub.
- [ ] **2. Amankan Salinan Cadangan Tambahan (Opsional tapi Disarankan):**
  - Salin file arsip `EduExam_Handoff_Docs.zip` (atau seluruh folder `C:\Users\User\Documents\ASlam\EduExam`) ke flashdisk / Google Drive / penyimpanan eksternal sebagai cadangan ekstra.
- [ ] **3. Periksa File Non-Proyek di Luar Folder `EduExam`:**
  - Di laptop lama, folder induk `C:\Users\User\Documents\ASlam\` berisi dokumen pribadi lain (seperti file `.docx`, `.pdf`, folder `A WEBSITE SD`, `BelajarJavascript`, dll.) yang berada **di luar** repositori `EduExam`. Pastikan file-file pribadi di luar folder `EduExam` tersebut sudah Anda cadangkan secara terpisah jika masih diperlukan.

---

## Bagian 2 — Persiapan Lingkungan di Laptop Baru

- [ ] **1. Instalasi Perangkat Lunak Dasar:**
  - **Git:** Pastikan Git terinstal dan terdaftar di `PATH` sistem (uji dengan menjalankan `git --version` di terminal PowerShell / Command Prompt).
    *(Catatan dari laptop lama: di laptop lama, Git hanya terinstal di dalam bundel internal GitHub Desktop dan belum masuk ke `PATH` global PowerShell. Di laptop baru, disarankan mencentang opsi "Git from the command line and also from 3rd-party software" saat menginstal Git for Windows, atau menggunakan GitHub Desktop).*
  - **Browser Modern:** Google Chrome, Microsoft Edge, atau Mozilla Firefox (digunakan untuk membuka dan menguji prototipe HTML statis Tahap 3).
  - **Antigravity IDE:** Instal dan masuk (*sign in*) ke Antigravity di laptop baru.
- [ ] **2. Catatan Mengenai Node.js dan Package Manager (`[PERIKSA SAAT MASUK TAHAP 4/5]`):**
  - **Kondisi Aktual Saat Ini (Tahap 3):** Proyek EduExam saat ini **belum memiliki `package.json`, `node_modules`, atau ketergantungan Node.js** karena masih berada di Tahap 3 (Prototipe HTML/CSS/JS statis murni dan dokumentasi). Di laptop lama, `node` juga belum terinstal di `PATH`.
  - **Kapan Diperlukan:** Node.js (disarankan versi LTS terbaru) dan package manager (`npm` / `pnpm`) baru wajib disiapkan ketika Anda menyetujui masuk ke **Tahap 4 / Tahap 5** (inisialisasi monorepo Next.js, Tailwind CSS, `shadcn/ui`, dan Node.js/Express).

---

## Bagian 3 — Clone Repositori dan Verifikasi File di Laptop Baru

1. **Clone Repositori dari GitHub:**
   Jalankan perintah berikut di terminal pada folder kerja pilihan Anda di laptop baru (atau gunakan menu *Clone Repository* di GitHub Desktop):
   ```powershell
   git clone https://github.com/aslamemwa/EduExamm.git EduExam
   cd EduExam
   ```

2. **Periksa Status Git dan Commit Terakhir:**
   ```powershell
   git status
   git log -n 3 --oneline
   ```
   - Pastikan branch aktif adalah `main` dan berstatus `Your branch is up to date with 'origin/main'`.
   - Pastikan working tree bersih (`nothing to commit, working tree clean`).

3. **Periksa Kelengkapan 29 File Proyek & Dokumentasi:**
   Jalankan perintah PowerShell berikut di dalam folder `EduExam` untuk memverifikasi seluruh file ada dan tidak berukuran 0 byte:
   ```powershell
   Get-ChildItem -Recurse -File | Select-Object @{N='Path';E={$_.FullName.Substring((Get-Location).Path.Length+1)}}, Length | Format-Table -AutoSize
   ```
   Pastikan kelompok file berikut tersedia lengkap:
   - [ ] **Root (2 file):** `PROJECT_BASELINE.md` (31.455 B), `README.md`.
   - [ ] **Dokumen Serah-Terima di `docs/` (4 file):** `ANTIGRAVITY_MEMORY.md`, `ANTIGRAVITY_HANDOFF.md`, `ANTIGRAVITY_RESUME_PROMPT.md`, `ANTIGRAVITY_RESTORE_CHECKLIST.md`.
   - [ ] **Dokumen Spesifikasi Inti di `docs/` (9 file):** `PRD.md`, `APP_FLOW.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `API_CONTRACT.md`, `UI_UX_GUIDELINES.md`, `SECURITY.md`, `TESTING.md`, `DECISION_LOG.md`.
   - [ ] **Dokumen Wireframe & Laporan Progres di `docs/prototype/` (4 file):** `README.md`, `WEB_WIREFRAMES.md`, `ANDROID_WIREFRAMES.md`, `PROGRESS_REPORT.md`.
   - [ ] **Kode Prototipe Visual di `prototype/` (10 file):**
     - `prototype/index.html`
     - `prototype/assets/config.js`, `prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/assets/android.css`
     - `prototype/web/index.html`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`
     - `prototype/android/index.html`, `prototype/android/android.js`

---

## Bagian 4 — Cara Menjalankan dan Memverifikasi Prototipe di Laptop Baru

1. **Buka Hub Prototipe di Browser:**
   - Dari PowerShell di dalam folder `EduExam`, jalankan:
     ```powershell
     Start-Process "prototype\index.html"
     ```
     *(Atau klik ganda file `prototype/index.html` melalui File Explorer).*
2. **Verifikasi Modul Website Admin/Guru (`W01–W24`):**
   - Klik **Buka Prototipe Web (W01)** (`prototype/web/index.html`).
   - Pastikan bar hitam `KONTROL DEMO` muncul di bagian paling atas.
   - Klik **Masuk sebagai Admin (simulasi)** untuk masuk ke `W04 Ringkasan Operasional`, lalu coba ubah dropdown **Peran** menjadi `Guru` untuk melihat `W05 Ringkasan`.
   - Coba navigasi ke beberapa menu di sidebar (`Wadah Ujian`, `Bank Soal`, `Kontrol Akses Kelas Ujian`, `Pemeriksaan Jawaban`, `Remedial`, `Data Master`, `Pengaturan Operasional`).
3. **Verifikasi Modul Aplikasi Android Siswa (`A01–A16`):**
   - Kembali ke Hub dan klik **Buka Prototipe Android (A01)** (`prototype/android/index.html`).
   - Pastikan bingkai layar ponsel tampil di kiri dan panel `KONTROL DEMO` tampil di kanan.
   - Uji tombol loncat layar `A01` s.d. `A16` dan uji pemicu nama demo pada `A05` (*Siswa Contoh A*, *Siswa Kembar*, *Siswa Contoh Dikirim*, *Siswa Tidak Ada*).

---

## Bagian 5 — Urutan Membaca Dokumen Sebelum Memulai Percakapan Baru

Ketika membuka proyek di Antigravity pada laptop baru, urutan pembacaan dokumen yang wajib dilakukan oleh AI (dan dapat Anda tinjau) adalah:

1. [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) — Acuan utama yang tidak boleh dilanggar.
2. [`docs/ANTIGRAVITY_MEMORY.md`](ANTIGRAVITY_MEMORY.md) — Seluruh memori keputusan, konteks SDIT Al-Farih (Bima / `Asia/Makassar`), dan preferensi kolaborasi.
3. [`docs/ANTIGRAVITY_HANDOFF.md`](ANTIGRAVITY_HANDOFF.md) — Status faktual tahapan proyek dan daftar pekerjaan yang belum selesai.
4. [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md) — Temuan audit desain Tahap 3 dan rencana revisi visual `shadcn/ui`.
5. [`docs/DECISION_LOG.md`](DECISION_LOG.md) & [`docs/UI_UX_GUIDELINES.md`](UI_UX_GUIDELINES.md) — Detail keputusan `D-01..D-48`, `OQ-01..OQ-32`, dan aturan UI/UX.
6. Buka [`docs/ANTIGRAVITY_RESUME_PROMPT.md`](ANTIGRAVITY_RESUME_PROMPT.md), salin **Prompt A** (atau **Prompt B**), dan kirimkan ke chat Antigravity untuk melanjutkan pekerjaan dengan mulus.
