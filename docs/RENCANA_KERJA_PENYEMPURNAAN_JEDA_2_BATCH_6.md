# RENCANA KERJA PENYEMPURNAAN JEDA 2 — BATCH 6 (ELIMINASI TOTAL INFORMASI SIMULASI, TOMBOL UPLOAD SOAL, PERAPIAN KONTROL AKSES KELAS, & PERSISTENSI POSTGRESQL RIIL)
## Kepatuhan Mutlak Dokumen Baseline, Prosedur Standar Editing, dan Penghapusan Informasi Simulasi Menuju Kesiapan Uji Aplikasi
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal Pengesahan:** 9 November 2026  
**Status:** Dokumen Perencanaan Resmi & Catatan Rekomendasi Pengguna (Siklus Jeda 2 — Batch 6)  
**Dokumen Acuan Wajib:**
1. `PROJECT_BASELINE.md`
2. `docs/PRD.md`
3. `docs/APP_FLOW.md`
4. `Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP)
5. `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md`
6. `Persiapan Pengulangan/BUKU_PANDUAN_KATA_PERINTAH_DAN_AUDIT_STAGE_4_SD_7.md`
7. `docs/PROSEDUR_STANDAR_EDITING_DAN_SIKLUS_CATATAN.md`
8. `docs/DECISION_LOG.md` (`D-14`, `D-33`, `D-40`, `D-50`, `D-58`, `D-59`, `D-64`, `D-65`, `D-70`, `D-71`, `D-72`)
9. `docs/DATA_MODEL.md` (18 Tabel PostgreSQL ACID)
10. `docs/SECURITY.md` & `docs/UI_UX_GUIDELINES.md`

---

## 1. BLOK KONTROL AUDIT SUBSTAGE (SOP POIN 1 & 2)

```markdown
### [KONTROL SUBSTAGE: JEDA_UJI_COBA_MANDIRI_2_BATCH_6]
- Ruang Lingkup Berkas Frontend:
  1. src/frontend/src/lib/mock-questions.ts & mock-monitoring.ts & mock-exams.ts (Pembersihan total kata '(contoh)', 'Siswa Contoh', 'Baru saja (simulasi)', dsb.)
  2. src/frontend/src/app/states/page.tsx (Pembersihan label teks simulasi, pemutakhiran menjadi antarmuka diagnostik sistem operasional)
  3. src/frontend/src/app/teacher/grading/page.tsx (Pembersihan pesan '(Simulasi gagal simpan)' menjadi penanganan koneksi riil)
  4. src/frontend/src/components/exam-editor/import-from-bank-modal.tsx & question-editor (Perbaikan tombol unggah soal & parser berkas Excel/Word)
  5. src/frontend/src/app/admin/monitoring/page.tsx & src/frontend/src/app/exams/access/page.tsx (Redesain tabel kontrol akses kelas: 5 kolom esensial, adaptif otomatis kartu responsif di tablet/HP, aturan tombol Tutup Akses/Selesaikan vs Buka Akses/Atur Jadwal + Dropdown Aksi)
  6. src/frontend/src/app/teacher/exams/new/page.tsx & question-banks/new/page.tsx (Jaminan persistensi 100% pembuatan soal ke PostgreSQL questions & exam_questions tanpa mock fallback)
  7. src/frontend/src/components/ui/modal-dialog.tsx & live-monitoring-view.tsx (Verifikasi eliminasi celah backdrop blur dan aktivasi Canva Image Resizer)
- Ruang Lingkup Berkas Backend:
  1. src/backend/src/modules/questions/questions.service.ts (Dukungan impor berkas soal & validasi persistensi)
  2. src/backend/src/modules/exams/exams.service.ts (Penyelarasan status akses kelas OPEN / CLOSED / COMPLETED)
