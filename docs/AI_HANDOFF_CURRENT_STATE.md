# AI HANDOFF — LAPORAN KONDISI TERKINI PROYEK EDUEXAM
**Dokumen Serah Terima Antar-Akun AI / Laporan Status Faktual Terverifikasi**

- **Tanggal & Waktu Pembaruan:** 2026-10-28 11:15 WITA (UTC+8)
- **Status Tahap Proyek:** **STAGE 3: REVISI & PENYEMPURNAAN FRONTEND PROTOTIPE** *(DILARANG MEMULAI STAGE 4)*
- **Sumber Kebenaran Mutlak:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) *(Ukuran: 31.455 byte, 0 diff — DILARANG DIUBAH)*
- **Dokumen Spesifikasi Inti:** [`docs/PRD.md`](PRD.md) *(Ukuran: 19.190 byte, 0 diff — DILARANG DIUBAH)*
- **Repositori GitHub:** `https://github.com/aslamemwa/EduExamm.git`
- **Branch Aktif:** `main`
- **Tujuan Dokumen:** Memberikan panduan serah terima yang akurat, mandiri, dan dapat langsung dibaca oleh asisten AI berikutnya yang melanjutkan pekerjaan di akun baru melalui GitHub tanpa mengulang analisis dari awal atau merusak pekerjaan yang sudah selesai.

---

## 1. Aturan Dasar & Batasan Proyek yang Tidak Boleh Dilanggar

1. **PROYEK MASIH STAGE 3:** Dilarang memulai Stage 4. Dilarang menulis skema database SQL produksi, migration, backend API (Express/NestJS/FastAPI), otentikasi server JWT, atau sinkronisasi produksi.
2. **ZERO DIFF PADA BASELINE & PRD:** File `PROJECT_BASELINE.md` dan `docs/PRD.md` adalah kontrak terkunci. Jangan memodifikasi satu karakter pun pada kedua dokumen tersebut.
3. **DILARANG MERESET / MENGHAPUS PERUBAHAN KERJA:** Seluruh perubahan di direktori `prototype/` adalah hasil implementasi teruji (249 pengujian lulus). Dilarang melakukan `git reset --hard`, `git checkout .`, `git clean -fd`, atau membuang modifikasi yang ada di working tree.
4. **PEMISAHAN IDENTITAS:** `appName` ("EduExam", fallback "EdUji") dan `schoolName` ("SDIT Al-Farih", zona waktu `Asia/Makassar` WITA) wajib dipisahkan di seluruh teks, komponen UI, notifikasi, dan ekspor.
5. **DOKUMENTASI WAJIB DIPERBARUI:** Setiap unit pekerjaan selesai wajib dicatat di `docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md`.

---

## 2. Klasifikasi Status Pekerjaan Faktual

### A. SUDAH DIVERIFIKASI (`TERVERIFIKASI` melalui Kode & Pengujian Browser Nyata)

Seluruh poin berikut telah diimplementasikan pada kode prototipe di direktori `prototype/` dan diverifikasi dengan suite pengujian otomatis (`prototype/tests/run-tests.ps1`) di Microsoft Edge Headless dengan hasil **249/249 LULUS (0 Gagal, 0 Tidak Dapat Diuji, 0 JavaScript Error)**:

