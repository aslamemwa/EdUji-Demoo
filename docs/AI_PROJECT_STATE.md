# AI PROJECT STATE — MEMORI PROYEK BERKELANJUTAN EDUJI

**Pembaruan Terakhir:** 2026-10-31 23:35 WITA (UTC+8)
**Sumber Kebenaran Utama:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) *(DILARANG DIUBAH)*
**Repositori GitHub:** `https://github.com/aslamemwa/EduExamm` (branch `main`)
**Dokumen Pendukung Kronologis:** [`docs/AI_HANDOFF_CURRENT_STATE.md`](AI_HANDOFF_CURRENT_STATE.md) · [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) · [`docs/STAGE_3_REVISION_GRADING_PANEL_REPORT.md`](STAGE_3_REVISION_GRADING_PANEL_REPORT.md) · [`docs/STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md`](STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md) · [`docs/STAGE_3_PROMPT_B_FINAL_AUDIT.md`](STAGE_3_PROMPT_B_FINAL_AUDIT.md) · [`docs/AI_STAGE3_IMPLEMENTATION_REPORT.md`](AI_STAGE3_IMPLEMENTATION_REPORT.md) · [`docs/AI_STAGE3_PREPARATION_REPORT.md`](AI_STAGE3_PREPARATION_REPORT.md) · [`docs/AI_STAGE3_REVISION_REPORT.md`](AI_STAGE3_REVISION_REPORT.md) · [`docs/AI_STAGE3_REVISION_AUDIT.md`](AI_STAGE3_REVISION_AUDIT.md) · [`docs/AI_STAGE2_CJ_AUDIT_REPORT.md`](AI_STAGE2_CJ_AUDIT_REPORT.md) · [`docs/AI_CURRENT_STATE_AUDIT.md`](AI_CURRENT_STATE_AUDIT.md) · [`docs/DECISION_LOG.md`](DECISION_LOG.md) · [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md)

Dokumen ini adalah sumber ringkasan tunggal (*single source of truth* ringkasan kerja) yang selalu diperbarui setelah setiap unit pekerjaan selesai agar pemilik proyek, ChatGPT (melalui GitHub), maupun AI coding agent di perangkat mana pun dapat langsung memahami posisi faktual proyek tanpa membaca riwayat chat lama.

Legenda status verifikasi:
- `TERVERIFIKASI` — Telah diperiksa langsung pada file/kode/Git aktual di repositori.
- `DILAPORKAN TAPI BELUM DIVERIFIKASI` — Tercatat pada laporan/dokumen tetapi belum diuji secara langsung pada lingkungan nyata.
- `USULAN` — Rekomendasi teknis/desain yang belum dikunci sebagai aturan final.
- `MENUNGGU PERSETUJUAN` — Menunggu keputusan eksplisit pemilik proyek.
- `BELUM DIKERJAKAN` — Masuk dalam rencana tahapan proyek namun belum dimulai.

---

## 1. Identitas Proyek dan Tujuan Produk (`TERVERIFIKASI`)

- **`appName` (Nama Produk):** **`EdUji`** — nama aplikasi dan platform ujian resmi sesuai arahan pemilik proyek (`D-61`).
- **`schoolName` (Nama Sekolah Pengguna Awal):** **`SDIT Al-Farih`** di **Bima**, zona waktu **`Asia/Makassar` (WITA / UTC+8)** (`D-03`, `D-29`, `D-55`, `D-61`). Nilai nama sekolah memiliki nilai awal **`SDIT Al-Farih`** dan dapat diubah oleh Admin melalui Pengaturan Profil Sekolah di web Admin (`D-61` memperbarui `D-55`). Pengaturan zona waktu dikelola Admin dan disediakan wadah logo sekolah (`D-55`).
- **Aturan Pemisahan Identitas (`D-03`, `D-38`):** `appName` dan `schoolName` wajib dipisahkan di seluruh dokumentasi, komponen UI, notifikasi, dan kop ekspor Excel. Dilarang melakukan *hardcode* nama sekolah atau jam penguncian operasional ke komponen UI.
- **Kepemilikan Produk & IP:** EdUji adalah produk dan aset intelektual milik pengembang. Pembayaran penggunaan oleh sekolah tidak otomatis memindahkan kepemilikan produk atau *source code*.
- **Tujuan Produk (`PROJECT_BASELINE.md` §1–§2):** Membangun platform ujian digital sekolah tingkat SD yang terdiri dari Website Admin, Website Guru, Aplikasi Android Siswa, Backend/API Bersama, Database Pusat, dan Penyimpanan Berkas Pendukung (gambar soal).

---

## 2. Status Proyek Saat Ini dan Tahap Aktif (`TERVERIFIKASI`)

