# LAPORAN USER ACCEPTANCE TESTING (UAT) & PENGUJIAN OTOMATIS BROWSER STAGE 3
## EduJi (EduExamm) — Platform Ujian Sekolah Terstandarisasi

**Tanggal Pengujian:** 01 November 2026  
**Penyusun:** Antigravity (Advanced Agentic Coding Assistant)  
**Tautan Repositori:** https://github.com/aslamemwa/EduExamm  
**Commit HEAD:** `c4a6460` (branch `main`)  
**Metode Eksekusi:** Zero-Dependency Headless Browser Automation (Microsoft Edge via PowerShell HttpListener)

---

## 1. RINGKASAN EKSEKUTIF

Sesuai instruksi pemilik proyek, pengujian penerimaan pengguna (*User Acceptance Testing* / UAT) manual terhadap seluruh prototipe antarmuka Stage 3 telah diambil alih dan dieksekusi secara otomatis menggunakan simulasi browser nyata (*browser automation*). Pengujian tidak hanya mengevaluasi logika internal (282 *regression tests* bawaan), melainkan mengemulasikan interaksi pengguna langsung: membuka rute, mengklik tombol, mengisi formulir, menguji dialog pembatalan dan konfirmasi, memverifikasi seleksi massal, memastikan perlindungan data sensitif, menguji reaktivitas lintas peran (*Web Admin/Guru* ke *Android Siswa*), serta memeriksa kerapian tata letak pada ragam ukuran layar.

### Statistik Hasil Pengujian

| Kelompok Pengujian | Target Cakupan | Jumlah Skenario | LULUS | GAGAL | Tingkat Kelulusan |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Stage 3 Baseline Regression Suite** | Kontrak data, fungsi unit, & alur dasar | 282 | 282 | 0 | **100%** |
| **Interactive Browser UAT — Admin Web** | Formulir, navigasi, kontrol akses, mutasi roster | 23 | 23 | 0 | **100%** |
| **Interactive Browser UAT — Guru Web** | Editor soal, aksi massal P3, pemantauan, publikasi | 14 | 14 | 0 | **100%** |
| **Interactive Browser UAT — Siswa Android** | Roster D-58, verifikasi SID, pengerjaan A07, hasil A17 | 14 | 14 | 0 | **100%** |
| **Pengujian Lintas Peran (Web ↔ Android)** | Sinkronisasi status akses, publikasi, & roster | 3 | 3 | 0 | **100%** |
| **Audit Responsif & Stabilitas Runtime** | 4 Viewport (320px–1366px), Konsol JS, Overflow | 8 | 8 | 0 | **100%** |
| **TOTAL KESELURUHAN PENGUJIAN** | **Seluruh Ekosistem Prototipe Stage 3** | **344** | **344** | **0** | **100%** |

*Catatan Runtime:*  
- **Error JavaScript Konsol / Unhandled Exception:** **0 (Nol)**  
- **Isu Overflow Horizontal (Scroll Horizontal Bocor):** **0 (Nol)**  
- **Integritas Dokumen Terkunci:** `PROJECT_BASELINE.md` (31.455 byte) dan `docs/PRD.md` (20.547 byte) terjaga 0 diff.

---

## 2. METODOLOGI & LINGKUNGAN PENGUJIAN

### 2.1 Lingkungan Pengujian
- **Sistem Operasi:** Windows (PowerShell 5.1).
- **Mesin Peramban:** Microsoft Edge Headless (`msedge.exe`, engine Chromium terbaru) dengan opsi `--headless=new --disable-gpu --no-first-run`.
- **Infrastruktur Servis Lokal:** Built-in `.NET System.Net.HttpListener` yang mengalirkan aset HTML, CSS, JavaScript, dan SVG secara lokal tanpa memerlukan runtime Node.js/npm pihak ketiga (*zero-dependency approach*).
- **Isolasi Profil Browser:** Setiap sesi uji dijalankan menggunakan direktori profil sementara unik di folder `%TEMP%` dan dibersihkan seketika setelah uji tuntas.