1. **Panel Detail Siswa, Penilaian Biner Benar/Salah, Filter In-Place `Tampilkan`, & Modal Konfirmasi Publikasi (`#/monitoring`):**
   - Panel Detail Siswa (`#stuDetailOverlay` / `.stu-detail-panel`) terbuka saat tombol `Detail` diklik pada tab `Nilai dan hasil`.
   - Seluruh soal ketikan (isian singkat & esai) memiliki tombol **Benar** dan **Salah** langsung di bawah jawaban siswa (tanpa input angka / tombol Simpan nilai dan tanpa angka nomor soal di atas kartu), menggunakan identitas soal (`data-qid`), serta memperbarui `Nilai sementara` dan `Belum diperiksa: X soal` secara real-time tanpa menambah poin dua kali.
   - Pada tab `Nilai dan hasil` (`m.tab === "results"`), bagian indikator *Belum diperiksa* di atas tabel menampilkan `<N> siswa belum diperiksa · Masih ada jawaban yang perlu dinilai guru` beserta tombol **Tampilkan** (`A.showUngradedStudents(e.id, m.cls)`) yang menyaring baris tabel di tempat (`S.mon.onlyUngraded = true`) tanpa berpindah halaman, serta tombol **Tampilkan semua (`<total_siswa>`)** (`A.showAllStudents()`).
   - Saat guru menilai seluruh soal isian/esai seorang siswa hingga tuntas, angka `ungradedStudents` otomatis berkurang (`2` → `1` → `0`). Ketika `ungradedStudents === 0`, filter otomatis dimatikan (`m.onlyUngraded = false`), tombol **Tampilkan** menghilang, dan indikator menampilkan `0 siswa belum diperiksa · Semua jawaban telah diperiksa`.
   - **Peringatan Konfirmasi Modal Saat Publikasi Hasil (`A.pubExamNow`)**: ketika guru mengeklik tombol `Publikasi hasil` dan masih terdapat siswa yang belum diperiksa (`ungradedStudents > 0`), muncul dialog modal peringatan (`A.modal`) yang memberitahukan jumlah siswa belum diperiksa dan menanyakan apakah guru tetap ingin memublikasikan sekarang (`Batal` / `Ya, tetap publikasikan`). Jika seluruh siswa telah selesai diperiksa (`ungradedStudents === 0`), publikasi langsung dieksekusi tanpa dialog modal.
   - Konsistensi 3 status ujian (**`Belum dimulai`**, **`Sedang berlangsung`**, **`Selesai`**) dengan ikon SVG kecil (`lockClosed`, `clock`, `circleCheck`) diterapkan seragam pada Admin, Guru, dan Siswa (`A04`), terpisah dari status pengerjaan siswa individu (`Belum mulai`, `Sedang mengerjakan`, `Sudah dikirim`).
   - Dokumen laporan teknis lengkap: [`docs/STAGE_3_REVISION_GRADING_PANEL_REPORT.md`](STAGE_3_REVISION_GRADING_PANEL_REPORT.md).

2. **Dashboard Guru (`#/dashboard`, `W05`):**
   - Bagian *collapsible* `Perlu ditindaklanjuti` dan `Ujian saya` dimulai dalam keadaan tertutup (`collapsed` / `aria-expanded="false"`) saat halaman pertama dibuka.
   - `Ujian saya` difilter secara ketat hanya menampilkan ujian aktif (`OPEN`) milik Guru, dikelompokkan per Kelas (`Kelas 3A`, `Kelas 4A`, `Kelas 4B`, `Kelas 5A`, `Kelas 5B`).
   - Draf ujian (`DRAFT`) dan ujian mendatang (`NOT_OPEN`) dipindahkan ke halaman Ujian dan Soal (`#/exams`).
   - Anatomi kartu ujian 4 baris bersih per kelas (`.cls-grid > .cls-card`):
     - **Baris 1:** Tag netral kelas `.cls-tag-clean` di kiri + status akses kelas non-redundan `H.B.access` (`.st` ikon SVG + teks) di kanan.
     - **Baris 2:** Judul mata pelajaran heading `.cls-exam-t` (16px, font-weight 600) + subjudul tanggal/waktu `.cls-exam-sub` (misal `22 Okt 2026 · Dibuka hari ini 08.00`).
     - **Baris 3:** Progres `.cls-prog-box` (metrik `subm dari total siswa mengumpulkan` & `pct%` di atas, full-width progress bar `.pbar`, rincian `Sudah mengumpulkan: subm` & `Belum: notSubm` di bawah).
     - **Baris 4:** Tombol aksi kontekstual `.cls-exam-act` (`Pantau ujian`).