| Tahap (`PROJECT_BASELINE.md` §29) | Status Saat Ini | Ringkasan Faktual |
|---|---|---|
| **Tahap 1 — Validasi PRD & App Flow** | `TERVERIFIKASI` (Selesai) | Seluruh dokumen spesifikasi inti (`PRD.md`, `APP_FLOW.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `API_CONTRACT.md`, `SECURITY.md`, `TESTING.md`, `DECISION_LOG.md`) tersedia lengkap dan selaras dengan `D-01` s.d. `D-48`. |
| **Tahap 2 — Sitemap, Eksplorasi Visual, & Design System Awal** | `TERVERIFIKASI` (Selesai sebagai baseline awal Tahap 3) | Sitemap `W01–W24` & `A01–A16`, matriks evaluasi akses 4 variabel, penanganan 3 kondisi identitas siswa, dan spesifikasi awal Design System telah terdokumentasi di `docs/UI_UX_GUIDELINES.md` (`D-44`..`D-48`). |
| **Tahap 3 — Prototipe UI/UX dan Validasi Alur** | `TERVERIFIKASI` (Selesai & Disetujui Pemilik — `D-56`) | Prototipe HTML/CSS/JS di `prototype/` telah merampungkan seluruh revisi Stage 3 (282/282 pengujian otomatis lulus 100%, 0 gagal, 0 JS error). Disetujui pemilik proyek sebagai baseline awal Stage 4 (`D-56`). |
| **Tahap 4 — Struktur Proyek, Model Data Final, Kontrak API** | **TAHAP AKTIF — STAGE 4.0 SELESAI PENUH (HASIL AUDIT FINAL: SIAP MENUTUP STAGE 4.0 & MEMULAI ST4-01)** | Perancangan arsitektur sistem produksi Stage 4.0 telah selesai didokumentasikan, diverifikasi, dan diaudit menyeluruh di `docs/architecture/` (10 dokumen lengkap: arsitektur sistem, model data 17 entitas + tabel idempotensi, kontrak REST API, keamanan/offline-first, rekonsiliasi keputusan terbuka, readiness report, serta laporan audit komprehensif). Tahap ini murni analisis dan dokumentasi; belum ada kode produksi, migration, database, atau Android native. |
| **Tahap 5 s.d. Tahap 9 — Frontend, Backend, Android, Uji Beban, Deployment** | `BELUM DIKERJAKAN` | Belum ada kode Next.js, Node.js/Express, database PostgreSQL, maupun proyek Android native Kotlin di repositori. |

---

## 3. Ringkasan Fitur dan Batasan MVP (`TERVERIFIKASI`)

### 3.1 Cakupan MVP per Peran
- **Admin (Berakun Individual — Wewenang Administratif, Bukan Akademik `D-50`):** Mengelola data guru (tambah, reset, nonaktifkan, serta melihat/mengarsipkan/menghapus riwayat guru nonaktif `D-52`); mengelola kelas dan nama siswa via website (tambah, hapus secara kondisional per `D-62` [*hard delete* jika 0 riwayat attempt, *soft delete*/deaktivasi jika ada riwayat ujian], ubah kelas, salin roster antar-kelas misal 5A ke 6A); mengatur akses operasional ujian (buka/tutup akses kelas `ExamClassAccess`); mengatur sesi operasional sekolah & profil sekolah (`D-55`, `D-61`); serta melihat AuditLog dan memantau peristiwa keamanan (`SecurityEvent`). Admin dilarang menyunting nilai akademik.
- **Guru (Berakun Individual — Wewenang Akademik & Penilaian Penuh `D-50`):** Membuat dan mengunggah soal (PG, B/S, Isian Singkat, Esai); menyiapkan ujian; mengarsipkan atau menghapus ujian milik sendiri (`D-53`); memantau pengerjaan ujian; memeriksa seluruh jawaban siswa; mengoreksi dan mengubah nilai; memutuskan penerimaan jawaban terlambat langsung di modul Guru (`D-50`); menetapkan nilai akhir; mengelola remedial (`RemedialGrant`); mempublikasikan hasil ujian; dan mengunduh berkas ekspor nilai Excel.
- **Siswa SD Kelas 3â€“6 (Aplikasi Android Tanpa Akun Mandiri `D-04`, `D-58`):** Siswa memiliki SATU ID permanen (`student_id VARCHAR(50) UNIQUE NOT NULL`) yang dibuat/ditetapkan Admin. Siswa memilih Kelas $\rightarrow$ memilih Nama dari daftar kelas $\rightarrow$ memasukkan 1 ID permanen untuk verifikasi tuple `(class_id, student_id, full_name)`. Dua siswa bernama sama dibedakan semata-mata oleh ID permanen ini. Siswa mengerjakan ujian dengan penyimpanan lokal instan (Room/SQLite), sinkronisasi batch idempoten ke server, konfirmasi resmi, serta melihat nilai sementara otomatis disertai jumlah butir belum diperiksa dan keterangan bahwa nilai dapat berubah (`D-54`).

### 3.2 Di Luar Cakupan MVP (Dilarang Ditambahkan Tanpa Izin — `D-21`, `D-44`, `D-45`)
- Akun atau kata sandi individual siswa, PIN, QR code, atau nomor absensi siswa.
- Fitur absensi kehadiran sekolah tersendiri (modul pemantauan hanya memantau status `ExamAttempt`).
- Kalender jadwal pelajaran sekolah.
- Timer durasi hitung mundur pengerjaan per siswa.
- Push notification untuk siswa.
- Jaminan pemblokiran seluruh aplikasi Android lain.
- Penilaian esai atau kesetaraan semantik jawaban singkat menggunakan AI.

---

## 4. Arsitektur: Keputusan Final vs Kandidat (`TERVERIFIKASI` & `USULAN`)

- **Sudah Diputuskan (`TERVERIFIKASI` — `D-01`, `D-02`, `D-10`, `D-18`, `D-23`, `D-24`, `D-37`):**
  - 6 komponen: Website Admin, Website Guru, Android Siswa, Backend/API Bersama, Database Pusat, Penyimpanan Berkas Pendukung.
  - Backend adalah otoritas tunggal aturan bisnis dan waktu resmi (disimpan dalam UTC, dievaluasi terhadap zona waktu sekolah `Asia/Makassar`). Jam perangkat klien tidak pernah menjadi otoritas.
  - Satu model/service soal untuk alur Bank Soal maupun pembuatan wadah ujian (`D-17`).
  - Gambar soal disimpan di penyimpanan berkas; database hanya menyimpan referensi (`Question.attachment_ref`, sedangkan entitas `FileAsset` ditunda untuk MVP, `D-37`).
  - Seluruh perubahan skema database wajib melalui migration berurutan; seed dev terpisah dari produksi (`D-23`).
- **Masih Berstatus Kandidat / Rekomendasi (`USULAN` — `R-01` s.d. `R-13`, `OQ-19`, `OQ-23`):**
  - Struktur monorepo (`apps/web`, `apps/android`, `services/api`, `packages/contracts`, `database/`, `docs/` — `R-01`).
  - Stack teknologi (`R-13`): Next.js (Web), Node.js/Express (API), PostgreSQL (Database), Android Kotlin + Jetpack Compose + Room/SQLite.
  - Kandidat UUID untuk Primary Key (`R-03` / `OQ-23`) dan OpenAPI untuk dokumentasi kontrak API.
  - Pilihan hosting, penyimpanan berkas produksi, dan enkripsi lokal Android (`OQ-19` — masih terbuka sampai uji beban 10–300 VU).

---
- **Pemisahan Komputer Pengembangan vs Server Produksi (`D-57`):**
  - ThinkPad T480 (Core i5-8350U, RAM 8GB, NVMe SSD) hanyalah development workstation sementara untuk penulisan kode, prototype, dan pengujian. ThinkPad BUKAN server produksi.
  - Spesifikasi server produksi BELUM DITENTUKAN dan akan dipilih tersendiri mempertimbangkan kebutuhan sekolah, target uji beban 300 VU, biaya (mandiri Rp0), dan kemudahan pemeliharaan.
  - Tolak ukur 300 pengguna bersamaan adalah benchmark pengujian beban k6, bukan jaminan hardware ThinkPad T480.
  - Portabilitas Zero-Rebuild: tidak ada penulisan ulang kode aplikasi saat berpindah server. Persiapan runtime, `.env`, migrasi DDL, `BASE_URL` Android, dan penyimpanan berkas tetap wajib di server target.
  - Keamanan akun produksi: zero default password (inisialisasi via `npm run init-admin`).
  - Backup & restore PostgreSQL presisi: custom `-Fc` dengan `pg_restore`, atau `.sql.gz` dengan `psql`.

## 5. Keputusan Penting yang Sudah Final (`D-01` s.d. `D-58` â€” `TERVERIFIKASI`)

1. **Pemisahan `Exam` dan `ExamClassAccess` (`D-30`, `D-39`, `D-40`):** `Exam` menyimpan metadata dan konfigurasi soal; status operasional utama berada pada `ExamClassAccess` per kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`). Guru membuat wadah ujian (`NOT_OPEN`); hanya Admin yang membuka akses operasional.
2. **Evaluasi Akses 4 Variabel (`D-46`):** Status `ExamClassAccess = OPEN` saja tidak pernah cukup untuk mengizinkan siswa mulai ujian. Backend wajib mengevaluasi kombinasi: `ExamClassAccess`, `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`.
3. **Penguncian Operasional Global (`D-07`, `D-28`, `D-43`):** Satu jam penguncian global (contoh visual: `16.00 WITA`) mencegah mulai ujian baru setelah batas waktu, tetapi **tidak otomatis memutus percobaan yang sedang berlangsung (`IN_PROGRESS`)** dan tidak mengubah status menjadi `COMPLETED`.
4. **Pelestarian Jawaban Lokal & Alur Pengecualian (`D-13`, `D-31`, `D-33`, `D-34`, `D-35`):** Jawaban lokal di Android tidak pernah dihapus saat sinyal putus, akses ditutup, atau jam kunci tiba. Bila server gagal memvalidasi, tolak mulai ujian baru tetapi pertahankan jawaban lokal siswa yang sedang mengerjakan. Jawaban terlambat tetap disimpan dan ditandai; pengecualian diajukan Guru per `ExamAttempt` (`AnswerExceptionRequest`) dan diputuskan Admin dengan alasan wajib & `AuditLog`.
5. **Pencocokan Nama Siswa Tanpa Pilih Diam-Diam (`D-36`, `D-41`, `D-45`):** Ketikan nama siswa dicocokkan ke roster `Student` Admin. Dilarang membuat record `Student` otomatis dari ketikan bebas dan dilarang memilih identitas secara diam-diam saat terjadi nama ganda di kelas yang sama. UI wajib menampilkan 3 kondisi eksplisit: `STUDENT_NOT_FOUND`, `STUDENT_NAME_AMBIGUOUS`, dan `ATTEMPT_ALREADY_USED`.
6. **Aturan Remedial (`D-11`, `D-12`, `D-42`):** 1 izin (`RemedialGrant`) = 1 siswa roster + 1 ujian + 1 percobaan tambahan (record `ExamAttempt` baru tanpa menimpa percobaan lama). Opsi luar jam nonaktif secara default. Masa berlaku mendukung *sampai akhir hari sekolah* atau *tanggal/jam dipilih*. Dapat dicabut sebelum digunakan (`REVOKED`).
7. **Pemisahan 5 Sumbu Status (`D-15`, `D-48`) & 3 Komponen Nilai (`D-47`):**
   - Sumbu 1 — Akses Kelas Ujian (`ExamClassAccess`): `Belum Dibuka` (`NOT_OPEN`), `Sedang Dibuka` (`OPEN`), `Akses Ditutup` (`ACCESS_CLOSED`), `Selesai` (`COMPLETED`).
   - Sumbu 2 — Sesi Operasional (`OperationalSession`): `Sesi Operasional Aktif` (`OPEN`), `Sesi Terkunci Otomatis` (`LOCKED_AUTO`), `Sesi Ditutup Manual` (`LOCKED_MANUAL`).
   - Sumbu 3 — Percobaan Ujian (`ExamAttempt`): `Belum Mulai` (`NONE`), `Sedang Mengerjakan` (`IN_PROGRESS`), `Sudah Dikirim` (`SUBMITTED`).
   - Sumbu 4 — Penilaian & Hasil: `Nilai Sementara Otomatis` (`provisional_score`), `Perlu Diperiksa` (`NEEDS_REVIEW`), `Nilai Akhir` (`final_score`), `Hasil Dipublikasikan`.
   - Sumbu 5 — Sinkronisasi Jawaban Android: `Tersimpan di Perangkat` (`LOCAL_ONLY`), `Menyinkronkan…` (`SYNCING`), `Tersinkron ke Server` (`SYNCED`), `Belum Terkirim` (`SYNC_FAILED`).