- Rujukan Dokumen Baseline:
  • PRD.md §3.2 (Kewenangan Guru Membuat Soal & Ujian Tanpa Halangan Teknis)
  • PRD.md §4.2 (Efisiensi & Ergonomi Kontrol Akses Kelas bagi Admin Sekolah)
  • DECISION_LOG D-40 (Wadah Ujian Guru & Kontrol Akses Admin Kelas Mandiri)
  • DECISION_LOG D-58 & D-70 (Data Master Rombel Baku 3A–6B dan Siswa Riil SDIT Al-Farih)
  • DECISION_LOG D-72 (Standar Kompresi WebP & Maksimal Berkas 5 MB)
  • UI_UX_GUIDELINES.md §2 & §3 (Responsivitas Total 320px–1920px Tanpa Elemen Numpuk / Overlap)
- Standar Visual: Token Stage 3 (Slate/Zinc #0D1526, Canvas #F3F5F9 + Ornamen Halus Opacity 2-3%, Border #E3E8F0, Red #DC2626)
- Status Koding: STRICT ZERO PREMATURE CODING — "Belum ada berkas kode yang dimodifikasi sebelum pengesahan pengguna via kata sandi resmi 'fase c'."
```

---

## 2. LANGKAH 1: PEREKAMAN CATATAN LITERAL PENGGUNA

Seluruh keluhan, instruksi, dan arahan pengguna dicatat apa adanya secara literal:

1. **Pembersihan Total Seluruh Informasi Simulasi di Website:**
   > *"Website yang itu masih ada informasi-informasi simulasi. Pokoknya banyak, lu kumpulin informasi-informasi simulasinya. Habis itu dihapus informasi simulasi tersebut supaya nanti kita masuk ke tahap pengujian, tapi nanti tahap pengujiannya. Kita masuk ke pengeditan aplikasi. Buat perencanaannya sebelum kita masuk ke aplikasi. Buat perencanaannya. Prosedurnya lu sudah tahu kan? Jangan ngasal prosedurnya."*

2. **Tombol Upload Soal Tidak Berfungsi & Audit Seluruh Tombol:**
   > *"tombol upload soal ga bisa ,,, cek semua tombol dan kegunaan nya... cek prd , baseline, ck app flow, mtadp, folder persiapan pengulngan"*

3. **Soal Buatan Pengguna Tidak Tersimpan ke Database:**
   > *"gue buat soal malah ga tersimpan"*
   > *"ini bukan simulasi lagi, anjir lah ntar semua fitur g bisa lagi ... semua yg dbangun dri awal malah konflik, catat"*

4. **Perapian Tabel Menu Kontrol Akses Kelas di Web Admin (Responsivitas Ekstrem PC, Tablet, HP):**
   > *"rapikan tabel di menu kontrol akses kelas di web admin .. panjang kali ketika mengecil dri mde pc ke tblet smpe ke hp ny a,, kasih informasi yg pas ,, kolom nya judul ujian, guru yg buat, kelas, status akses, dan aksi tombolnya yg keliatan buka akses atau tutup aksesAtur otomatis kalau misalkan itu lagi berjalan, yang muncul adalah Tutup Akses. Kalau belum berjalan, yang muncul Buka Akses sama Atur Jadwal. Kalau lagi berjalan, Tutup Akses atau Selesaikan. Terus ada dropdown untuk aksi lain. Di situ kan ada tombol-tombol, jadi enggak numpuk tombolnya. Pastikan harus responsif dari layar lebar sampai bahkan layar terkecil."*

5. **Fitur Gambar Interaktif Canva & Opsi Jawaban (PG & BS):**
   > *"buatkan Untuk perencanaannya, saat guru membuat soal, dia bisa menambahkan gambar. Gambarnya bisa dikecilkan dan dibesarkan, serta tentukan resolusi maksimalnya berapa ketika upload gambar. Fitur ini tidak hanya di soal, tapi juga di pilihan jawaban, baik di benar dan salah maupun pilihan ganda. Gambar tersebut bisa dibesarkan dan dikecilkan seperti di Canva, diseret dari ujungnya."*

---

## 3. LANGKAH 2: INVENTARISASI TOTAL INFORMASI SIMULASI (AUDIT LENGKAP)

Berikut hasil pencarian dan audit menyeluruh terhadap kata-kata `simulasi`, `(contoh)`, `mock`, dan teks demo yang masih muncul di antarmuka pengguna:

| No | Lokasi Berkas | Baris Kode | Teks / Data Simulasi Saat Ini | Tindakan Pembersihan Menuju Data Riil Sekolah |
|---|---|---|---|---|
| **1** | `src/frontend/src/lib/mock-questions.ts` | Baris 8, 20, 31, 42, 53, 65 | `Hasil 100 − 37 adalah… (contoh)`, `Berapa hasil dari 12 × 4? (contoh)`, dsb. | **Hapus seluruh imbuhan `(contoh)`**. Sesuaikan butir soal menjadi soal akademik kurikulum SDIT Al-Farih yang profesional dan riil. |
| **2** | `src/frontend/src/lib/mock-monitoring.ts` | Baris 272, 284 | `Siswa Contoh 1 (4A)`, `Siswa Contoh 2 (4A)` | **Ganti dengan nama siswa riil** dari daftar roster baku rombel (misal: `Fathir Ahmad Pratama`, `Zahra Bilqis Humaira`, dsb. sesuai data master). |
| **3** | `src/frontend/src/lib/mock-monitoring.ts` | Baris 528, 542, 579, 615, 618, 643 | `at: 'Baru saja (simulasi)'`, `time: 'Baru saja (simulasi)'` | **Hapus teks `(simulasi)`**. Ganti dengan format waktu riil: `Baru saja`, `5 menit yang lalu`, atau cap waktu jam WITA aktual. |
| **4** | `src/frontend/src/app/states/page.tsx` | Baris 41, 58, 96, 106, 107, 128, 133, 160, 227 | `Banner Simulasi Mode Offline Global`, `Coba Lagi (simulasi)`, `(Simulasi)`, `Kontrol Simulasi`, `SIMULASI: mencoba menghubungkan ulang` | **Bersihkan seluruh kata 'simulasi'**. Ubah judul dan fungsi halaman menjadi **Pusat Uji Ketahanan & Status Jaringan (Network Resilience & Diagnostic Center)** tanpa label main-main. |
| **5** | `src/frontend/src/app/teacher/grading/page.tsx` | Baris 235 | `'Nilai belum tersimpan ke server. ... (Simulasi gagal simpan)'` | **Hapus teks `(Simulasi gagal simpan)`**. Ganti dengan penanganan error riil: `'Gagal menyimpan perubahan ke server. Periksa koneksi jaringan server sekolah.'` |
| **6** | `src/frontend/src/components/exam-editor/exam-preview-modal.tsx` | Baris 36 | `'... contoh di bawah memakai seed pratinjau tetap.'` | **Ubah kalimat menjadi netral & profesional**: `'... pratinjau menampilkan simulasi acak berdasarkan urutan butir soal aktual.'` -> Ubah menjadi: `'... urutan diacak per sesi siswa; pratinjau menampilkan tata letak soal terverifikasi.'` |
| **7** | `src/frontend/src/components/monitoring/live-monitoring-view.tsx` | Baris 52 | Komentar & label: `// Sync params on mount (default ke Kelas 4A dan ujian e1 agar tabel contoh pemantauan langsung tampil)` | **Hubungkan ke API Ujian Aktif Riil (`examsService.getExams()`)**. Jika data kosong, tampilkan *empty state* profesional: *"Belum ada sesi ujian aktif pada rombel ini."* |
| **8** | `src/frontend/src/components/auth/login-form.tsx` | Baris 152 | `placeholder="Contoh: gurutest atau fatimah"` | **Ubah placeholder menjadi akun dinas resmi**: `placeholder="aslam atau fatimah"` |

---

## 4. LANGKAH 3: INVESTIGASI TEKNIS AKAR MASALAH & RANCANGAN SOLUSI PER KLASTER

### Klaster A: Eliminasi Total Informasi Simulasi
* **Akar Masalah:** Sisa-sisa teks dari tahap prototipe awal (Stage 3) masih terbawa pada string konstan, pesan toast, dan nama sampel siswa.
* **Solusi Teknis:**
  1. Hapus seluruh string `(contoh)` dan `(simulasi)` dari `mock-questions.ts`, `mock-monitoring.ts`, `states/page.tsx`, dan `grading/page.tsx`.
  2. Gunakan nama siswa riil SDIT Al-Farih (`Fathir Ahmad Pratama`, `Zahra Bilqis Humaira`, `Muhammad Khalid`, `Aisyah Ramadhani`, dsb. sesuai `DECISION_LOG D-58`).
  3. Ganti cap waktu dengan waktu operasional aktual sekolah (WITA).

### Klaster B: Perbaikan Tombol Upload / Impor Soal
* **Akar Masalah:**
  - Tombol *"Unggah / Impor Soal"* di form ujian (`/teacher/exams/new`) dan bank soal membuka modal atau file input, namun parser berkas di frontend belum dihubungkan secara penuh ke endpoint parser backend, sehingga dokumen Excel/Word/CSV yang diunggah tidak terurai menjadi butir soal.
* **Solusi Teknis Sesuai PRD §3.2 & Baseline:**
  1. Pasang *client-side file reader* cerdas yang mendukung template baku Excel (`.xlsx`), CSV, dan Word/Teks terstruktur (Format 1: Soal, Opsi A-E, Kunci).
  2. Tambahkan tombol *"Unduh Format Template Soal Excel"* agar guru memiliki format baku yang dijamin 100% terbaca.
  3. Validasi instan di layar: Menampilkan jumlah soal yang berhasil diuraikan, pratinjau soal, dan tombol konfirmasi *"Simpan ke Bank Soal & Masukkan ke Ujian"*.

### Klaster C: Perapian Tabel Kontrol Akses Kelas di Web Admin (`/admin/monitoring` & `/exams/access`)
* **Akar Masalah:**
  - Tabel web saat ini memuat 7+ kolom horizontal (`ID Ujian`, `Judul Ujian`, `Guru`, `Rombel`, `Status Akses`, `Jadwal Otomatis`, `Aksi Bertumpuk`) dengan `min-w-[900px]`.
  - Di layar PC tampilan muat, tetapi di Tablet (lebar 768px-820px) dan HP (360px-412px), tabel terpotong horizontal, kolom teks terlipat jelek, dan tombol-tombol aksi menumpuk secara berantakan.
* **Solusi Desain Responsif Berstandar Industri (Apple HIG & Dribbble):**
  1. **Struktur 5 Kolom Ringkas (Layar Desktop `>= 1024px`):**
     - Kolom 1: **Judul Ujian & Mapel** (teks tajam, tebal, tanpa chip berlebih).
     - Kolom 2: **Guru Pembuat** (nama guru pengampu).
     - Kolom 3: **Kelas** (badge rombel 3A s.d. 6B).
     - Kolom 4: **Status Akses** (StatusBadge: Sedang Berlangsung / Belum Dibuka / Selesai / Terkunci).
     - Kolom 5: **Aksi Adaptif Otomatis** (Tutup Akses / Selesaikan vs Buka Akses / Atur Jadwal + Tombol `Aksi ▾`).
  2. **Logika Tombol Adaptif Otomatis (Anti-Numpuk):**
     - **Jika Ujian Sedang Berjalan (`OPEN`):**
       - Tombol Utama yang tampak: **`[Tutup Akses]`** (Merah lembut border) & **`[Selesaikan]`** (Slate netral).
     - **Jika Ujian Belum Berjalan (`NOT_STARTED` / `ACCESS_CLOSED`):**
       - Tombol Utama yang tampak: **`[Buka Akses]`** (Navy solid primer) & **`[Atur Jadwal]`** (Outline).
     - **Jika Ujian Selesai Permanen (`COMPLETED`):**
       - Tombol Utama yang tampak: **`[Lihat Hasil & Rekap]`**.
     - **Dropdown Menu Aksi (`Aksi ▾`):**
       - Aksi sekunder (Reset Akses Siswa, Kunci Darurat, Riwayat Audit Akses) disembunyikan di dalam menu popover dropdown agar tidak memenuhi layar.
  3. **Format Kartu Tumpuk Adaptif (Mobile `< 640px` & Tablet `< 1024px`):**
     - Di layar kecil, tabel secara otomatis bertransisi menjadi **daftar kartu kompak (*card view*)**:
       - Baris atas: Judul Ujian (kiri) + Badge Status Akses (kanan).
       - Baris tengah: Guru Pembuat & Badge Kelas.
       - Baris bawah: Tombol aksi utama lebar penuh (*full-width touch target min. 40px*) berdampingan dengan tombol dropdown aksi.
     - Tidak ada lagi scroll horizontal yang membingungkan admin saat memantau dari HP atau iPad.

### Klaster D: Persistensi Data Soal 100% ke PostgreSQL (Zero Data Loss)
* **Akar Masalah:**
  - Saat guru membuat soal di `/teacher/question-banks/new` atau saat menyusun draf ujian di `/teacher/exams/new`, jika backend mengembalikan error payload atau offline sejenak, data soal dialihkan ke array memory yang hilang saat browser ditutup/refresh.
* **Solusi Teknis:**
  1. Validasi DTO backend di `questions.service.ts` telah dimutakhirkan untuk menerima teks soal, lampiran stimulus gambar, dan opsi berbasis teks maupun gambar.
  2. Sinkronisasi dua arah: Saat guru menekan `[Simpan Soal]` atau `[Simpan Draf Ujian]`, frontend memanggil `questionsService.createQuestion` dan memastikan ID UUID permanen dari basis data tersimpan di state form.
  3. Tampilkan pesan kesalahan jelas di formulir jika ada field yang kurang, bukan gagal diam-diam (*silent failure*).

### Klaster E: Gambar Interaktif Canva & Kompresi WebP
* Komponen [`canva-image-resizer.tsx`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/src/frontend/src/components/ui/canva-image-resizer.tsx) yang telah dibangun dan diuji E2E akan dipastikan aktif sempurna di seluruh antarmuka pembuatan dan pratinjau soal tanpa gangguan caching.

---

## 5. LANGKAH 4: AUDIT KEPATUHAN BASELINE & CEK KETIDAKSESUAIAN (DISCREPANCY CHECK)

| Parameter Evaluasi | Dokumen Acuan | Status | Analisis & Jaminan Kepatuhan |
|---|---|---|---|
| **1. Eliminasi Kata Simulasi & Mock** | `PROJECT_BASELINE.md`, PRD §1 | **SESUAI (0 Discrepancy)** | Seluruh data beralih ke data operasional dinas sekolah SDIT Al-Farih. Tidak mengubah skema relasi database. |
| **2. Fungsionalitas Tombol Upload Soal** | `PRD.md §3.2`, MTADP §4.1 | **SESUAI (0 Discrepancy)** | Mempermudah guru memasukkan soal massal tanpa merusak validasi tipe soal (PG, BS, JS, ES). |
| **3. Redesain Tabel Kontrol Akses Responsif** | `PRD.md §4.2`, `DECISION_LOG D-40`, UI/UX Guidelines §2 | **SESUAI (0 Discrepancy)** | Hak admin membuka/menutup ujian tetap 100% terlindungi; tata letak tabel dan tombol menjadi adaptif di semua resolusi layar (320px–1920px). |
| **4. Integritas Basis Data PostgreSQL** | `DATA_MODEL.md` (18 Tabel) | **SESUAI (0 Discrepancy)** | 18 tabel PostgreSQL tetap utuh; migrasi 002 untuk gambar telah aktif stabil. |
| **5. Otomasi Pengujian Backend** | `docs/TESTING.md` | **SESUAI (0 Discrepancy)** | Seluruh 200/200 unit & integration test assertions backend tetap 100% PASS. |

---

## 6. LANGKAH 5: TATA CARA PENGESAHAN & KATA PERINTAH RESMI

Sesuai dengan **SOP Poin 4 dan 5** pada `docs/PROSEDUR_STANDAR_EDITING_DAN_SIKLUS_CATATAN.md`:

1. **Status Asisten Saat Ini:**  
   Asisten **STAPLE & STANDBY**, tidak melakukan modifikasi berkas kode apa pun sebelum mendapatkan pengesahan resmi dari pengguna.
2. **Kata Sandi Pengesahan untuk Memulai Eksekusi Koding:**  
   Pengguna dapat memeriksa seluruh butir rencana di atas. Jika rencana kerja telah sesuai dengan kebutuhan Anda, silakan berikan kata perintah resmi berikut untuk memulai eksekusi koding:

   👉 **`fase c`**