2. **Dashboard Admin (`#/dashboard`, `W04`):**
   - 5 bagian *collapsible* (`accSection`): `Perlu tindakan`, `Ujian yang sedang dibuka`, `Ujian yang belum dibuka`, `Akses ditutup`, dan `Ujian selesai`.
   - Seluruh 5 bagian dimulai tertutup (`collapsed` / `aria-expanded="false"`) saat pertama dibuka dan dapat dibuka/tutup secara mandiri.
   - Kartu ujian per kelas pada ke-4 bagian status ujian menggunakan anatomi 4 baris bersih yang sama dengan Dashboard Guru, termasuk penanganan kondisi ujian `NOT_OPEN` dengan 0 attempt (`Sudah disiapkan Guru · Belum ada siswa mengerjakan` + 0% progress bar netral).

3. **Navigasi, Breadcrumbs, & Indikator Operasional:**
   - Breadcrumb redundan pada halaman root sidebar (`#/dashboard`) disembunyikan (`trail.length <= 1`), sementara breadcrumb hierarkis pada sub-halaman (misal `Dashboard / Wadah Ujian / Buat Ujian Baru`) tetap dipertahankan.
   - Indikator kunci sesi operasional `16.00 WITA` disembunyikan pada navbar Guru dan tetap ditampilkan pada navbar Admin.

4. **Halaman Ujian dan Soal (`#/exams`, `W09`):**
   - Menggunakan tabel terstruktur (`examsTable`) dengan filter pencarian instan, filter kelas, dan filter status ujian.
   - Menampung draf ujian dan ujian mendatang tanpa membebani Dashboard Guru.

5. **Hasil, Penilaian, & Ekspor Dua File Excel Nyata (`#/publication`, `W17`):**
   - Menggunakan header natural (`Pilih Kelas`, `Pilih Ujian — Kelas X`) tanpa penomoran kaku (`1.`, `2.`).
   - Menyediakan 2 tombol aksi dan pratinjau ekspor Excel terpisah dengan pengunduhan nyata Blob CSV ber-BOM UTF-8 (`\uFEFF`) sesuai `PROJECT_BASELINE.md` §5.12:
     - **File 1:** Rekap nilai siswa (`Nama`, `Kelas`, `Pelajaran`, `Nilai`) via `#btnExpRekap`.
     - **File 2:** Rincian jawaban siswa (`Nama`, `No. soal`, `Jawaban siswa`, `Kunci`) via `#btnExpRincian`.
   - Tombol unduh langsung disematkan pada tab *Nilai dan hasil* halaman Guru di `#/monitoring`.

6. **Penyederhanaan Toolbar Konteks, Pembersihan Detail, & Isolasi Peran Pemantauan (`#/monitoring`):**
   - Menghapus blok ringkasan angka `.sum-strip` dan 4 kartu `.grad-summary-grid` yang redundan pada `#/monitoring`, sehingga detail ujian langsung menyajikan toolbar konteks `.ctx-panel` diikuti bar tab navigasi ujian.
   - Menghapus tab `Belum mulai (...)` dari bar tab detail ujian di `#/monitoring` baik untuk peran Guru maupun Admin, menyisakan tab operasional murni: `Sedang mengerjakan`, `Sudah mengirim`, `Perlu diperiksa` (bila terdapat soal manual), dan `Nilai dan hasil`.
   - Menyatukan toolbar `.ctx-panel` menjadi 1 baris di desktop dan 2 baris rapi di mobile (`<= 640px`): tombol `← Ganti ujian` + nama mata pelajaran heading `<b>${inferSubject(e)}</b>` + status `H.B.access` di kiri, dan kelompok aksi `.act-group` di kanan.
   - **Isolasi Peran Pemantauan Khusus Admin:**
     - Pada toolbar `.ctx-panel -> .act-group`, tombol untuk Admin **hanya menyisakan aksi operasional "Atur akses"** (tombol "Pengecualian terlambat" dan "Publikasi & Ekspor" dihapus).
     - Pada tab *Nilai dan hasil*, blok tombol publikasi/ekspor disembunyikan untuk Admin (murni memantau nilai siswa).
   - **Toolbar Konteks Detail Ujian Guru:**
     - Pada toolbar `.ctx-panel -> .act-group`, peran Guru kini **hanya menampilkan aksi operasional "Izin remedial" dan "Pengecualian terlambat"** (tombol "Publikasi & Ekspor" di samping pengecualian dihapus). Fitur publikasi dan ekspor tetap terpusat di tab *Nilai dan hasil* dan halaman `#/publication`.
   - **Penghapusan Tombol "← Ganti Kelas":** Dihapus sepenuhnya baik pada peran Guru maupun Admin di `#/monitoring` dan `#/exams/access`. Seluruh pergantian kelas dilakukan seragam langsung melalui bar `.chips Pilih Kelas` (`Kelas 3A` s.d. `Kelas 6B`).