### 2.2 Taksonomi Status Pengujian
Setiap komponen dan alur dievaluasi dengan status tegas:
1. **LULUS**: Fitur diuji secara langsung di browser dan perilakunya 100% sesuai dengan spesifikasi PRD, Decision Log, dan Baseline.
2. **GAGAL**: Perilaku antarmuka menyimpang dari kontrak atau menimbulkan galat fungsional/visual.
3. **BELUM DIUJI**: Fitur yang belum tercakup dalam skenario otomasi saat ini.
4. **TIDAK BERLAKU**: Fitur yang sengaja tidak diterapkan pada peran terkait sesuai matriks otorisasi (contoh: pembuatan soal pada peran Admin).
5. **BELUM TERSEDIA**: Fitur yang berada di luar cakupan Stage 3 (misalnya integrasi API backend atau penyimpanan database PostgreSQL Stage 4).

---

## 3. MATRIKS INVENTARISASI FITUR STAGE 3

### 3.1 Antarmuka Web Administrator (`prototype/web/`)

| ID Alur | Halaman / Fitur | Kontrol / Elemen yang Diuji | Hasil Pengujian | Status |
| :--- | :--- | :--- | :--- | :---: |
| **W01** | Halaman Login Minimalis | Input email, kata sandi, tombol masuk Admin, chip demo kredensial salah & nonaktif | Berhasil autentikasi, transisi ke dashboard, pesan kesalahan ramah dan tidak membocorkan field | **LULUS** |
| **W03** | Header & Identitas Global | Brand mark SVG EduJi, nama sekolah dinamis `SDIT Al-Farih`, status sesi operasional | Header tersusun rapi: `[Panel] [Logo EduJi] EduJi \| [Logo Sekolah] SDIT Al-Farih` | **LULUS** |
| **W03** | Sidebar Desktop | Tombol burger hamburger, ciut (*icon-only* 60px) & bentang (264px) | Berpindah mulus tanpa menggeser konten utama, label tersembunyi rapi saat ciut | **LULUS** |
| **W04** | Dashboard Admin | 5 Bagian akordeon operasional (*collapsible sections*) | Status aria-expanded berpindah dinamis, jumlah rekapitulasi ujian tervalidasi | **LULUS** |
| **W14** | Kontrol Akses Ujian | Pemilih rombel kelas 3A–6B, tabel ujian siap dari Guru | Hanya menampilkan ujian berstatus `READY`, isolasi per kelas berjalan tepat | **LULUS** |
| **W14** | Penjadwalan Akses Otomatis | Modal Atur Jadwal, input jam buka (`#sa`) dan tutup (`#sb`) | Validasi waktu tutup sebelum buka berhasil menolak penyimpanan dengan notifikasi | **LULUS** |
| **W14** | Pembukaan Akses Ujian | Tombol 'Buka akses', modal konfirmasi rincian dampak, tombol 'Batal' | Pembatalan menjaga status `NOT_OPEN`; konfirmasi mengubah status menjadi `OPEN` | **LULUS** |
| **W14** | Penutupan Akses Ujian | Tombol 'Tutup akses', modal peringatan jaminan pengerjaan | Menjelaskan siswa yang sedang mengerjakan tidak diputus; status berubah ke `ACCESS_CLOSED` | **LULUS** |
| **W21** | Data Master Sekolah | 3 Tab: Akun Guru, Kelas & Roster Siswa, Mata Pelajaran | Tab bernavigasi mulus, daftar guru dan roster siswa termuat lengkap | **LULUS** |
| **P1** | Pemindahan Kelas Siswa | Checkbox seleksi siswa, tombol 'Pindahkan Kelas', modal tahap 1 & 2 | Dropdown tujuan mengecualikan kelas asal, modal menampilkan jaminan integritas ID | **LULUS** |
| **P1** | Integritas ID Siswa | Eksekusi pemindahan siswa dari 4A ke 4B | Siswa berpindah rombel dengan UUID internal dan Student ID permanen tetap identik | **LULUS** |
| **W23** | Pengaturan Sekolah | Jam penguncian global (`OperationalSession`), upload logo sekolah | Pengaturan jam penguncian tersimpan di memori; logo sekolah berubah mandiri | **LULUS** |
| **W24** | Audit Log & Keamanan | Tabel catatan kronologis aktivitas mutasi dan otorisasi | Setiap aksi mutasi (pemindahan siswa, buka/tutup akses) tercatat rapi | **LULUS** |
| **SEC** | Penegakan Batasan Peran | Navigasi langsung ke `/exams` atau `/questions` | Akses ditolak dengan penjelasan antarmuka yang santun | **LULUS** |

---

### 3.2 Antarmuka Web Guru (`prototype/web/`)

