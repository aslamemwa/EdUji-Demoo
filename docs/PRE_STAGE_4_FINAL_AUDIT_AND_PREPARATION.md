# PRE-STAGE 4 — FINAL AUDIT, DECISION ALIGNMENT & STAGE 4 PREPARATION
**Platform Ujian Digital SDIT Al-Farih (`EduExam`)**  
*Tanggal Audit: 31 Oktober 2026 | Status Branch: `main` (`2ad5d9b`) | Test Suite: 249/249 Lulus (100%)*

---

> [!IMPORTANT]
> Dokumen ini disusun sebagai audit menyeluruh, penyelarasan keputusan, dan cetak biru teknis persiapan Stage 4 sebelum implementasi dimulai. Sesuai instruksi pemilik proyek, **tidak ada implementasi backend production, perubahan file repositori, atau Git push yang dilakukan sebelum laporan ini ditinjau dan disetujui secara eksplisit**.

---

## DAFTAR ISI
1. [A. Kondisi Aktual Stage 3](#a-kondisi-aktual-stage-3)
2. [B. Temuan Audit](#b-temuan-audit)
3. [C. Keputusan Pemilik Proyek yang Sudah Terkonfirmasi](#c-keputusan-pemilik-proyek-yang-sudah-terkonfirmasi)
4. [D. Pekerjaan Teknis Tanggung Jawab Antigravity (Cetak Biru Stage 4)](#d-pekerjaan-teknis-tanggung-jawab-antigravity-cetak-biru-stage-4)
   - [D.1 Data Model Khusus Ujian](#d1-data-model-khusus-ujian)
   - [D.2 Desain Database PostgreSQL](#d2-desain-database-postgresql)
   - [D.3 Kontrak API / OpenAPI 3.1 & Paginasi](#d3-kontrak-api--openapi-31--paginasi)
   - [D.4 Identitas & Keamanan Siswa Tanpa Akun](#d4-identitas--keamanan-siswa-tanpa-akun)
   - [D.5 Sinkronisasi Jawaban Offline-First](#d5-sinkronisasi-jawaban-offline-first)
   - [D.6 Snapshot Soal & Riwayat Jawaban](#d6-snapshot-soal--riwayat-jawaban)
   - [D.7 Arsitektur Frontend & Simulasi Android](#d7-arsitektur-frontend--simulasi-android)
   - [D.8 Infrastruktur Server Mandiri di Komputer Pemilik (Target Rp0 / 300 VU)](#d8-infrastruktur-server-mandiri-di-komputer-pemilik-target-rp0--300-vu)
5. [E. Pertanyaan Kebijakan yang Membutuhkan Persetujuan Pemilik Proyek](#e-pertanyaan-kebijakan-yang-membutuhkan-persetujuan-pemilik-proyek)
6. [F. Rencana Kerja Stage 4](#f-rencana-kerja-stage-4)
7. [G. Rekomendasi Kesiapan Masuk Stage 4](#g-rekomendasi-kesiapan-masuk-stage-4)

---

## A. Kondisi Aktual Stage 3

### A.1 Fitur yang Sudah Selesai dan Berjalan Solid di Prototipe
Berdasarkan audit langsung pada kode sumber [`prototype/`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype):
1. **Dashboard Admin & Guru Berakordion ([`pages-3.js#L219-L469`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L219-L469)):**
   - Admin Dashboard (`W04`): Memiliki 5 bagian lipat (`adminTodo`, `adminOpen`, `adminNotOpen`, `adminClosed`, `adminDone`) dengan kartu status sesi operasional (`OPEN` / `LOCKED_AUTO` / `LOCKED_MANUAL`).
   - Teacher Dashboard (`W05`): Memiliki 2 bagian lipat (`todo` dan `mine`) dengan pintasan cepat `+ Buat Ujian Baru`.
   - Seluruh akordion beroperasi dengan `aria-expanded` yang benar dan mengingat status buka/tutup selama sesi navigasi berlangsung.
2. **Pengelompokan Ujian per Kelas 4-Baris Seragam ([`pages-3.js#L283-L414`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L283-L414)):**
   - Menampilkan kartu `.cls-card.cls-exam` terstruktur: Baris 1 (Label Kelas + Status Akses), Baris 2 (Nama Mata Pelajaran + Tanggal/Waktu), Baris 3 (Bilah progres peserta), Baris 4 (Tombol aksi kontekstual).
   - Dropdown kelas `#monClsSelect` pada halaman Pemantauan (`#/monitoring`) dan pemilih kelas berbasis chip pada Kontrol Akses (`#/exams/access`).
3. **Pembuat Soal Mandiri (*Inline Builder*) 4 Tipe Soal ([`pages-3.js#L495-L704`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L495-L704)):**
   - Mendukung Pilihan Ganda (`pg`), Benar/Salah (`bs`), Isian Singkat (`js`), dan Esai (`es`).
   - Urutan soal dinamis (tambah, hapus dengan konfirmasi jika ada isi, pindah naik/turun).
   - Pengacakan soal dan opsi jawaban yang konsisten (*deterministic shuffle*) via [`Sim.arrange`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/sim-store.js#L33-L42).
   - Mode pratinjau siswa (*preview*) yang secara otomatis membuang kunci jawaban via [`Sim.stripKeys`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/sim-store.js#L43-L50).
4. **Format Teks Kaya & Lampiran Gambar ([`rich.js#L1-L155`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/rich.js#L1-L155)):**
   - Mendukung Bold, Italic, Underline, dan ukuran font kustom per-seleksi (`8–72px`).
   - Unggah gambar Base64 lokal (maksimal 800 KB) pada pokok soal dan opsi pilihan ganda.
   - Sanitasi HTML ketat berbasis daftar putih tag yang aman dari serangan XSS.
5. **Bobot Poin (`Poin`) & Tombol Wajib Diisi (`Wajib diisi`) ([`pages-3.js#L518-L527`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L518-L527)):**
   - Setiap butir soal memiliki bobot poin tersimpan dan toggle wajib diisi.
   - Divalidasi saat publikasi ujian (poin soal tidak boleh $\le 0$).
   - Di Android, soal wajib yang belum terisi ditandai secara visual dan memblokir pengiriman jawaban dengan pesan edukatif ramah anak.
6. **Panel Detail Pemeriksaan Siswa ([`#stuDetailOverlay`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L1098-L1212)):**
   - Modal layar penuh terfokus (`min(85vw, 1080px)`) dengan latar blur, penutupan via tombol `Escape`, dan penjagaan posisi *scroll* saat menilai.
   - Menampilkan pil nilai dinamis di header: `Nilai sementara: X / Total` serta indikator `Belum diperiksa: N soal` / `Semua soal sudah dinilai`.
7. **Penilaian Cepat Biner `Benar` / `Salah` ([`pages-3.js#L1049-L1096`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L1049-L1096)):**
   - Guru dapat langsung mengklik `Benar` (memberikan poin maksimal) atau `Salah` (0 poin) untuk soal isian singkat dan esai.
   - Skor sementara dan status pemeriksaan terhitung ulang seketika secara otomatis.
8. **Penyaring Dinamis `Tampilkan` Siswa Belum Diperiksa ([`pages-3.js#L862-L881`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L862-L881)):**
   - Memfilter tabel pemantauan secara *in-place* hanya untuk menampilkan siswa yang belum selesai diperiksa.
   - Jumlah siswa yang belum diperiksa berkurang secara langsung saat guru menilai di overlay, dan otomatis berganti menjadi `Semua jawaban telah diperiksa` saat mencapai 0.
9. **Peringatan Konfirmasi Publikasi Hasil ([`pages-3.js#L1230-L1248`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L1230-L1248)):**
   - Menampilkan modal konfirmasi dengan peringatan tegas apabila guru mempublikasikan ujian ketika masih ada siswa yang belum diperiksa (`ungradedStudents > 0`).
   - Apabila seluruh siswa sudah diperiksa (`ungradedStudents === 0`), publikasi berlangsung langsung tanpa memunculkan modal peringatan.
10. **Tampilan Responsif Tanpa Luapan Horizontal ([`web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css)):**
    - Teruji bebas *horizontal scroll* dari lebar layar `320px` (ponsel kecil) hingga `1440px` (desktop lebar).
    - Sidebar desktop bertransisi halus antara rel ikon `60px` dan panel penuh `264px`, serta bertransformasi menjadi laci *off-canvas* pada tablet/ponsel ($\le 1023\text{px}$).
11. **Simulasi Siswa Android ([`android.js#L1-L355`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/android.js)):**
    - Alur pengerjaan lengkap (layar `A01` hingga `A16`), pemilihan kelas, peta nomor soal `A08`, dialog konfirmasi keluar dan deteksi pergantian aplikasi dengan pesan ramah anak non-tuduhan.

---

### A.2 Fitur yang Belum Selesai / Kesenjangan Kode terhadap Keputusan Baru
1. **[Regresi Ekspor Nilai]** Tombol `Unduh Rincian Jawaban` hilang dari antarmuka Web; fungsi [`A.expRun`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js#L648-L711) saat ini hanya menghasilkan berkas mock `.csv` (UTF-8 BOM), bukan berkas dinamis `.xlsx` dari data siswa yang sebenarnya.
2. **[Kesenjangan Input Skor Parsial di Overlay]** Modal `#stuDetailOverlay` saat ini hanya menyediakan tombol biner `Benar`/`Salah`. Kotak input angka skor parsial (`0..max`) dan catatan koreksi guru hanya ada pada antarmuka antrean terpisah [`#/grading`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js#L433-L578).
3. **[Koreksi Jawaban Otomatis PG/BS]** Belum ada antarmuka bagi Guru untuk menganulir/mengoreksi nilai otomatis butir soal PG/BS apabila kunci jawaban dari guru ternyata keliru.
4. **[Teks Sisa Pengecualian Terlambat]** Dashboard Admin ([`pages-3.js#L348`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L348)) masih memuat teks *"1 pengajuan pengecualian jawaban terlambat menunggu keputusanmu"*, padahal wewenang pengecualian sudah 100% dialihkan ke Guru.
5. **[Alur Nilai Sementara di Android]** Pada aplikasi Android, layar hasil submit `A10` saat ini masih menggunakan teks statis kontrol simulasi (`H1/H2/H3`), belum menampilkan hitungan riil jumlah butir soal yang belum diperiksa guru beserta keterangan bahwa nilai masih dapat berubah.
6. **[Manajemen Siswa & Kelas oleh Admin]** Halaman [`#/master`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js#L772-L818) masih mengunci 8 kelas statis (`3A–6B`), tombol tambah/ubah siswa masih berupa *toast simulasi*, belum ada fitur memindahkan kelas siswa, belum ada fitur menyalin daftar siswa antar-kelas (misal `5A` $\rightarrow$ `6A`), dan penghapusan siswa belum terhubung dengan penghapusan riwayat ujian.
7. **[Arsip & Hapus Ujian oleh Guru]** Halaman daftar ujian Guru ([`pages-3.js#L421-L453`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L421-L453)) belum memiliki tombol aksi untuk mengarsipkan ujian lama secara terpisah dari penghapusan permanen.
8. **[Riwayat Guru Nonaktif]** Admin belum memiliki tampilan khusus untuk melihat riwayat ujian milik guru yang dinonaktifkan beserta opsi arsip/hapus riwayat terkait.
9. **[Pengaturan Profil Sekolah & Logo]** Halaman [`#/settings`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js#L831) masih mengizinkan Admin mengedit nama sekolah di sesi web (seharusnya tetap `SDIT Al-Farih`), belum memiliki slot/wadah logo sekolah, dan halaman login ([`pages-1.js#L112`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-1.js#L112)) masih menggunakan teks bawaan lama `EdUji`.

---

### A.3 Hasil Pengujian Aktual Test Suite
Pengujian otomatis dijalankan langsung pada repositori menggunakan Edge Headless:
```powershell
powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
```
**Hasil Aktual:**
- **Total Pengujian:** **249 pengujian**
- **LULUS (Passed):** **249 (100%)**
- **GAGAL (Failed):** **0**
- **TIDAK DAPAT DIUJI (N/A):** **0**
- **Kesalahan JavaScript (Errors):** **0**

#### Rekonsiliasi Perbedaan Angka Test Terdahulu (141 vs 167 vs 182 vs 228 vs 249):
Berdasarkan penelusuran riwayat commit dan log pengujian:
- **141 pengujian** (`commit 44c9c95`): Suite pengujian awal baseline Tahap 3 (M1–M5, G/K, H, J).
- **167 pengujian** (`commit 7af18e3`): Penambahan paket pengujian Tahap 2 Misi C–J (sanitasi teks kaya, pengacakan, rendering kartu).
- **180 $\rightarrow$ 182 pengujian** (`commit e6867af`): Penambahan verifikasi responsif multi-perangkat dan penataan kartu 4-baris (Prompt B/C).
- **210 pengujian** (`commit 9742482`): Penambahan pengujian Redesain Login Split-Screen `W01` dan isolasi menu Admin.
- **227 $\rightarrow$ 228 pengujian** (`commit 6be7061`): Penambahan pengujian panel penilaian siswa SD, poin per butir soal, dan `#stuDetailOverlay`.
- **245 pengujian** (`commit 23bc812`): Penambahan pengujian konsistensi status ujian SVG dan penyaring *in-place* `Tampilkan`.
- **249 pengujian (Aktif Saat Ini)** (`commit 7476b53`): Penambahan 4 asersi pengujian modal konfirmasi publikasi hasil ujian (`A.pubExamNow`).

---

### A.4 Kondisi Git dan Repository Aktual
Audit status repositori lokal terhadap remote GitHub ([`aslamemwa/EduExamm`](https://github.com/aslamemwa/EduExamm)):
- **Branch Aktif:** `main` (melacak `origin/main`).
- **Commit Lokal Terakhir:** `2ad5d9b55255ba3ab724b215e574178ed0d77714` (*"fix(prototype): remove redundant admin monitoring notice on results tab"*).
- **Commit Remote GitHub Terakhir:** `2ad5d9b55255ba3ab724b215e574178ed0d77714` (Sama persis).
- **Status Sinkronisasi:** `0 commit ahead, 0 commit behind` (Tersinkron penuh 100%).
- **Status Working Tree:** `nothing to commit, working tree clean` (Bersih, tidak ada berkas lokal yang tertinggal atau berceceran).
- **Integritas Dokumen Baseline:**
  - [`PROJECT_BASELINE.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/PROJECT_BASELINE.md): Ukuran `31,455` byte, **0 diff**.
  - [`docs/PRD.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/PRD.md): Ukuran `19,190` byte, **0 diff**.
- **Kesiapan Lingkungan Komputer Pemilik:**
  - `git.exe` (`C:\Program Files\Git\cmd\git.exe`): Terpasang dan kredensial GitHub terotentikasi.
  - `node.exe` / `npm`: **Belum ada di PATH** sistem (perlu diinstal untuk runtime Fastify Stage 4).
  - `psql.exe` / PostgreSQL: **Belum ada di PATH** sistem (perlu diinstal untuk database Stage 4).

---

## B. Temuan Audit

### B.1 Ketidaksesuaian Kode vs Dokumentasi
| Komponen / Masalah | Kode Prototipe Aktual | Klaim Dokumen Lama | Rekomendasi Penyelarasan Stage 4 |
|---|---|---|---|
| **Ekspor Nilai Rincian Jawaban** | Hanya ada 1 tombol di [`pages-3.js#L1346`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L1346) untuk rekap CSV. Tombol rincian tidak ada di antarmuka. | [`docs/AI_WORKLOG.md#L213`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_WORKLOG.md#L213) dan [`docs/AI_HANDOFF_CURRENT_STATE.md#L64`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_HANDOFF_CURRENT_STATE.md#L64) mencatat tombol `#btnExpRekap` dan `#btnExpRincian` tersedia. | Implementasikan generator berkas native Excel (`.xlsx`) di backend untuk Rekapitulasi Nilai dan Rincian Jawaban Siswa sesuai hak akses Guru. |
| **Input Nilai Parsial Angka di Overlay** | [`pages-3.js#L1151-L1156`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L1151-L1156) hanya memiliki tombol biner `Benar` dan `Salah`. | [`docs/AI_WORKLOG.md#L112`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_WORKLOG.md#L112) mengklaim overlay memiliki input angka parsial `0..max` via `A.saveStuQScore`. | Pada implementasi Stage 4/5, integrasikan input nilai fleksibel (`0` s.d. poin maksimal) pada kartu soal esai di panel koreksi cepat. |
| **Tab Pemantauan Hasil** | [`pages-3.js#L893-L900`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L893-L900) memiliki 3 tab: `Sedang mengerjakan`, `Sudah mengirim`, `Nilai dan hasil`. | [`docs/AI_HANDOFF_CURRENT_STATE.md#L71`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_HANDOFF_CURRENT_STATE.md#L71) mengklaim terdapat 4 tab termasuk tab `Perlu diperiksa`. | Tetap gunakan struktur 3 tab yang terbukti lebih rapi, di mana penyaringan siswa belum diperiksa dilakukan langsung via tombol filter `Tampilkan`. |
| **Pengecualian Jawaban Terlambat** | [`web-core.js#L164`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/web-core.js#L164) dan [`pages-3.js#L348`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js#L348) masih menampilkan teks pengajuan ke Admin. | Wewenang penilaian dan pengecualian teknis pengerjaan sudah 100% diputuskan di tangan Guru. | Hapus sisa teks Admin pada dashboard dan pusatkan penanganan kiriman terlambat langsung pada panel Guru. |
| **Kontras Warna `--text-muted`** | [`tokens.css#L27`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/tokens.css#L27) menggunakan nilai `#64748B` (rasio kontras 4.25:1). | [`docs/AI_PROJECT_STATE.md#L137`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_PROJECT_STATE.md#L137) mencatat `--text-muted` menggunakan `#526071` (kontras 5.86:1 WCAG AA). | Perbarui design tokens pada Stage 4/5 ke `#526071` agar memenuhi standar aksesibilitas WCAG AA secara konsisten. |

---

### B.2 Keputusan Lama yang Sudah Tidak Berlaku
Berikut adalah keputusan-keputusan pada dokumen arsip/lama yang **telah gugur** dan digantikan oleh keputusan resmi pemilik proyek:
1. **Penyuntingan Nama Sekolah (`D-03` / `OQ-13` di PRD & DATA_MODEL):**
   - *Kondisi Lama:* Nama sekolah dapat disunting oleh Admin melalui menu Pengaturan.
   - *Keputusan Baru:* Nama sekolah adalah **permanen `SDIT Al-Farih`** dan tidak perlu diubah oleh Admin. Admin hanya mengelola pengaturan zona waktu.
2. **Penghapusan Siswa & Retensi Riwayat (`DATA_MODEL.md §5` / `OQ-24`):**
   - *Kondisi Lama:* Siswa hanya boleh di-nonaktifkan (*soft-delete*) agar riwayat ujian tidak terputus.
   - *Keputusan Baru:* Jika Admin menghapus siswa, data dan riwayat ujian siswa tersebut **ikut dihapus secara konsisten (`ON DELETE CASCADE`)**. Tidak perlu menyimpan riwayat siswa yang sudah dihapus.
3. **Persetujuan Pengecualian Jawaban Terlambat (`D-35` di PRD & ARCHITECTURE):**
   - *Kondisi Lama:* Guru mengajukan pengecualian jawaban terlambat dan Admin yang menyetujui/menolak.
   - *Keputusan Baru:* **Admin tidak bertanggung jawab atas penilaian akademik**. Seluruh keputusan penerimaan jawaban dan koreksi nilai sepenuhnya menjadi hak Guru.
4. **Visibilitas Nilai Sementara (`OQ-12` & `OQ-18` di PRD & UI_UX):**
   - *Kondisi Lama:* Nilai ditahan hingga seluruh jawaban selesai diperiksa guru atau waktu pengumuman tiba.
   - *Keputusan Baru:* Siswa **boleh melihat nilai sementara** sebelum semua jawaban selesai diperiksa, asalkan disertai info jumlah soal yang belum dinilai dan keterangan bahwa nilai masih dapat berubah.
5. **Infrastruktur Cloud VPS (`OQ-19` di ARCHITECTURE):**
   - *Kondisi Lama:* Opsi cloud hosting eksternal dengan biaya sewa bulanan.
   - *Keputusan Baru:* Server diprioritaskan mandiri (*self-hosted*) menggunakan **komputer milik pemilik proyek dengan target biaya Rp0/bulan**.

---

## C. Keputusan Pemilik Proyek yang Sudah Terkonfirmasi

Seluruh poin berikut merupakan acuan mutlak untuk arsitektur Stage 4:
1. **Pemisahan Wewenang (RBAC):**
   - **Guru:** Membuat soal, menyiapkan ujian, memeriksa jawaban, mengoreksi nilai, menetapkan nilai akhir, serta mengarsipkan atau menghapus ujian milik sendiri. Admin dilarang menyunting nilai akademik.
   - **Admin:** Mengelola akun guru, mengelola kelas & siswa, mengatur jadwal sesi operasional, membuka/menutup akses ujian per kelas, serta mengelola pengaturan zona waktu dan logo sekolah.
2. **Pengelolaan Siswa & Kelas Sederhana:**
   - Dikelola 100% melalui web Admin (bukan lewat terminal database).
   - Fitur salin daftar nama siswa dari satu kelas ke kelas lain (misal dari `5A` ke `6A`) untuk mempermudah kenaikan kelas manual tanpa sistem promosi otomatis yang rumit.
   - Penghapusan siswa membersihkan seluruh riwayat ujian siswa tersebut tanpa menyisakan data yatim (*orphaned data*).
3. **Penanganan Guru Dinonaktifkan:**
   - Admin tetap dapat meninjau riwayat ujian dan penilaian guru yang dinonaktifkan.
   - Admin memiliki wewenang untuk mengarsipkan atau menghapus riwayat terkait.
4. **Siklus Hidup Ujian oleh Guru:**
   - Guru memiliki opsi **Mengarsipkan Ujian** (disembunyikan dari daftar aktif, tetapi nilai tetap tersimpan) atau **Menghapus Permanen**. Pengarsipan tidak disamakan dengan penghapusan permanen.
5. **Transparansi Nilai Siswa:**
   - Siswa dapat melihat nilai sementara dengan tampilan jelas: (a) Nilai sementara otomatis, (b) Jumlah soal yang belum diperiksa guru, (c) Keterangan bahwa nilai masih dapat berubah. Nilai akhir ditetapkan setelah guru menyelesaikan pemeriksaan.
6. **Profil Sekolah & Identitas:**
   - Nama institusi: **SDIT Al-Farih** (terkunci). Zona waktu: Default `Asia/Makassar` (WITA). Disediakan wadah khusus untuk logo sekolah. Identitas produk `EduExam` dipisahkan dengan jelas dari identitas sekolah.
7. **Persetujuan Prototipe Visual Stage 3:**
   - Desain visual Stage 3 disetujui sebagai baseline awal (tidak dibangun ulang dari nol). Pemisahan arsitektur antara token/styling dan logika integrasi API harus terjaga agar penyesuaian visual lanjutan dapat dilakukan dengan cepat.

---

## D. Pekerjaan Teknis Tanggung Jawab Antigravity (Cetak Biru Stage 4)

### D.1 Data Model Khusus Ujian
Dirancang ramping khusus untuk sistem ujian sekolah dasar (15 entitas utama) tanpa memuat entitas presensi harian, SPP/keuangan, atau buku induk sekolah:

```mermaid
erDiagram
    SCHOOL_PROFILE ||--o{ USERS : "memiliki"
    SCHOOL_PROFILE ||--o{ CLASS_GROUPS : "memiliki"
    CLASS_GROUPS ||--o{ STUDENTS : "memuat"
    USERS ||--o{ EXAMS : "dibuat oleh guru"
    USERS ||--o{ AUDIT_LOGS : "mencatat aksi"
    SUBJECTS ||--o{ EXAMS : "mata pelajaran"
    SUBJECTS ||--o{ QUESTIONS : "bank soal"
    EXAMS ||--o{ EXAM_QUESTIONS : "komposisi butir"
    QUESTIONS ||--o{ EXAM_QUESTIONS : "snapshot acuan"
    QUESTIONS ||--o{ QUESTION_OPTIONS : "pilihan PG"
    EXAMS ||--o{ EXAM_CLASS_ACCESS : "akses kelas"
    CLASS_GROUPS ||--o{ EXAM_CLASS_ACCESS : "diberi akses"
    EXAMS ||--o{ EXAM_ATTEMPTS : "dikerjakan dalam"
    STUDENTS ||--o{ EXAM_ATTEMPTS : "memulai percobaan"
    EXAM_ATTEMPTS ||--o{ ANSWERS : "berisi rincian"
    EXAM_ATTEMPTS ||--o{ SECURITY_EVENTS : "log fokus layar"
    EXAMS ||--o{ REMEDIAL_GRANTS : "izin remedial"
    STUDENTS ||--o{ REMEDIAL_GRANTS : "diberikan kepada"
```

---

### D.2 Desain Database PostgreSQL

#### A. Kebijakan Penghapusan & Pengarsipan Data
1. **Penghapusan Siswa (`students`):**
   - Menggunakan klausa `ON DELETE CASCADE` dari tabel `students` $\rightarrow$ `exam_attempts` $\rightarrow$ `answers`, `security_events`, `remedial_grants`.
   - Menjamin bahwa saat Admin menghapus seorang siswa, seluruh data nilai, lembar jawaban, dan riwayat siswa tersebut langsung terhapus bersih dari sistem sesuai keputusan pemilik proyek.
2. **Guru Dinonaktifkan (`users`):**
   - Guru tidak dihapus fisik, melainkan ditandai `is_active = FALSE` dan `deactivated_at = NOW()`.
   - Relasi ke ujian menggunakan `ON DELETE RESTRICT`. Riwayat ujian tetap utuh dan terbaca oleh Admin. Admin diberikan tombol aksi khusus untuk mengarsipkan ujian guru tersebut (`status = 'ARCHIVED'`) atau menghapusnya jika diperlukan.
3. **Ujian (`exams`):**
   - Memiliki kolom status `lifecycle_status` dengan nilai `DRAFT`, `READY`, `ARCHIVED`.
   - Tombol **Arsipkan** akan mengubah `lifecycle_status = 'ARCHIVED'`, menyembunyikannya dari dasbor ujian aktif namun mempertahankan seluruh lembar jawaban siswa.
   - Tombol **Hapus Permanen** mengeksekusi `DELETE FROM exams`, yang menghapus konfigurasi dan jawaban terkait setelah konfirmasi ganda oleh Guru.

#### B. Skema Tabel Inti (DDL Singkat)
```sql
-- Profil Sekolah & Pengaturan Aplikasi
CREATE TABLE school_profile (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_name VARCHAR(120) NOT NULL DEFAULT 'SDIT Al-Farih',
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Makassar',
    logo_path VARCHAR(255),
    is_operational_open BOOLEAN NOT NULL DEFAULT TRUE,
    operational_lock_time TIME NOT NULL DEFAULT '16:00:00',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pengguna Sistem (Admin & Guru)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'TEACHER')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    deactivated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Kelas & Roster Siswa
CREATE TABLE class_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(20) NOT NULL UNIQUE, -- Contoh: '3A', '3B', dst.
    grade_level SMALLINT NOT NULL CHECK (grade_level BETWEEN 1 AND 6),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- 1 ID Permanen Siswa
    class_id UUID NOT NULL REFERENCES class_groups(id) ON DELETE RESTRICT,
    full_name VARCHAR(120) NOT NULL,
    normalized_name VARCHAR(120) NOT NULL, -- Huruf kecil, spasi tunggal untuk pencarian
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_class_student_name UNIQUE (class_id, normalized_name)
);

-- Ujian & Komposisi Butir Soal
CREATE TABLE exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
    title VARCHAR(150) NOT NULL,
    duration_minutes SMALLINT NOT NULL CHECK (duration_minutes > 0),
    prep_status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (prep_status IN ('DRAFT', 'READY')),
    lifecycle_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (lifecycle_status IN ('ACTIVE', 'ARCHIVED')),
    shuffle_questions BOOLEAN NOT NULL DEFAULT TRUE,
    shuffle_options BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Snapshot Butir Soal Terkunci Saat Ujian Siap
CREATE TABLE exam_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    question_order INT NOT NULL,
    question_type VARCHAR(10) NOT NULL CHECK (question_type IN ('pg', 'bs', 'js', 'es')),
    points NUMERIC(5,2) NOT NULL CHECK (points > 0),
    is_required BOOLEAN NOT NULL DEFAULT TRUE,
    question_snapshot JSONB NOT NULL, -- Teks soal, opsi, kunci, rubrik tersimpan mandiri
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lembar Percobaan Siswa
CREATE TABLE exam_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE, -- Ikut terhapus jika siswa dihapus
    class_id UUID NOT NULL REFERENCES class_groups(id) ON DELETE CASCADE,
    attempt_status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS' 
        CHECK (attempt_status IN ('IN_PROGRESS', 'SUBMITTED', 'GRADED', 'LATE_SUBMITTED')),
    session_token_hash VARCHAR(64) NOT NULL,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMPTZ,
    provisional_score NUMERIC(5,2) DEFAULT 0,
    final_score NUMERIC(5,2),
    ungraded_count SMALLINT NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    CONSTRAINT uq_exam_student_attempt UNIQUE (exam_id, student_id)
);

-- Rincian Lembar Jawaban Siswa
CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attempt_id UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
    exam_question_id UUID NOT NULL REFERENCES exam_questions(id) ON DELETE CASCADE,
    student_answer_text TEXT,
    selected_option_id VARCHAR(50),
    client_revision INT NOT NULL DEFAULT 1,
    idempotency_key VARCHAR(64) NOT NULL,
    is_auto_graded BOOLEAN NOT NULL DEFAULT FALSE,
    awarded_points NUMERIC(5,2) DEFAULT 0,
    grading_status VARCHAR(20) NOT NULL DEFAULT 'UNGRADED' 
        CHECK (grading_status IN ('UNGRADED', 'AUTO_GRADED', 'MANUAL_GRADED')),
    teacher_notes TEXT,
    server_received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_attempt_question UNIQUE (attempt_id, exam_question_id)
);
```

#### C. Rencana File Migrasi Bernomor
1. `0001_init_school_and_auth.sql`: Profil sekolah, pengguna (Admin & Guru), tabel sesi token.
2. `0002_init_classes_and_students.sql`: Kelas, siswa, indeks pencarian nama, constraint unik nama per kelas.
3. `0003_init_questions_and_exams.sql`: Mata pelajaran, bank soal, ujian, tabel akses kelas per ujian.
4. `0004_init_exam_attempts_and_answers.sql`: Percobaan ujian siswa, lembar jawaban, indeks `attempt_id`.
5. `0005_init_remedials_and_security.sql`: Izin remedial, log kejadian keamanan fokus layar (*security events*), audit log.
6. `0006_indexes_and_triggers.sql`: Indeks komposit performa 300 VU, trigger pembaruan nilai sementara dan *timestamp*.

---

### D.3 Kontrak API / OpenAPI 3.1 & Paginasi
Arsitektur API RESTful berbasis Fastify dengan validasi schema JSON ketat dan otentikasi Bearer JWT / Session Cookie:

#### Ringkasan Endpoint Utama
- **Autentikasi & Profil:**
  - `POST /api/v1/auth/login`: Masuk Admin atau Guru.
  - `POST /api/v1/auth/logout`: Keluar dan cabut token sesi.
  - `GET /api/v1/school/profile`: Baca data profil sekolah, zona waktu, dan URL logo.
  - `PATCH /api/v1/school/profile` (Admin): Perbarui zona waktu & unggah berkas logo sekolah.
- **Admin - Manajemen Guru, Kelas, & Siswa:**
  - `GET/POST /api/v1/admin/teachers`: Kelola data akun guru.
  - `PATCH /api/v1/admin/teachers/:id/status`: Nonaktifkan guru.
  - `GET /api/v1/admin/teachers/:id/exams`: Lihat riwayat ujian guru nonaktif.
  - `POST /api/v1/admin/teachers/:id/archive-history`: Arsipkan riwayat ujian guru nonaktif.
  - `DELETE /api/v1/admin/teachers/:id/history`: Hapus riwayat ujian guru nonaktif.
  - `GET/POST/DELETE /api/v1/admin/classes`: Kelola daftar kelas.
  - `POST /api/v1/admin/classes/:sourceClassId/copy-roster`: Salin daftar siswa ke kelas tujuan (misal `5A` $\rightarrow$ `6A`).
  - `GET/POST/PATCH/DELETE /api/v1/admin/students`: Kelola data siswa (penghapusan mengeksekusi *cascade*).
  - `PATCH /api/v1/admin/exams/:examId/classes/:classId/access`: Buka/tutup akses ujian untuk kelas tertentu.
- **Guru - Ujian, Penilaian, & Hasil:**
  - `GET/POST/PATCH /api/v1/teacher/exams`: Kelola draft dan publikasikan ujian (`prep_status = READY`).
  - `POST /api/v1/teacher/exams/:id/archive`: Arsipkan ujian yang sudah selesai digunakan.
  - `DELETE /api/v1/teacher/exams/:id`: Hapus permanen ujian beserta seluruh lembar nilainya.
  - `GET /api/v1/teacher/exams/:id/monitoring`: Pemantauan peserta ujian (tiga kelompok: Sedang mengerjakan, Sudah mengirim, Nilai dan hasil).
  - `PUT /api/v1/teacher/attempts/:attemptId/answers/:questionId/score`: Nilai cepat biner (`Benar`/`Salah`) atau nilai parsial kustom beserta catatan guru.
  - `POST /api/v1/teacher/exams/:id/classes/:classId/publish`: Publikasikan hasil nilai ujian ke siswa.
  - `GET /api/v1/teacher/exams/:id/classes/:classId/export`: Unduh berkas native `.xlsx` (Rekapitulasi Nilai atau Rincian Jawaban).
- **Siswa Android (Tanpa Akun):**
  - `GET /api/v1/student/classes`: Daftar kelas aktif untuk pemilihan awal.
  - `GET /api/v1/student/classes/:classId/exams`: Daftar ujian aktif yang dibuka untuk kelas siswa.
  - `POST /api/v1/student/attempts/start`: Mulai ujian dengan mencocokkan nama ke daftar kelas $\rightarrow$ Menerbitkan `AttemptToken`.
  - `PUT /api/v1/student/attempts/sync`: Batch kirim jawaban dari penyimpanan lokal perangkat.
  - `POST /api/v1/student/attempts/submit`: Kirim lembar ujian selesai.
  - `GET /api/v1/student/attempts/:attemptId/result`: Ambil rincian nilai sementara / nilai akhir siswa.

#### Standar Paginasi & Penyaringan
Seluruh endpoint daftar data mendukung parameter standar:
- `page` (default 1) dan `limit` (default 20, maksimal 100).
- `classId`: Filter berdasarkan kelas tertentu.
- `status`: Filter berdasarkan status (`OPEN`, `CLOSED`, `UNGRADED`).
- `q`: Pencarian teks nama atau judul ujian.

---

### D.4 Identitas & Keamanan Siswa Tanpa Akun
1. **Satu ID Permanen Siswa Tanpa Akun Pengguna:**
   - Siswa tidak diberikan username dan password agar tidak ada kendala lupa kredensial pada anak sekolah dasar.
   - Database menyimpan satu ID permanen (`students.id` bertipe UUID) yang dikelola oleh Admin melalui daftar kelas.
2. **Alur Validasi Identitas Siswa:**
   - Siswa memilih Kelas $\rightarrow$ Siswa mengetik nama lengkap di aplikasi Android.
   - Server mencocokkan nama dengan data kelas (`normalized_name`).
   - Apabila terverifikasi, server menerbitkan **Attempt Session Token** bertanda tangan kriptografis HMAC-SHA256 yang mengikat secara permanen tuple:
     $$\text{Token} \rightarrow (\text{Attempt ID}, \text{Student ID}, \text{Exam ID}, \text{Class ID})$$
3. **Pencegahan Penyalahgunaan & Keamanan API:**
   - *Rate Limiting:* Maksimal 5 percobaan pencocokan nama per menit dari alamat IP perangkat yang sama.
   - *Token Expiry:* Token sesi kedaluwarsa otomatis sesuai durasi ujian ditambah toleransi sinkronisasi (15 menit).
   - Kunci jawaban soal dan rubrik esai **tidak pernah dikirimkan ke aplikasi Android** (soal dibersihkan melalui `question_snapshot` versi publik).

---

### D.5 Sinkronisasi Jawaban Offline-First
Dirancang untuk mencegah jawaban siswa hilang akibat koneksi Wi-Fi sekolah yang terputus:

```mermaid
flowchart TD
    A["Siswa Menjawab Soal di Android"] --> B["Simpan Instan ke SQLite / Room Lokal"]
    B --> C{"Koneksi Jaringan Tersedia?"}
    C -- "Tidak (Offline)" --> D["Tandai Status LOCAL_ONLY<br>Antrekan di WorkManager"]
    C -- "Ya (Online)" --> E["Kirim Batch HTTP PUT ke Server<br>(Payload: Idempotency Key + Revision)"]
    D --> F["Jaringan Kembali Pulih"]
    F --> E
    E --> G{"Konfirmasi Server 200 OK?"}
    G -- "Gagal / Timeout" --> H["Tandai SYNC_FAILED<br>Jadwalkan Retry Otomatis"]
    H --> E
    G -- "Sukses" --> I["Tandai SYNCED di Perangkat<br>Perbarui Nilai Sementara"]
```

1. **Prinsip *Local-First*:** Setiap kali siswa memilih jawaban atau mengetik teks esai, data langsung disimpan ke database Room lokal perangkat dalam waktu $<10\text{ ms}$.
2. **Proteksi Revisi (*Client Revision*):** Setiap jawaban menyimpan nomor revisi inkremental (`client_revision`). Kueri pembaruan database menggunakan klausul:
   ```sql
   WHERE answers.client_revision < EXCLUDED.client_revision
   ```
   Hal ini menjamin paket jaringan lama yang terlambat sampai tidak akan pernah menimpa jawaban yang lebih baru.
3. **Idempotensi Pengiriman:** Setiap butir jawaban membawa `idempotency_key` unik berbasis hash `(attempt_id + question_id + revision)`. Pengiriman berulang akibat *retry* jaringan tidak akan menggandakan data di database.

---

### D.6 Snapshot Soal & Riwayat Jawaban
1. **Masalah yang Dicegah:** Guru yang menyunting bank soal saat ujian sedang berlangsung berpotensi mengubah kunci jawaban atau teks soal yang sedang dikerjakan siswa.
2. **Mekanisme *Question Snapshot*:**
   - Ketika ujian disiapkan dan dinyatakan siap (`prep_status = READY`), sistem secara otomatis menduplikasi seluruh data soal, teks opsi, kunci, bobot poin, dan rubrik ke dalam kolom `exam_questions.question_snapshot` bertipe JSONB.
   - Siswa mengerjakan ujian dengan membaca data dari snapshot tersebut.
   - Penyuntingan di bank soal setelahnya hanya berlaku untuk ujian baru di masa depan dan **tidak akan memengaruhi ujian yang sedang atau telah dikerjakan**.

---

### D.7 Arsitektur Frontend & Simulasi Android
1. **Pemisahan Desain Token & Lapisan Bisnis:**
   - Desain token CSS ([`tokens.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/tokens.css)) tetap menjadi fondasi visual tanpa mengubah susunan kelas CSS yang sudah disetujui.
   - Seluruh pemanggilan data diubah dari objek memori global (`S`) menjadi *API Service Client* terisolasi.
2. **Penyelarasan Tampilan Nilai Sementara di Android:**
   - Layar hasil pengerjaan Android (`A10`) menampilkan tiga komponen wajib sesuai keputusan §2.E:
     1. Nilai sementara terhitung otomatis.
     2. Indikator jumlah butir soal yang masih menunggu pemeriksaan guru.
     3. Teks peringatan edukatif: *"Nilai ini masih bersifat sementara dan dapat berubah setelah bapak/ibu guru selesai memeriksa seluruh jawabanmu."*
3. **Keamanan Aplikasi Siswa Android (Batas Perlindungan Realistis):**
   - Mengaktifkan fitur sistem Android *Lock Task Mode* (*App Pinning*) agar siswa tidak dapat menekan tombol Home atau Recent Apps secara bebas.
   - Menangkap *lifecycle event* aplikasi (`onWindowFocusChanged` / `onPause`) untuk mencatat kejadian saat layar kehilangan fokus ke tabel `security_events` tanpa membatalkan ujian secara sepihak.

---

### D.8 Infrastruktur Server Mandiri di Komputer Pemilik (Target Rp0 / 300 VU)

#### Perbandingan Opsi Infrastruktur
| Parameter | Opsi 1: LAN Wi-Fi Sekolah (Direkomendasikan) | Opsi 2: PC Pemilik + Cloudflare Tunnel | Opsi 3: Sewa Cloud VPS |
|---|---|---|---|
| **Biaya Operasional** | **Rp 0 / bulan** | Rp 0 s.d. Rp 15.000 / tahun (domain opsional) | Rp 150.000 – Rp 350.000 / bulan |
| **Ketergantungan Kuota Internet** | **Nol (100% Berjalan Tanpa Internet)** | Butuh koneksi internet stabil di PC | Wajib internet stabil |
| **Latensi Respons Jaringan** | **Sangat Cepat ($< 5\text{ ms}$)** | Bergantung kecepatan unggah ISP ($30–80\text{ ms}$) | Rata-rata ($40–100\text{ ms}$) |
| **Ketahanan Beban 300 Siswa** | Sangat tangguh karena lalu lintas berada di kabel LAN lokal | Dibatasi oleh kapasitas *upload bandwidth* ISP rumah | Bergantung spesifikasi paket VPS |
| **Kemudahan Pengaturan** | Cukup hubungkan PC server ke router Wi-Fi sekolah | Perlu instalasi daemon Cloudflare di PC | Perlu konfigurasi server Linux di cloud |

#### Spesifikasi Komputer Pemilik untuk Beban 300 Pengguna Bersamaan
Aplikasi Node.js/Fastify dan PostgreSQL dirancang sangat ringan sehingga spesifikasi minimum berikut sangat mencukupi:
- **Processor:** Intel Core i3 / AMD Ryzen 3 generasi modern (4 Core / 8 Thread).
- **RAM:** Minimum 8 GB (alokasi memori runtime: Fastify $\approx 150\text{ MB}$, PostgreSQL $\approx 512\text{ MB} - 1\text{ GB}$).
- **Penyimpanan:** SSD (Solid State Drive) dengan sisa ruang kosong minimal 10 GB.
- **Jaringan:** Kabel LAN Gigabit (RJ45 Cat5e/Cat6) yang menghubungkan komputer server langsung ke router/Access Point Wi-Fi kelas.

#### Ketahanan Daya & Strategi Backup Terjadwal
1. **Perlindungan Listrik Mati:** Disarankan menggunakan UPS mini (daya tahan $\ge 15\text{ menit}$) untuk komputer server. PostgreSQL dikonfigurasi dengan `synchronous_commit = ON` dan *Write-Ahead Logging* (WAL) aktif agar data transaksi terakhir tidak rusak jika terjadi mati listrik mendadak.
2. **Pencadangan Otomatis (*Automated Backup*):**
   - Skrip terjadwal Windows Task Scheduler yang mengeksekusi `pg_dump` setiap hari pada pukul 17:00 WITA (setelah jam sekolah selesai).
   - Berkas cadangan dikompresi (`.sql.gz`) dan disimpan secara redundan ke dua lokasi: (1) Partisi disk lokal kedua, (2) Sinkronisasi otomatis ke Google Drive pribadi pemilik proyek tanpa biaya tambahan.

#### Rencana Uji Beban (*Load Testing Plan*) dengan k6
Sebelum digunakan di hari ujian sesungguhnya, sistem akan diuji beban menggunakan simulasi virtual:
- **Tahap 1:** 30 Virtual Users (pemanasan koneksi).
- **Tahap 2:** 100 Virtual Users (simulasi 3 kelas ujian bersamaan).
- **Tahap 3:** 200 Virtual Users (simulasi 6 kelas ujian bersamaan).
- **Tahap 4:** **300 Virtual Users bersamaan** dengan skenario *ramp-up* 5 menit: 300 siswa mengunduh naskah ujian secara serentak, dilanjutkan dengan pengiriman jawaban setiap 15 detik. Ambang batas keberhasilan: *Response time p95* $< 250\text{ ms}$ dan tingkat kesalahan HTTP $< 0.1\%$.

---

## E. Pertanyaan Kebijakan yang Membutuhkan Persetujuan Pemilik Proyek

Berikut adalah **5 pertanyaan kebijakan murni** yang belum tercantum di dokumen manapun dan membutuhkan keputusan dari pemilik proyek:

1. **Jam Default Penguncian Sesi Operasional Harian Sekolah:**
   - *Konteks:* Pada prototipe, jam penguncian otomatis sesi sekolah tercatat pukul `16:00 WITA` (sebagai contoh).
   - *Pertanyaan:* Apakah pukul `16:00 WITA` sudah sesuai sebagai nilai bawaan (*default*) penutupan sesi ujian harian di SDIT Al-Farih (yang tetap dapat diubah Admin melalui menu Pengaturan)?
2. **Format Pembeda Nama Siswa Kembar di Kelas yang Sama:**
   - *Konteks:* Siswa SD tidak menggunakan username/password dan hanya menggunakan satu ID permanen internal. Jika di kelas yang sama terdapat dua siswa dengan nama yang persis sama (misal ada dua anak bernama *"Ahmad Fauzi"* di kelas 5A).
   - *Pertanyaan:* Bagaimana Admin membedakannya pada daftar kelas? Apakah Admin menambahkan pembeda pada nama tampilan di roster (contoh: `"Ahmad Fauzi (A)"` dan `"Ahmad Fauzi (B)"` atau mencantumkan nama orang tua), sehingga siswa dapat memilih nama bertanda tersebut saat ujian?
3. **Skala Nilai Akhir Siswa (Poin Mentah vs Konversi 0–100):**
   - *Konteks:* Guru bebas menentukan bobot poin per butir soal. Jika total seluruh poin yang dibuat guru tidak berjumlah 100 (misalnya total akumulasi poin adalah 40 atau 75).
   - *Pertanyaan:* Apakah nilai yang ditampilkan ke siswa dan diekspor ke Excel disajikan dalam nilai mentah perolehan poin (contoh: `32 / 40`), atau dikonversi otomatis ke standar skala nasional 0–100 (contoh: $(32/40) \times 100 = 80$)?
4. **Waktu Munculnya Nilai Sementara ke Siswa:**
   - *Konteks:* Sesuai keputusan §2.E, siswa diizinkan melihat nilai sementara sebelum seluruh jawaban esai selesai diperiksa guru.
   - *Pertanyaan:* Kapan nilai sementara tersebut mulai dapat dilihat oleh siswa pada aplikasi Android? Apakah **seketika setelah siswa selesai mengirimkan lembar ujiannya**, ataukah **baru muncul setelah Guru membuka status hasil/publikasi** untuk kelas tersebut?
5. **Lingkup Akses Jaringan Komputer Server Pemilik Proyek:**
   - *Konteks:* Server akan dijalankan di komputer milik Anda sendiri dengan target biaya Rp0.
   - *Pertanyaan:* Apakah aplikasi ini hanya digunakan di lingkungan sekolah melalui jaringan Wi-Fi lokal sekolah saja (100% Rp0, tanpa internet, sangat aman dan cepat), ataukah sistem juga harus dapat diakses dari rumah siswa/guru melalui jaringan internet luar (memerlukan jalur terowongan seperti Cloudflare Tunnel gratis)?

---

## F. Rencana Kerja Stage 4

### Urutan Fase Pekerjaan
1. **Fase 4.1 — Penyelarasan Dokumen Repositori & Persetujuan Pemilik:**
   - Memperbarui dokumen [`docs/DECISION_LOG.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/DECISION_LOG.md), [`docs/AI_PROJECT_STATE.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_PROJECT_STATE.md), dan [`docs/AI_WORKLOG.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_WORKLOG.md) berdasarkan hasil audit ini setelah mendapatkan izin Anda.
   - Melakukan commit dan push laporan resmi ke GitHub.
2. **Fase 4.2 — Lingkungan Pengembangan Backend & Database (Node.js & PostgreSQL):**
   - Menyiapkan dependensi backend (Node.js LTS, Fastify, TypeScript, Prisma/Kysely untuk kueri SQL terukur).
   - Menjalankan migrasi DDL PostgreSQL bernomor (`0001` s.d. `0006`) beserta *data seed* awal SDIT Al-Farih.
3. **Fase 4.3 — Implementasi REST API & Layanan Bisnis:**
   - Implementasi endpoint RBAC Admin, Guru, dan Siswa Android.
   - Integrasi generator berkas native `.xlsx` (Excel) untuk rekap nilai dan rincian jawaban.
   - Pengujian unit API menggunakan Vitest / Supertest.
4. **Fase 4.4 — Integrasi Antarmuka Web Prototipe ke Backend API:**
   - Menghubungkan antarmuka Web Admin dan Guru ke API tanpa merusak tata letak visual Stage 3.
   - Menambahkan antarmuka pengarsipan ujian, salin roster kelas, dan wadah logo sekolah.
5. **Fase 4.5 — Uji Beban 300 Pengguna & Rencana Backup:**
   - Melakukan simulasi pengujian beban dengan k6 untuk menjamin kestabilan 300 siswa serentak.
   - Menguji skrip pencadangan otomatis `pg_dump` ke disk lokal dan Google Drive.

### Matriks Risiko & Mitigasi
- **Risiko 1: Fluktuasi koneksi Wi-Fi saat 300 siswa mengirim jawaban bersamaan.**  
  *Mitigasi:* Menggunakan arsitektur *local-first* Room dengan antrean WorkManager dan `client_revision`. Tidak ada jawaban yang hilang meski sinyal Wi-Fi terputus.
- **Risiko 2: Listrik sekolah padam tiba-tiba.**  
  *Mitigasi:* Komputer server menggunakan UPS cadangan daya dan PostgreSQL berjalan dengan mode proteksi WAL. Jawaban yang sudah tersimpan di perangkat Android akan otomatis tersinkronisasi saat server menyala kembali.
- **Risiko 3: Perubahan data soal di bank soal merusak lembar ujian aktif.**  
  *Mitigasi:* Penerapan *Question Snapshot* (JSONB) terkunci saat ujian dinyatakan `READY`.

---

## G. Rekomendasi Kesiapan Masuk Stage 4

### Penilaian: **SIAP SETELAH BEBERAPA PERBAIKAN & PENYELARASAN DOKUMEN**

**Alasan Evaluasi:**
1. **Fondasi Desain & Pengujian Sangat Kuat:** Seluruh 249 pengujian otomatis terverifikasi lulus 100%, tata letak prototipe Stage 3 sudah disetujui, dan arsitektur data model ramping khusus ujian sekolah dasar sudah matang.
2. **Penyelarasan Dokumen Diperlukan Sebelum Menulis Kode:** Dokumen repositori ([`docs/DECISION_LOG.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/DECISION_LOG.md), [`docs/AI_PROJECT_STATE.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_PROJECT_STATE.md), dan [`docs/AI_WORKLOG.md`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_WORKLOG.md)) perlu diperbarui terlebih dahulu dengan keputusan baru pemilik proyek agar agen AI dan pengembang berikutnya memiliki satu acuan kebenaran yang mutlak.
3. **Memerlukan Jawaban atas 5 Pertanyaan Kebijakan:** Konfirmasi pemilik proyek atas 5 pertanyaan di [Bagian E](#e-pertanyaan-kebijakan-yang-membutuhkan-persetujuan-pemilik-proyek) akan menjadi parameter tetap bagi pembuatan skema migrasi database dan logika API backend.

> [!TIP]
> **Langkah Selanjutnya yang Menunggu Instruksi Pemilik Proyek:**
> 1. Memberikan jawaban/konfirmasi atas 5 pertanyaan kebijakan pada [Bagian E](#e-pertanyaan-kebijakan-yang-membutuhkan-persetujuan-pemilik-proyek).
> 2. Memberikan izin untuk memperbarui dokumen repositori (`docs/`) dan melakukan Git push laporan audit ini ke GitHub.