7. **Kewenangan Pengecualian Terlambat (`W16`) & Izin Remedial (`W18`) pada Guru:**
   - Keputusan pengecualian jawaban terlambat sepenuhnya dialihkan kepada Guru (`A.excDecide`, `A.excDo`) tanpa persetujuan Admin; Admin berada pada mode lihat audit (`A.excView`).
   - Pemberian dan pencabutan izin remedial sepenuhnya berada di bawah kewenangan Guru (`A.rSave`, `A.gRevoke`).

8. **Editor Soal Rich-Text (`prototype/assets/rich.js`, `prototype/web/pages-3.js`):**
   - Format per rentang teks (*per-range formatting*): tebal, miring, garis bawah, dan kombinasi multi-format pada satu kalimat.
   - Input ukuran font langsung dalam piksel (`px`, rentang 8–72 px) yang langsung diterapkan tanpa tombol `Terapkan` dan tanpa preset kaku.
   - Ikon SVG gambar ringkas dengan tooltip `"Tambahkan gambar"` pada toolbar soal dan setiap opsi jawaban pilihan ganda.
   - Pengacakan deterministik soal dan pilihan jawaban (`Sim.arrange` dengan seed unik percobaan siswa) tanpa mengubah urutan asli di bank soal Guru.

9. **Prototipe Aplikasi Android Siswa (`prototype/android/android.js`, `prototype/assets/android.css`):**
   - Siswa SD Kelas 3–6 memilih kelas → rombel → ujian → mengetik nama bebas (didukung isolasi percobaan unik `att-...` sehingga nama sama tidak saling menimpa — `D-49`).
   - Tipografi ramah anak dengan keterbacaan tinggi.
   - 3 state proses eksplisit: `"Memuat ujian…"`, `"Menyimpan jawaban…"`, dan `"Menyinkronkan jawaban…"`.
   - Ikon segitiga peringatan SVG (`WARN_TRI`) dengan bahasa ramah anak.
   - Catatan teknis penguncian aplikasi OS Android (`OQ-17`).

10. **Redesign Halaman Login W01 (`#/login`, `W01` — Nucleus UI Split-Screen & Logo Baru EdUji):**
    - Split-screen kartu terpadu 440px + 460px (lebar maks 900px, border-radius 26px, bayangan halus).
    - **Panel kiri:** Nuansa editorial senja hangat (terracotta, espresso `#130B08`, aksen golden hour `#F59E0B`, daun zaitun `#4D5E3E`), logo baru EdUji (`.eduji-mark`), ilustrasi SVG ruang kerja guru `.login-svg`, kutipan inspiratif, dan nama sekolah dinamis `H.esc(S.schoolName)`.
    - **Panel kanan:** Form putih bersih Nucleus UI, field modern `.nucleus-field` dengan ring fokus indigo `#3221F5`, label `for="em"` & `for="pw"`, tombol primer Admin (`#3221F5`), tombol sekunder Guru, simulasi W02, lupa sandi OQ-07, dan 5 chips simulasi login state.
    - **Responsivitas:** Pada layar $\le 860\text{px}$, panel kiri disembunyikan secara anggun dan beralih ke form tunggal terpusat dengan **0 horizontal overflow** pada seluruh 8 ukuran viewport (`320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1366px`, `1440px`).