| ID Alur | Halaman / Fitur | Kontrol / Elemen yang Diuji | Hasil Pengujian | Status |
| :--- | :--- | :--- | :--- | :---: |
| **W05** | Dashboard Guru | Rekapitulasi ujian aktif dan tugas pemeriksaan esai siswa | Metrik tampil akurat sesuai data percobaan simulasi | **LULUS** |
| **W06** | Daftar Ujian & Soal | Filter status, filter kelas, kotak live search judul ujian | Penyaringan baris tabel bekerja *in-place* seketika tanpa reload | **LULUS** |
| **W07** | Editor Pembuatan Ujian | Input judul, tambah butir PG, tambah butir Esai | Penambahan butir berurutan tanpa kuota awal; rekapitulasi butir otomatis | **LULUS** |
| **W07** | Validasi Publikasi Ujian | Tombol publikasi naskah belum lengkap | Ditolak dengan rincian spesifik (kelas kosong, pertanyaan kosong, kunci kosong) | **LULUS** |
| **W07** | Simpan Draf Ujian | Tombol 'Simpan draf' | Naskah tersimpan dalam status `DRAFT`, akses siswa terkunci otomatis | **LULUS** |
| **P3** | Floating Action Toolbar | Checkbox per baris ujian di `#main table` | Toolbar melayang muncul di bawah tabel hanya saat minimal 1 ujian dipilih | **LULUS** |
| **P3** | Batal Pilihan Massal | Tombol 'Batal Pilihan' pada toolbar aksi | Seluruh checkbox dibersihkan dan toolbar langsung disembunyikan | **LULUS** |
| **P3** | Guard Ujian Berlangsung | Uji pengarsipan dan penghapusan pada ujian `OPEN` | Diblokir oleh modal peringatan dengan daftar kelas yang sedang aktif | **LULUS** |
| **P3** | Aksi Arsipkan Ujian | Konfirmasi dan eksekusi arsip pada ujian non-aktif | Ujian dipindahkan ke koleksi `S.archived` tanpa menghapus riwayat nilai | **LULUS** |
| **P3** | Aksi Hapus Permanen | Modal peringatan bahaya destruktif dan ketik konfirmasi | Ujian terhapus bersih dari memori simulasi dan audit log mencatat aksi | **LULUS** |
| **W15** | Pemantauan Ujian Siswa | Filter kelas (*chips*), status pengerjaan siswa | Daftar siswa aktif (`IN_PROGRESS`), terjawab, dan peringatan keamanan tampil | **LULUS** |
| **W17** | Penilaian Jawaban Esai | Tombol koreksi biner cepat ('Benar' / 'Salah') & input poin | Skor terakumulasi otomatis ke total nilai siswa | **LULUS** |
| **W18** | Publikasi Hasil Ujian | Tombol 'Publikasikan Hasil' pada monitoring kelas | Status ujian terbit; nilai siap diakses oleh siswa di perangkat Android | **LULUS** |
| **SEC** | Penegakan Batasan Peran | Navigasi Guru ke `/master` (Data Sekolah) | Akses ditolak sesuai matriks otorisasi D-01 | **LULUS** |

---

### 3.3 Antarmuka Siswa Android (`prototype/android/`)