---

## 6. Keputusan Terbuka yang Membutuhkan Persetujuan Pemilik (`MENUNGGU PERSETUJUAN`)

Seluruh item berikut berstatus `[TERBUKA]` di [`docs/DECISION_LOG.md`](DECISION_LOG.md) dan **dilarang dikunci secara sepihak**:
- **`OQ-01`:** Nilai default final jam penguncian operasional sekolah (`16.00 WITA` saat ini hanya contoh visual sementara).
- **`OQ-12` & `OQ-18`:** Siapa yang berwenang memublikasikan hasil ujian (Guru, Admin, atau keduanya), apakah nilai sementara otomatis (`provisional_score`) boleh dipublikasikan sebelum pemeriksaan esai/`NEEDS_REVIEW` selesai, batas edit wadah ujian setelah ujian dibuka/berjalan, serta batas kewenangan koreksi nilai yang sudah final.
- **`OQ-31`:** Mekanisme spesifik penyelesaian nama siswa ganda pada roster kelas yang sama (tanpa memaksakan `full_name` unik secara sepihak dan tanpa menambah nomor absen/PIN/QR).
- **`OQ-07`:** Konfirmasi angka timeout sesi login (`10 jam` idle, `7 hari` absolut — saat ini masih `[REKOMENDASI]` pada `R-07`).
- **`OQ-13`:** Apakah peran selain Admin boleh mengubah `SchoolProfile` (default saat ini hanya Admin).
- **`OQ-15`:** Aturan rinci normalisasi dan toleransi variasi ketikan pada penilaian jawaban singkat.
- **`OQ-16`:** Apakah ada pembukaan ujian otomatis terjadwal (default MVP tidak ada).
- **`OQ-17`:** Mekanisme teknis deteksi perpindahan aplikasi di Android.
- **`OQ-19` & `OQ-20`:** Pilihan hosting, penyimpanan berkas, enkripsi lokal Android, ambang batas performa, dan strategi backup.
- **`OQ-22`..`OQ-28`:** Retensi data (`OQ-22`), jenis ID final (`OQ-23`), aturan arsip/hapus data master (`OQ-24`), snapshot/versi soal yang sudah dipakai ujian (`OQ-25`), dokumen `DEPLOYMENT.md` (`OQ-26`), perlindungan endpoint siswa tanpa akun (`OQ-27`), dan gaya pagination/filter API (`OQ-28`).
- **`OQ-29`:** Pemeriksaan resmi merek `EduExam` / `EdUji` di DJKI/PDKI.