11. **Tata Letak & Responsivitas Multi-Viewport:**
    - Komponen bersama: `.ph-main`, `.ph-acts`, `.ses-card`, `.ctx-bar`, `.ctx-panel`, `.sum-strip`, `.act-group`, `.td-acts`, `.act-btns`, `.cls-acc-row`, `.f-search`, `.bulkbar`, dan `.tw[tabindex="0"]`.
    - Diuji pada 8 ukuran layar: `320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1366px`, dan `1440px`.
    - **Hasil: 0 horizontal document overflow di seluruh 8 ukuran layar.**
    - Kontras warna WCAG 2.1 Level AA: 17/17 kombinasi token warna lulus uji matematis (`>= 4.5:1`).

---

### B. BELUM DIVERIFIKASI / MENUNGGU PERSETUJUAN (`MENUNGGU PERSETUJUAN`)

1. **Peninjauan Visual Langsung Pemilik Produk:**
   - Evaluasi subjektif pemilik produk terhadap tampilan visual kartu 4 baris, toolbar konteks pemantauan, dan tata letak responsif di browser fisik.
2. **Keputusan Terbuka di `docs/DECISION_LOG.md`:**
   - `OQ-01`: Jam default kunci operasional (saat ini disimulasikan `16.00 WITA`).
   - `OQ-12` & `OQ-18`: Batasan wewenang publikasi hasil dan visualisasi hasil sementara di Android siswa.
   - `OQ-13`: Wewenang pengubahan data profil sekolah (`SchoolProfile`).
   - `OQ-17`: Pilihan pendekatan penguncian aplikasi Android (Lock Task Mode kustom vs aplikasi kiosk pihak ketiga).
   - `OQ-29`: Penelusuran resmi pendaftaran merek dagang `EduExam` di DJKI.
   - `OQ-31`: Penanganan lanjutan jika terdapat nama siswa identik dalam rombel yang sama di database produksi.

---

### C. BELUM DIKERJAKAN (`BELUM DIKERJAKAN` — Tahap 4 s.d. Tahap 9)

Item berikut **BELUM DIKERJAKAN** dan **DILARANG DIMULAI** sebelum Tahap 3 disetujui secara resmi:
1. **Tahap 4 (Spesifikasi Data Final & Kontrak API):** Skema DDL PostgreSQL, migration Prisma/Drizzle, kontrak OpenAPI 3.0 rinci.
2. **Tahap 5 (Backend & Database Produksi):** Server REST API, otentikasi JWT/Cookie session, hash argon2/bcrypt kata sandi guru, otorisasi RBAC nyata, logic transaction kumpul jawaban idempoten.
3. **Tahap 6 (Aplikasi Android Native Siswa):** Proyek Android Studio native Kotlin, Jetpack Compose / XML, Room database lokal untuk penyimpanan offline, WorkManager untuk sinkronisasi latar belakang, dan LockTask API.
4. **Tahap 7 (Website Produksi Admin/Guru):** Proyek Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui komponen nyata, integrasi API backend.
5. **Tahap 8 (Uji Beban & Keandalan):** Load test simulasi 200–500 siswa serentak, simulasi listrik/jaringan padam di lingkungan sekolah nyata.
6. **Tahap 9 (Deployment & Pelatihan):** Server hosting lokal/VPS, panduan teknis operasional untuk proktor dan guru SDIT Al-Farih.

---

## 3. Status Git Aktual & Alasan Retensi File Kode

### 3.1 Status Branch & Remote
- **Branch:** `main`
- **Remote URL:** `https://github.com/aslamemwa/EduExamm.git`
- **Commit Terakhir di Remote Sebelum Sesi Ini:** `d435795` (`feat(prototype): refine Stage 3 visual design per Medtech analytics UX reference and add completion recovery report`).
- **Commit Dokumentasi Sesi Ini (Lokal):** `68b945a` (`docs(handoff): add current state handoff, Stage 3 Prompt B/C audits, and update project state and worklog before account switch`).
- **Status Push Remote:** Siap di-push. Pada sesi non-interaktif agent, eksekusi push otomatis memerlukan interaksi browser/token Git Credential Manager (`terminal prompts disabled`). Pengguna dapat mengeksekusi `git push origin main` secara langsung di terminal utama untuk menyinkronkan commit `68b945a` ke GitHub.