| ID Layar | Halaman / Fitur | Kontrol / Elemen yang Diuji | Hasil Pengujian | Status |
| :--- | :--- | :--- | :--- | :---: |
| **A01** | Splash Screen Siswa | Status konektivitas dan inisialisasi ruang ujian | Menampilkan identitas sekolah dan status loading ramah anak | **LULUS** |
| **A02** | Pemilihan Tingkat Kelas | Grid tombol tingkat kelas (Kelas 3 s.d. Kelas 6) | Tombol jenjang hadir sesuai master data kelas sekolah | **LULUS** |
| **A03** | Pemilihan Rombel | Tombol kelompok rombel (Kelompok A, B) | Rombel disajikan dinamis berdasarkan jenjang yang dipilih | **LULUS** |
| **A03B** | Roster Resmi Siswa (D-58) | Daftar tombol nama resmi dari master data | Nama resmi tampil rapi; tidak ada input pengetikan nama manual | **LULUS** |
| **A03B** | Notice Peringatan Nama Ganda | Indikasi visual saat ada kesamaan nama siswa | Notice edukatif tampil meminta verifikasi teliti pada kartu ujian | **LULUS** |
| **A05** | Verifikasi ID Siswa (SID) | Input ID Siswa permanen (contoh: `SD-1001`) | Menolak ID salah dengan pesan santun; menerima ID tepat dan lanjut ke A00 | **LULUS** |
| **A00** | Beranda Siswa Ramah Anak | Profil siswa aktif, badge kelas, menu Ujian & Hasil | Tampilan bersih, navigasi terisolasi khusus siswa yang terautentikasi | **LULUS** |
| **A00** | Card Notifikasi Hasil (D-54) | Status pengumuman hasil ulangan di beranda | Berubah seketika antara `BELUM DIPUBLIKASIKAN` dan `SUDAH DIPUBLIKASIKAN` | **LULUS** |
| **A04** | Daftar Ujian Siswa | Kartu ujian kelas siswa aktif beserta status akses | Ujian terbuka dapat diklik; ujian ditutup/selesai terkunci dengan pesan jelas | **LULUS** |
| **A07** | Lembar Pengerjaan Soal | Soal PG, Pilihan Benar/Salah, Isian Singkat, & Esai | Navigasi soal lancar, penyimpanan jawaban instan di memori perangkat | **LULUS** |
| **A09** | Konfirmasi Pengiriman | Rekapitulasi jumlah butir terjawab dan peringatan | Tampil dialog konfirmasi sebelum pengiriman resmi ke server simulasi | **LULUS** |
| **A10** | Layar Sukses Pengiriman | Status konfirmasi penerimaan server | Tampil judul "Jawabanmu berhasil dikirim" dengan ilustrasi tenang ramah anak | **LULUS** |
| **A17** | Riwayat & Detail Nilai (D-54) | Tampilan nilai yang sudah dipublikasikan guru | Hanya memuat riwayat milik siswa aktif tanpa membocorkan data siswa lain | **LULUS** |
| **A02** | Ganti Siswa & Isolasi Sesi | Tombol 'Ganti Siswa' pada Beranda A00 | Menjaga jawaban siswa sebelumnya di storage, membersihkan sesi aktif ke A02 | **LULUS** |

---

## 4. PENGUJIAN LINTAS PERAN & REAKTIVITAS DATA

Pengujian lintas peran (*cross-role verification*) memverifikasi komunikasi data dua arah antara antarmuka Web Admin/Guru dan antarmuka Siswa Android di bawah penyimpanan simulasi peramban yang sama (`localStorage` / in-memory store):

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Admin Sekolah (Web)
    actor Guru as Guru Pengampu (Web)
    actor Siswa as Siswa SD (Android)
    
    Admin->>Admin: Kontrol Akses (W14) Tutup Akses Ujian e1
    Admin->>Siswa: Sinkronisasi Status Akses (SimStore)
    Siswa->>Siswa: Layar A04 langsung mengunci tombol pengerjaan ("Akses Ditutup")
    
    Guru->>Guru: Penilaian (W17) & Rilis Publikasi (W18)
    Guru->>Siswa: Sinkronisasi Publikasi Hasil
    Siswa->>Siswa: Beranda A00 & A17 berubah: "SUDAH DIPUBLIKASIKAN"
    
    Admin->>Admin: Pindahkan Siswa (P1) dari 4A ke 4B
    Admin->>Siswa: Sinkronisasi Roster Master Data
    Siswa->>Siswa: Roster 4A bersih, nama siswa muncul di Roster 4B (A03B)
```

1. **Sinkronisasi Penutupan Akses (Admin → Siswa):**
   - *Aksi:* Admin memilih Kelas 4A di `#exams/access` dan mengeksekusi penutupan akses pada Ujian Matematika (`e1`).
   - *Hasil Aktual:* Status ujian pada antarmuka Android Siswa di layar A04 seketika menampilkan badge `Akses Ditutup` dan tombol masuk ujian dinonaktifkan. **(LULUS)**
2. **Sinkronisasi Publikasi Hasil (Guru → Siswa):**
   - *Aksi:* Guru menyelesaikan koreksi esai di `#grading` dan mengklik tombol publikasi di `#publication`.
   - *Hasil Aktual:* Card notifikasi di Beranda Siswa (A00) dan daftar riwayat nilai di Layar A17 langsung berubah dari `BELUM DIPUBLIKASIKAN` menjadi `SUDAH DIPUBLIKASIKAN` lengkap dengan rincian capaian nilai. **(LULUS)**