---

## 7. Preferensi Desain Lengkap Pemilik (`TERVERIFIKASI`)

### 7.1 Konsep Utama & Referensi Produk
- **Konsep Visual Website Admin/Guru:** **"Clean Slate & Calm Precision"**.
- **Referensi Produk SaaS:** **Supabase Studio**, **Vercel**, **Linear**, **Plain**, **Cal.com**, serta pola komponen **`shadcn/ui`** dan **Lucide Icons**.
- **Prinsip Utama:** Harus terasa seperti aplikasi SaaS profesional yang dirancang dengan sengaja untuk operasional ujian sekolah, bukan dashboard generik hasil generator AI.

### 7.2 Aturan Warna, Permukaan, dan Pengurangan Visual Noise
- Gunakan palet netral **Slate / Zinc** (`#09090B`, `#0F172A`, `#334155`, `#475569`, `#64748B`, `#E2E8F0`, `#F1F5F9`, `#F8FAFC`, `#FFFFFF`).
- **Wajib Dihindari:**
  - Warna kuning/amber yang terlalu dominan di seluruh halaman.
  - Border putus-putus kuning dekoratif (seperti `border-bottom: 3px dashed #FCD34D` pada `.demo` dan kotak `.open` kuning terang).
  - Bayangan tebal berlebihan, badge warna-warni mencolok dengan simbol Unicode kasar (`○`, `●`, `◐`, `■`, `◔`), dan *metric cards* angka besar yang tidak memiliki manfaat operasional langsung (seperti 4 kartu angka di Dashboard Guru `W05` v1).
- **Wajib Diterapkan:**
  - Permukaan bersih dengan batas tipis `1px solid #E2E8F0`, radius sudut terukur (`6px` untuk kontrol/badge/input, `8px` untuk panel/tabel, `10px`–`12px` untuk modal).
  - Badge status bergaya tenang (*subtle badge* / *outline badge* dengan indikator titik mikro / ikon vektor SVG Lucide yang presisi) yang tetap membedakan 5 sumbu status secara tegas.

### 7.3 Sistem Tipografi Wajib
- **Font Utama UI (`--font-sans`):** Utamakan **`Geist Sans`** (`"Geist"`, `"Geist Sans"`), dengan **`Inter`** (`"Inter"`) sebagai pasangan/alternatif langsung yang stabil, diikuti fallback sistem yang aman (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).
- **Font Angka & Kode (`--font-mono`):** **`Geist Mono`** / **`JetBrains Mono`**, fallback `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` dengan `font-variant-numeric: tabular-nums` wajib aktif pada seluruh skor, jam, nomor soal, dan jumlah percobaan.
- **Hierarki Tipografi Konsisten:**
  - **Judul Halaman (`h1`):** `18px`–`20px` (`1.125rem`–`1.25rem`), `font-weight: 600`, `line-height: 28px`, `letter-spacing: -0.02em`.
  - **Judul Bagian (`h2`):** `14px`–`15px` (`0.875rem`–`0.9375rem`), `font-weight: 600`, `line-height: 22px`, `letter-spacing: -0.01em`.
  - **Isi Tabel & Data Operasional (`td`, `body`):** `13.5px`–`14px`, `font-weight: 400`, `line-height: 20px`.
  - **Label Form (`label.f`):** `13px`, `font-weight: 500`, `line-height: 18px`, warna `#334155`.
  - **Header Tabel (`th`):** `12px`, `font-weight: 500`–`600`, `line-height: 16px`, warna `#475569`.
  - **Navigasi Sidebar:** `13.5px`, `font-weight: 500`, `line-height: 20px`.
  - **Badge / Status:** `12px`, `font-weight: 500`, `line-height: 16px`.
  - **Teks Sekunder & Helper (`.meta`, `.count`):** `12.5px`, `font-weight: 400`, `line-height: 18px`, warna `#526071` (`--text-muted` yang telah diverifikasi lulus kontras WCAG 2.1 AA di atas latar `#FFFFFF` = `6.42:1`, `#F8FAFC` = `6.14:1`, dan `#F1F5F9` = `5.86:1`).

### 7.4 Navigasi, Layout, dan Komponen
- **Struktur Menu Datar Berbeda per Peran:**
  - **Admin (5 menu datar):** `1. Dashboard`, `2. Kontrol Akses Ujian`, `3. Pemantauan dan Hasil Ujian`, `4. Data Sekolah`, `5. Pengaturan`. Admin tidak membuat/mengedit soal atau ujian.
  - **Guru (4 menu datar):** `1. Dashboard`, `2. Ujian dan Soal`, `3. Hasil dan Penilaian`, `4. Notifikasi`. Guru tidak mengelola akun Guru lain, data master sekolah, atau pembukaan akses ujian per kelas.