### 3.2 File Dokumentasi yang Di-commit dan Di-push ke GitHub
File dokumentasi berikut di-stage dan di-commit ke branch `main`:
1. `docs/AI_HANDOFF_CURRENT_STATE.md` (Dokumen serah terima ini).
2. `docs/STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md` (Laporan lengkap Prompt C & uji responsif 7 viewport).
3. `docs/STAGE_3_PROMPT_B_FINAL_AUDIT.md` (Laporan audit Prompt B).
4. `docs/AI_STAGE3_IMPLEMENTATION_REPORT.md` (Laporan implementasi Prompt B).
5. `docs/AI_STAGE3_PREPARATION_REPORT.md` (Laporan persiapan Prompt A).
6. `docs/AI_PROJECT_STATE.md` (Diperbarui dengan metrik 182 pengujian & status terbaru).
7. `docs/AI_WORKLOG.md` (Diperbarui dengan catatan kerja terbaru).
8. `docs/prototype/PROGRESS_REPORT.md` (Diperbarui dengan ringkasan Section 11).

### 3.3 Status File Kode di Working Tree (`prototype/`)
File kode prototipe berikut saat ini berstatus **`modified`** di working tree lokal:
- `prototype/android/android.js`
- `prototype/assets/android.css`
- `prototype/assets/rich.js`
- `prototype/assets/web.css`
- `prototype/tests/stage3-tests.html`
- `prototype/web/pages-1.js`
- `prototype/web/pages-2.js`
- `prototype/web/pages-3.js`
- `prototype/web/web-core.js`

**Alasan Mengapa Kode Dipertahankan di Working Tree:**
Sesuai arahan pengguna ("Prioritas sekarang adalah mencatat kondisi proyek secara akurat dan menyimpan laporannya ke GitHub, bukan melanjutkan pengembangan fitur. Jika ada file kode yang sengaja belum di-commit, jelaskan alasannya di laporan. Jangan membuang atau me-reset perubahan kerja yang belum di-commit tanpa izin"), seluruh kode prototipe hasil implementasi Prompt B, Prompt C, revisi kartu 4 baris, dan penyederhanaan toolbar pemantauan **tetap utuh dan dipertahankan 100% pada working tree lokal** menunggu peninjauan/persetujuan commit kode oleh pemilik produk. Seluruh pengujian kode ini telah **100% LULUS (182/182)**.

---

## 4. Panduan Eksekusi untuk AI yang Melanjutkan di Akun Baru

Jika Anda adalah asisten AI yang baru saja menerima proyek ini di akun baru, ikuti urutan langkah berikut:

### Langkah 1: Verifikasi Integritas File Acuan
Jalankan di PowerShell:
```powershell
Set-Location "C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm"
git status
(Get-Item PROJECT_BASELINE.md).Length
(Get-Item docs/PRD.md).Length
```
- Pastikan ukuran `PROJECT_BASELINE.md` tepat **31.455 byte** dan `docs/PRD.md` tepat **19.190 byte** (0 diff).

### Langkah 2: Verifikasi Uji Otomatis
Jalankan pengujian headless untuk memastikan lingkungan berfungsi sempurna:
```powershell
powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
```
- Ekspektasi hasil: **`RINGKASAN: 182 pengujian | LULUS 182 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.

### Langkah 3: Pahami Ruang Lingkup Permintaan Pengguna
- Jika pengguna meminta **penyempurnaan lanjutan pada UI/UX prototipe Stage 3**, edit file di `prototype/` dengan tetap mematuhi `PROJECT_BASELINE.md` dan pastikan suite tes `prototype/tests/run-tests.ps1` tetap 100% lulus.
- Jika pengguna meminta **persetujuan / commit kode prototipe**, lakukan commit pada file `prototype/` dengan pesan yang jelas (misal: `feat(prototype): finalize Stage 3 Prompt B, Prompt C, and 4-row card anatomy`).
- Jika pengguna meminta **masuk ke Stage 4**, pastikan konfirmasi eksplisit dari pemilik telah diberikan sebelum menyentuh struktur backend/database.
- **Wajib:** Perbarui `docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md` di akhir giliran kerja Anda.