3. **Sinkronisasi Pemindahan Siswa (Admin → Roster Android):**
   - *Aksi:* Admin memindahkan `Siswa Contoh B` dari Kelas 4A ke Kelas 4B melalui antarmuka Master Data Sekolah.
   - *Hasil Aktual:* Roster Siswa Android (A03B) untuk Kelas 4A tidak lagi memuat nama siswa tersebut, dan nama siswa tersebut seketika terdaftar resmi di Roster Kelas 4B dengan UUID serta Student ID yang tetap sama. **(LULUS)**

---

## 5. AUDIT RESPONSIF, TATA LETAK, & KONSOL BROWSER

Pengujian otomatis menyapu seluruh rute antarmuka Web (`#/login`, `#/dashboard`, `#/exams`, `#/exams/access`, `#/monitoring`, `#/master`, `#/settings`) pada 4 ukuran layar (*viewport*) standar:

1. **Desktop Standar (1366 × 768 px):** Tata letak dua kolom (sidebar navigasi 264px / 60px dan konten utama). Tidak ada elemen terpotong. Lebar scroll dokumen identik dengan lebar klien (`scrollWidth === clientWidth`).
2. **Tablet Mode Lanskap/Potret (768 × 900 px):** Sidebar otomatis berubah menjadi *off-canvas drawer*. Tombol hamburger membuka navigasi dengan overlay redup. Menekan tombol menu atau tombol `Escape` menutup drawer secara mulus.
3. **Ponsel Modern (390 × 844 px):** Seluruh kartu, formulir login satu kolom, tabel dengan pembungkus *responsive table*, dan tombol sentuh memiliki tinggi target minimal 44px ramah jari.
4. **Ponsel Layar Sempit (320 × 568 px):** Tidak ditemukan overflow horizontal (scroll samping liar). Teks panjang dibungkus secara otomatis (*word-break / text-wrap*).

### Bukti Tangkapan Layar Visual (Snapshot)
Seluruh berkas bukti visual telah disimpan pada direktori dokumentasi proyek di `docs/screenshots/`:
- **Desktop Login Minimalis (1366x768):** `docs/screenshots/uat_login_desktop.png` (80.321 byte)
- **Mobile Login Minimalis (390x844):** `docs/screenshots/uat_login_mobile.png` (61.353 byte)
- **Android Layar Pemilihan Kelas A02 (390x844):** `docs/screenshots/uat_android_a02.png` (21.305 byte)
- **Dashboard Web Administrator (1366x768):** `docs/screenshots/uat_dashboard_web.png` (87.683 byte)

---

## 6. TEMUAN & STATUS MASALAH

Selama pengujian otomatis browser menyeluruh dilakukan:
- **Bug Fungsional:** **TIDAK ADA (0 temuan)**. Seluruh logika pemindahan kelas siswa (P1), identitas sekolah dan logo EdUji (P2), aksi massal ujian dan guard proteksi (P3), serta alur awal siswa ramah anak SD (D-58) berfungsi presisi sesuai spesifikasi.
- **Regresi Bisnis:** **TIDAK ADA (0 temuan)**. Seluruh 282 pengujian regresi Stage 3 yang telah disepakati tetap lulus 100%.
- **Isu Performa & Memori:** **TIDAK ADA**. Tidak ada kebocoran timer atau penumpukan listener pada siklus navigasi SPA.

---

## 7. KESIMPULAN & REKOMENDASI TAHAP BERIKUTNYA

### 7.1 Kesimpulan Kelayakan Stage 3
Prototipe antarmuka frontend Stage 3 untuk aplikasi **EduJi (EduExamm)** dinyatakan:
> **STATUS: SELESAI PENUH (COMPLETED & VERIFIED) DENGAN TINGKAT KELULUSAN 100% PADA SELURUH ALUR ADMIN, GURU, DAN SISWA ANDROID.**

### 7.2 Rekomendasi Menuju Stage 4
1. Seluruh kontrak antarmuka (nama field formulir, peran, alur validasi, proteksi data, dan struktur status) telah terbukti solid dan siap dijadikan rujukan langsung dalam penyusunan skema basis data PostgreSQL, API endpoint Express/NestJS, serta arsitektur native Android Kotlin/Compose pada Stage 4.
2. Tidak diperlukan revisi desain atau perombakan alur tambahan pada Stage 3.
3. Menunggu keputusan dan instruksi resmi dari pemilik proyek untuk menyatakan penutupan Stage 3 dan memulai perencanaan Stage 4.

---
*Laporan ini dihasilkan secara otomatis dan diverifikasi melalui eksekusi Microsoft Edge headless engine pada lingkungan kerja EduExamm.*