- **Sidebar Collapsible & Scroll Independen (Desktop & Mobile):**
  - Di desktop (`>=1024px`), sidebar mulai dalam keadaan ringkas (*icon-only*, lebar `60px`) setelah login dan dapat diperluas menjadi `264px` tanpa label terpotong.
  - Area scroll sidebar (`.side`) dan konten utama (`#main`) bekerja secara independen sehingga header dan sidebar tetap di tempatnya saat konten panjang di-scroll.
  - Di tablet dan HP (`<=1023px`), sidebar bekerja sebagai *slide-over drawer* yang tertutup secara default dan otomatis menutup saat memilih menu, mengklik backdrop, atau menekan `Escape`.
- **Komponen Status Natural Tanpa Kotak/Border:**
  - Di seluruh halaman Web, status menggunakan pola tunggal `[Ikon SVG Lucide] Teks status` (`.st`, `.st-ic`, `.st-tx`) tanpa latar warna atau border kotak (`0` `.badge`/`.pill` tersisa di Web), dengan tetap menjaga pemisahan tegas 5 sumbu status (`D-15`, `D-48`).
- **Header & Breadcrumb:**
  - Menampilkan posisi hierarki halaman secara dinamis (*Breadcrumb*, mis. `Home › Kontrol Akses Ujian`), identitas `appName` dan `schoolName` yang terpisah, indikator `OperationalSession`, lonceng notifikasi, dan menu akun.
- **Standar Komponen (`shadcn/ui` patterns):**
  - Varian tombol: `primary` (Slate-900), `secondary` (Slate-100), `outline` (putih dengan border `#E2E8F0`/`#CBD5E1`), `warning` (amber terkendali untuk aksi operasional seperti tutup akses sementara), `danger`/`destructive` (merah terkendali), dan `ghost` (aksi baris tabel).

---

## 8. Daftar File Utama Beserta Fungsinya (`TERVERIFIKASI`)

| Lokasi File | Fungsi Utama |
|---|---|
| [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) | Acuan utama PRD, App Flow, Engineering Standards, & UI/UX (31.455 B — **Jangan Diubah**). |
| [`README.md`](../README.md) | Pintu masuk repositori, ringkasan identitas `appName`/`schoolName`, aturan AI, dan tautan prototipe. |
| [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md) | **[UTAMA]** Ringkasan memori proyek berkelanjutan untuk ChatGPT (via GitHub) dan AI coding agent. |
| [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) | Catatan log pekerjaan kronologis terperinci beserta bukti file, pengujian, dan commit. |
| [`docs/AI_RECOVERY_REPORT.md`](AI_RECOVERY_REPORT.md) | Laporan audit pemulihan pasca-baterai habis (status faktual Misi A, Misi B, Git/GitHub, dan pengujian). |
| [`docs/DECISION_LOG.md`](DECISION_LOG.md) | Catatan resmi keputusan `D-01..D-48`, rekomendasi `R-01..R-13`, pertanyaan terbuka `OQ-01..OQ-32`, dan resolusi konflik `I-01..I-11`. |
| [`docs/PRD.md`](PRD.md) · [`APP_FLOW.md`](APP_FLOW.md) · [`ARCHITECTURE.md`](ARCHITECTURE.md) | Spesifikasi kebutuhan produk, alur peran & mesin status, serta arsitektur evaluasi 4 variabel & sinkronisasi offline. |
| [`docs/DATA_MODEL.md`](DATA_MODEL.md) · [`API_CONTRACT.md`](API_CONTRACT.md) | Definisi konseptual 17 entitas domain dan matriks kapabilitas kontrak API per peran. |
| [`docs/UI_UX_GUIDELINES.md`](UI_UX_GUIDELINES.md) · [`SECURITY.md`](SECURITY.md) · [`TESTING.md`](TESTING.md) | Pedoman sitemap & design system awal Tahap 3, model ancaman keamanan, dan matriks pengujian (termasuk uji beban 10–300 VU). |
| [`docs/ANTIGRAVITY_MEMORY.md`](ANTIGRAVITY_MEMORY.md) · [`ANTIGRAVITY_HANDOFF.md`](ANTIGRAVITY_HANDOFF.md) · [`ANTIGRAVITY_RESUME_PROMPT.md`](ANTIGRAVITY_RESUME_PROMPT.md) · [`ANTIGRAVITY_RESTORE_CHECKLIST.md`](ANTIGRAVITY_RESTORE_CHECKLIST.md) | Dokumen arsip serah-terima perpindahan dari laptop lama ke laptop baru (18 Oktober 2026). |
| [`docs/prototype/README.md`](prototype/README.md) · [`WEB_WIREFRAMES.md`](prototype/WEB_WIREFRAMES.md) · [`ANDROID_WIREFRAMES.md`](prototype/ANDROID_WIREFRAMES.md) · [`PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md) | Spesifikasi wireframe tekstual `W01–W24` & `A01–A16` serta laporan progres/audit desain Tahap 3. |
| [`prototype/index.html`](../prototype/index.html) · [`prototype/assets/config.js`](../prototype/assets/config.js) · [`tokens.css`](../prototype/assets/tokens.css) · [`web.css`](../prototype/assets/web.css) · [`android.css`](../prototype/assets/android.css) · [`rich.js`](../prototype/assets/rich.js) · [`sim-store.js`](../prototype/assets/sim-store.js) | Hub pembuka prototipe, konfigurasi dinamis `PROTO_CONFIG`, stylesheet prototipe Web & Android, editor rich-text per rentang teks, dan penyimpanan simulasi deterministik bersama. |
| [`prototype/web/index.html`](../prototype/web/index.html) · [`web-core.js`](../prototype/web/web-core.js) · [`pages-1.js`](../prototype/web/pages-1.js) · [`pages-2.js`](../prototype/web/pages-2.js) · [`pages-3.js`](../prototype/web/pages-3.js) | Aplikasi prototipe statis Website Admin/Guru (`W01–W24`) beserta modul alur kelas, accordion Dashboard Guru, pembuat ujian berurutan dengan rich-text & acak deterministik, kontrol akses massal, pemantauan & hasil terpadu, dan notifikasi. |
| [`prototype/android/index.html`](../prototype/android/index.html) · [`android.js`](../prototype/android/android.js) | Aplikasi simulasi visual layar Android Siswa (`A01–A16`) terintegrasi dengan `sim-store.js` dan `rich.js`. |
| [`prototype/tests/stage3-tests.html`](../prototype/tests/stage3-tests.html) · [`prototype/tests/run-tests.ps1`](../prototype/tests/run-tests.ps1) | Suite pengujian otomatis peramban nyata (167 pengujian Web & Android mencakup Misi A–N dan Revisi Terpadu Misi C–J) yang dijalankan melalui Microsoft Edge Headless + server HTTP lokal PowerShell. |

---

## 9. Pekerjaan yang Telah Selesai Beserta Bukti File atau Commit (`TERVERIFIKASI`)

1. **Spesifikasi Tahap 1 & Tahap 2 (`TERVERIFIKASI` — Commit `fde4b3e`):**
   - Seluruh 9 dokumen spesifikasi di `docs/` dan `README.md` telah selesai disusun dan diselaraskan dengan `PROJECT_BASELINE.md`.
2. **Wireframe Tekstual & Prototipe HTML Statis v1 (`TERVERIFIKASI` — Commit `fde4b3e`):**
   - `docs/prototype/WEB_WIREFRAMES.md`, `ANDROID_WIREFRAMES.md`, dan 11 file di `prototype/` mencakup seluruh halaman `W01–W24` dan layar `A01–A16`.
3. **Audit Desain Website Tahap 3 & Dokumen Serah-Terima Laptop Baru (`TERVERIFIKASI` — Commit `de48928`):**
   - Audit kelemahan visual prototipe Web v1 terdokumentasi di `docs/prototype/PROGRESS_REPORT.md` dan keempat dokumen serah-terima di `docs/ANTIGRAVITY_*.md`.
4. **Pemulihan Konteks (Misi 0) & Pembentukan Memori Proyek Berkelanjutan (Misi A) di Laptop Baru (`TERVERIFIKASI` — Commit Lokal `f882ceb`):**
   - Verifikasi keutuhan seluruh file di `c:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm`, audit kesesuaian kode prototipe terhadap `PROGRESS_REPORT.md`, serta pembuatan `docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md`.
5. **Implementasi Revisi UI/UX Prototipe Website Tahap 3 (Misi B — `TERVERIFIKASI` di Kode & Headless Browser, `MENUNGGU PERSETUJUAN` untuk Review Pemilik):**
   - Pembaruan sistem token tipografi & warna (`prototype/assets/tokens.css`), pembersihan *visual noise* & penataan ulang komponen bergaya SaaS modern (`prototype/assets/web.css`), penambahan ikon SVG Lucide inline + collapsible sidebar (desktop `248px` / `60px` icon-rail & mobile drawer) + collapsible accordion submenu (`.nav-group.is-open`) + breadcrumb dinamis (`prototype/web/web-core.js`), penghapusan 4 kartu statistik dekoratif pada Dashboard Guru `W05` serta penyelarasan seluruh halaman `W01–W24` (`prototype/web/pages-1.js`, `prototype/web/pages-2.js`, `prototype/web/index.html`, `prototype/index.html`).
   - Terverifikasi melalui:
     - Uji eksekusi runtime JScript pada **184 kombinasi rute–peran–state** (`23` rute mencakup `W01–W24` × `2` peran × `4` state) + **48 handler interaktif (`window.A.*`)** dengan **0 error**.
     - Uji eksekusi runtime JScript pada **16 layar Android (`A01–A16`)** dengan **0 error**.
     - Inspeksi visual nyata menggunakan tangkapan layar **Microsoft Edge Headless (`--headless=new --screenshot`)** pada resolusi desktop (`1366x768`) dan tablet (`768x900`), serta perbaikan 5 detail visual/responsif (eliminasi bentrokan class `.open` vs `.nav-group.is-open`, perbaikan border-color lembut `.badge`/`.pill`/`.note`, ukuran ikon SVG `.act-ic`, tata letak responsif `.demo` & `.hdr` pada `<1180px` dan `<900px`).
     - Verifikasi matematis rasio kontras warna **WCAG 2.1 Level AA (`>= 4.5:1`)** pada seluruh **17 pasangan teks/latar** di `tokens.css` (**17/17 LULUS**).
6. **Audit Pasca-Baterai Habis, Penyelesaian Misi Lanjutan, & Sinkronisasi Dokumen (`TERVERIFIKASI` — Commit `7194e01`):**
   - Pemeriksaan `git fsck --full`, keutuhan byte seluruh file (`NUL=False`), pembuatan `docs/AI_RECOVERY_REPORT.md`, serta penyelarasan `README.md` (status Tahap 3 & tautan memori AI) dan `docs/UI_UX_GUIDELINES.md` (perbaikan tautan relatif `../PROJECT_BASELINE.md`).
7. **Revisi Utama & Finalisasi Stage 3 UI/UX — Misi A s.d. N (`TERVERIFIKASI`):**
   - Implementasi pemisahan menu datar Admin (5 menu) vs Guru (4 menu), alur pembuatan ujian Guru berurutan tanpa kuota awal (`prototype/web/pages-3.js`), kontrol akses ujian per kelas oleh Admin (aksi individu & massal dengan konfirmasi dampak & pengecualian draf), penyatuan pemantauan & hasil berbasis kelas, komponen status `[Ikon SVG] Teks` tanpa latar/border (`0` `.badge`/`.pill` di Web), perbaikan sidebar ringkas `60px` ↔ diperluas `264px` & scroll independen (`prototype/assets/web.css`, `prototype/web/web-core.js`), polish layar Android siswa (`prototype/android/android.js`, `prototype/assets/android.css`), serta suite pengujian otomatis peramban nyata (`prototype/tests/stage3-tests.html`, `prototype/tests/run-tests.ps1`) yang lulus **141 dari 141 pengujian (`0 GAGAL`)** dan diverifikasi melalui 9 tangkapan layar nyata (`1366×768`, `768×900`, `390×844`, `1100×840`).

---

## 10. Pekerjaan yang Belum Selesai dan Langkah Berikutnya

1. **Persetujuan Akhir Pemilik Produk atas Stage 3 (`MENUNGGU PERSETUJUAN`):**
   - Seluruh revisi dan verifikasi otomatis Stage 3 (`141 LULUS / 0 GAGAL`) telah selesai. Pemilik produk dapat meninjau prototipe (`prototype/index.html`, `prototype/web/index.html`, `prototype/android/index.html`) dan memberikan persetujuan akhir Stage 3.
2. **Penomoran Keputusan UI Baru di `DECISION_LOG.md` Pasca-Persetujuan (`MENUNGGU PERSETUJUAN`):**
   - Menambahkan nomor `D-xx` resmi di `docs/DECISION_LOG.md` setelah pemilik menyetujui hasil akhir Tahap 3.
3. **Tahap 4 s.d. Tahap 9 (`BELUM DIKERJAKAN`):**
   - Dilarang dimulai sebelum Tahap 3 dinyatakan selesai dan disetujui oleh pemilik.

---

## 11. Masalah, Risiko, Konflik Dokumen, dan Hal yang Belum Terverifikasi

1. **Sinkronisasi Teks Status `README.md` & Tautan `UI_UX_GUIDELINES.md` (`TERVERIFIKASI — Sudah Diperbaiki`):**
   - Ketidaksinkronan teks status pada `README.md` baris 5 dan baris 66 serta path laptop lama pada `docs/UI_UX_GUIDELINES.md` baris 82 telah diperbaiki.
2. **Pencatatan Keputusan UI Tahap 3 (`TERVERIFIKASI`):**
   - Keputusan tata letak Tahap 3 (menu datar terpisah Admin 5 item vs Guru 4 item, alur kontrol akses & pemantauan berbasis kelas, pembuatan soal berurutan tanpa kuota awal, komponen status `[Ikon SVG] Teks`, halaman publikasi Varian P-2 di `W17`, penyembunyian jam penguncian di layar Android siswa, dan tombol "Kirim Ulang Sekarang" bersyarat `unsynced > 0`) sudah diterapkan di kode prototipe dan menunggu persetujuan pemilik sebelum diberi nomor `D-xx` baru di `docs/DECISION_LOG.md`.
3. **Keterbatasan Simulasi Prototipe Statis (`TERVERIFIKASI`):**
   - Seluruh state prototipe disimpan di memori peramban sementara (reset saat reload), sinkronisasi Android menggunakan pewaktu simulasi, dan pembatasan peran masih di level tampilan frontend (penegakan otorisasi nyata ada di backend Tahap 4+).
4. **Kontras Warna WCAG 2.1 AA (`TERVERIFIKASI — 17/17 Lulus`):**
   - Seluruh 17 kombinasi token warna teks dan latar belakang di `prototype/assets/tokens.css` telah diuji secara matematis dan memenuhi standar WCAG 2.1 Level AA (`>= 4.5:1`, rentang aktual `5.10:1` s.d. `19.90:1`).
5. **Pemeriksaan Merek Resmi DJKI/PDKI (`BELUM DIKERJAKAN` — `OQ-29`):**
   - Pemeriksaan merek resmi `EduExam` (dan cadangan `EdUji`) di pangkalan data DJKI/PDKI tetap berstatus pekerjaan terpisah di luar pengkodean prototipe.

---

## 12. Catatan Perubahan Terakhir

- **Waktu:** 2026-11-01 12:55 WITA (UTC+8)
- **Pekerjaan:**
   - **Standarisasi Nama Produk "EdUji", Redesain W20 (Pemisahan Hak Milik Aplikasi & Tata Letak Sesi Operasional), dan Penetapan D-61:**
     - **Standarisasi Nama Produk:** Pembakuan nama aplikasi secara resmi menjadi **EdUji** (E dan U kapital) pada seluruh UI web, wordmark login, header, judul dokumen HTML, serta konfigurasi produk (prototype/assets/config.js -> ppName: "EdUji").
     - **Pemisahan Wewenang Hak Milik:** Field dan label ppName (#sap) dihapus total dari halaman Admin **W20 — Pengaturan Operasional & Profil Sekolah (/settings)** karena konfigurasi aplikasi adalah hak milik sistem/pengembang dan bukan wewenang Admin sekolah.
     - **Redesain Form Profil Sekolah (W20):** Form Profil Sekolah difokuskan murni pada wewenang Admin: schoolName (input teks dapat diedit Admin), 	imezone (pilihan zona waktu), logo sekolah (unggah & hapus), serta tombol simpan profil.
     - **Penataan Terstruktur Sesi Operasional (W20):** Memisahkan visual secara tegas antara (a) Blok Pengaturan Jam Penguncian Otomatis (lockTime + Simpan Jam Penguncian) dan (b) Blok Tindakan Manual Darurat Sesi Operasional (Tutup Sesi untuk Seluruh Kelas varian warn + Buka Kembali Sesi).
     - **Pembersihan Mojibake & Polesan Responsif:** Menghilangkan seluruh karakter encoding rusak UTF-8 (â€”) pada teks W20; menambahkan styling CSS .settings-* dengan media query responsif untuk mode HP (<640px), tablet, dan PC tanpa overflow horizontal.
     - **Integritas Pengujian & Dokumen Acuan:**
       - 282/282 pengujian otomatis regresi Stage 3 LULUS (0 error, 0 gagal).
       - 62/62 skenario UAT browser otomatis LULUS (0 console error, 0 overflow horizontal).
       - PROJECT_BASELINE.md terlindungi mutlak: tepat 31.455 byte, 0 diff.
       - Dokumentasi diselaraskan: docs/DECISION_LOG.md (D-61), docs/prototype/WEB_WIREFRAMES.md, docs/UI_UX_GUIDELINES.md, docs/AI_WORKLOG.md.

### Perubahan Sebelumnya (2026-10-25)


- **Waktu:** `2026-10-25 22:20 WITA (UTC+8)`
- **Pekerjaan:**
   - **Penyelesaian Prompt B (A–H), Prompt C (Global Polish & Responsive 320px–1440px), Revisi Desain Kartu 4 Baris, & Penyederhanaan Toolbar Konteks Pemantauan (182/182 Pengujian LULUS):**
     - **Prompt B (A–H):** Dashboard Guru `Ujian saya` difilter hanya ujian aktif (`OPEN`), dikelompokkan per Kelas; breadcrumb disembunyikan di root dashboard (`trail.length <= 1`); indikator kunci sesi operasional `16.00 WITA` disembunyikan di navbar Guru; `/exams` disederhanakan dengan filter pencarian/kelas/status; `/publication` menyediakan 2 file Excel terpisah (File 1 Rekap Nilai & File 2 Rincian Jawaban); editor soal memakai input `px` langsung & ikon SVG gambar; Android siswa dilengkapi 3 state proses eksplisit (`Memuat ujian…`, `Menyimpan jawaban…`, `Menyinkronkan jawaban…`) & ikon segitiga SVG; `/login` dilengkapi ilustrasi vektor SVG.
     - **Prompt C (Polesan Tata Letak & Responsif):** Standarisasi komponen `.ph-main`, `.ph-acts`, `.ses-card`, `.ctx-bar`, `.ctx-panel`, `.sum-strip`, `.act-group`, `.td-acts`, `.act-btns`, `.cls-acc-row`, `.f-search`, `.bulkbar`, dan `.tw[tabindex="0"]`; 5 bagian collapsible pada Dashboard Admin (`adminTodo`, `adminOpen`, `adminNotOpen`, `adminClosed`, `adminDone`); uji multi-viewport pada 7 ukuran layar (`320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1440px`) dengan 0 horizontal overflow.
     - **Revisi Desain Kartu Ujian 4 Baris:** Anatomi kartu bersih pada `.cls-grid > .cls-card`: Baris 1: tag netral `.cls-tag-clean` + status `.st` SVG; Baris 2: nama mapel heading `.cls-exam-t` (16px font-weight 600) + subjudul tanggal/waktu `.cls-exam-sub`; Baris 3: `.cls-prog-box` (metrik subm/total & pct + full-width `.pbar` + rincian Sudah/Belum mengumpulkan, atau kondisi B untuk `NOT_OPEN` dengan 0 attempt); Baris 4: tombol aksi kontekstual `.cls-exam-act`.
     - **Penyederhanaan Toolbar Konteks Pemantauan (`#/monitoring`):** Menghapus `.sum-strip` berulang pada `#/monitoring`; menyatukan toolbar `.ctx-panel` menjadi 1 baris di desktop dan 2 baris rapi di mobile: tombol `← Ganti ujian` + nama mapel `<b>${inferSubject(e)}</b>` + status `H.B.access` di kiri, dan kelompok aksi `.act-group` di kanan tanpa pengulangan teks kelas redundan.
     - **Eksekusi Pengujian Otomatis Headless:** `prototype/tests/run-tests.ps1` menghasilkan **182 pengujian: 182 LULUS, 0 GAGAL, 0 TIDAK DAPAT DIUJI** (0 JavaScript errors).
- **File Terdampak:**
  - `prototype/assets/web.css` *(diperbarui)*
  - `prototype/assets/android.css` *(diperbarui)*
  - `prototype/assets/rich.js` *(diperbarui)*
  - `prototype/web/web-core.js` *(diperbarui)*
  - `prototype/web/pages-1.js` *(diperbarui)*
  - `prototype/web/pages-2.js` *(diperbarui)*
  - `prototype/web/pages-3.js` *(diperbarui)*
  - `prototype/android/android.js` *(diperbarui)*
  - `prototype/tests/stage3-tests.html` *(diperbarui — 182 asersi)*
  - `docs/STAGE_3_PROMPT_B_FINAL_AUDIT.md` *(dibuat)*
  - `docs/STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md` *(dibuat)*
  - `docs/AI_STAGE3_IMPLEMENTATION_REPORT.md` *(dibuat)*
  - `docs/AI_STAGE3_PREPARATION_REPORT.md` *(dibuat)*
  - `docs/AI_HANDOFF_CURRENT_STATE.md` *(dibuat)*
  - `docs/prototype/PROGRESS_REPORT.md` *(diperbarui)*
  - `docs/AI_PROJECT_STATE.md` *(diperbarui)*
  - `docs/AI_WORKLOG.md` *(diperbarui)*
- **Hasil Pemeriksaan:**
  - `PROJECT_BASELINE.md` dipastikan tidak berubah sama sekali (`31.455 byte`, `0 diff`).
  - `docs/PRD.md` dipastikan tidak berubah sama sekali (`19.190 byte`, `0 diff`).
  - Suite uji otomatis `prototype/tests/run-tests.ps1` di Microsoft Edge Headless menghasilkan **`RINGKASAN: 182 pengujian | LULUS 182 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**.

---

## 13. Instruksi Pemulihan Cepat untuk AI / ChatGPT Berikutnya

Saat memulai sesi baru pada proyek EdUji:
1. Baca **[`docs/AI_HANDOFF_CURRENT_STATE.md`](AI_HANDOFF_CURRENT_STATE.md)** dan **`docs/AI_PROJECT_STATE.md`** ini terlebih dahulu untuk mengetahui posisi terakhir, klasifikasi status terverifikasi, keputusan final, keputusan terbuka, dan preferensi desain pemilik.
2. Baca **`docs/AI_WORKLOG.md`** untuk melihat riwayat pekerjaan dan commit terakhir.
3. Baca **`PROJECT_BASELINE.md`** dan **`docs/DECISION_LOG.md`** sebelum menyentuh kode atau dokumen spesifikasi.
4. Periksa `git status` dan `git log -n 3` di direktori kerja lokal.
5. **Jangan pernah mengubah `PROJECT_BASELINE.md` atau `docs/PRD.md`**, jangan mengarang keputusan berstatus `[TERBUKA]`, jangan melompat ke Tahap 4 / backend tanpa izin eksplisit pemilik, dan **wajib perbarui `docs/AI_PROJECT_STATE.md` serta `docs/AI_WORKLOG.md`** setiap selesai mengerjakan satu unit tugas.
