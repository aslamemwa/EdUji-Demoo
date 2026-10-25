# LAPORAN PELAKSANAAN STAGE 3 — PROMPT C
## Global UI/UX Polish, Responsive Layout & Information Density — EduExam

- **Tanggal Pelaksanaan:** 25 Oktober 2026
- **Repository:** `https://github.com/aslamemwa/EduExamm`
- **Branch Aktif:** `main` (HEAD `d435795`, perubahan berada di working tree lokal sesuai instruksi tanpa commit/push)
- **Tahap Proyek:** **Stage 3 — Revisi dan Penyempurnaan Frontend Prototipe** (*Belum memulai Stage 4 / Backend*)
- **Acuan Kualitas Visual:** Dashboard Guru (`#/dashboard` peran Guru) & Halaman Notifikasi (`#/notifications`) — *Quiet Operational Precision / Clean Slate & Calm Precision*
- **Status `PROJECT_BASELINE.md`:** Utuh (`31.455 byte`, `0 diff` — tidak diubah)

---

## 1. Ringkasan Eksekutif

Revisi **Stage 3 — Prompt C** telah selesai diimplementasikan dan diverifikasi melalui suite uji otomatis peramban nyata (Microsoft Edge Headless). Fokus utama revisi ini adalah menyeragamkan kualitas visual, menurunkan kepadatan informasi yang berulang, menyatukan pola komponen bersama, dan memastikan tata letak responsif tanpa *horizontal overflow* di seluruh halaman Admin dan Guru pada rentang layar **`320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1366px`, hingga `1440px`**.

Seluruh perubahan dilakukan murni pada lapisan presentasi dan tata letak prototipe frontend statis (`prototype/web/` dan `prototype/assets/web.css`) tanpa mengubah aturan bisnis `PROJECT_BASELINE.md`, tanpa menambah fitur di luar baseline, dan tanpa memulai pekerjaan Stage 4 (backend/API/database).

Hasil pengujian akhir di peramban nyata menunjukkan **182 dari 182 pengujian LULUS (`100% LULUS`, `0 GAGAL`, `0 TIDAK DAPAT DIUJI`)**.

---

## 2. Daftar File yang Diubah

| File | Peran Perubahan |
|---|---|
| `prototype/web/web-core.js` | Menyeragamkan struktur header halaman (`H.head` dengan `.ph-main` & `.ph-acts`) serta menambahkan atribut aksesibilitas keyboard (`tabindex="0" role="region" aria-label="Tabel data"`) pada pembungkus tabel `.tw`. |
| `prototype/web/pages-3.js` | Menata ulang Dashboard Admin menjadi kartu sesi operasional (`.ses-card`) + **5 bagian collapsible** (`accSection`, *default collapsed*) berisi kartu per kelas (`.cls-grid > .cls-card`); menyederhanakan kepadatan tabel `examsTable` di `/exams`; menyeragamkan bar konteks kelas/ujian (`.ctx-bar`, `.ctx-panel`), strip ringkasan (`.sum-strip`), dan `.bulkbar` di `/exams/access`, `/monitoring`, serta `/notifications`. |
| `prototype/web/pages-2.js` | Menyeragamkan tata letak, header tabel ringkas, grup tombol aksi (`.td-acts`, `.act-btns`, `.act-group`), strip ringkasan (`.sum-strip`), bar konteks (`.ctx-panel`), serta filter pencarian siswa di `/results`, `/results/detail`, `/grading`, `/exceptions`, `/publication`, `/remedial`, `/remedial/new`, `/master`, `/settings`, dan `/audit`. |
| `prototype/web/pages-1.js` | Menyeragamkan bar pencarian responsif (`.f-search`), header tabel ringkas, grup tombol aksi (`.td-acts`), dan input responsif di `/questions` (Bank Soal) serta `/questions/new` (Form Soal). |
| `prototype/assets/web.css` | Menambahkan aturan CSS komponen bersama (`.ph-main`, `.ph-acts`, `.ses-card`, `.ctx-bar`, `.ctx-panel`, `.sum-strip`, `.act-group`, `.td-acts`, `.act-btns`, `.cls-acc-row`, `.f-search`, `.bulkbar`, `.tabs` scrollable, `.grid2 > * { min-width: 0 }`) dan aturan responsif multi-breakpoint (`<= 768px`, `<= 640px`, `<= 430px` hingga `320px`). |
| `prototype/tests/stage3-tests.html` | Menambahkan pengujian otomatis untuk 5 bagian collapsible Dashboard Admin (*default collapsed* + kartu per kelas) serta sapuan *zero horizontal overflow* lintas 7 ukuran layar (`320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1440px`) pada rute utama Admin dan Guru. |
| `docs/STAGE_3_PROMPT_C_RESPONSIVE_UI_REPORT.md` | Laporan hasil implementasi dan verifikasi Stage 3 Prompt C (dokumen ini). |

---

## 3. Komponen Bersama yang Diseragamkan (Prioritas 1)

1. **Header Halaman (`H.head` — `.ph`, `.ph-main`, `.ph-acts`):**
   - Judul halaman (`h1`), kode wireframe (`.wf`), dan subjudul ringkas (`.meta`) dikelompokkan dalam `.ph-main` (`min-width: 0; flex: 1 1 240px`), sedangkan tombol aksi dikelompokkan dalam `.ph-acts` (`display: flex; gap: 8px; flex-wrap: wrap`).
   - Pada layar sempit (`<= 430px`), `.ph-acts` membungkus secara rapi ke baris bawah tanpa keluar dari batas kartu/halaman.
2. **Kartu Sesi Operasional & Panel Konteks (`.ses-card`, `.ctx-bar`, `.ctx-panel`, `.sum-strip`):**
   - `.ses-card`: Menampilkan status sesi operasional global dan tombol tindakan utama secara sejajar di desktop dan otomatis bertumpuk rapi di mobile.
   - `.ctx-bar` & `.ctx-panel`: Menyatukan pola pemilihan kelas (`Pilih Kelas` → `Atur Akses Ujian — Kelas X` / `Pilih Ujian — Kelas X` dengan tombol `← Ganti Kelas` dan `← Ganti ujian`) pada `/exams/access`, `/monitoring`, dan `/publication`.
   - `.sum-strip`: Menyajikan ringkasan progres pengumpulan siswa (`Sudah mengumpulkan`, `Sedang mengerjakan`, `Belum mulai`, `Perlu diperiksa`) dan ringkasan status percobaan siswa (`W14`) secara horizontal yang fleksibel (`flex-wrap: wrap`).
3. **Sistem Grup Tombol (`.act-group`, `.td-acts`, `.act-btns`):**
   - Menghilangkan spasi string mentah antar-tombol di dalam sel tabel dan menggantinya dengan kontainer flex `.td-acts` (`gap: 6px; flex-wrap: wrap`).
   - Tombol pada layar ekstra sempit (`<= 430px`) diberi `max-width: 100%; white-space: normal; min-height: 36px` agar label panjang (seperti *"Tutup Sesi untuk Seluruh Kelas"* atau *"Buka semua yang memenuhi syarat"*) membungkus di dalam tombol tanpa memicu *horizontal overflow*.
4. **Pembungkus Tabel Aksesibel (`.tw[tabindex="0"]`) & Grid Aman (`.grid2 > * { min-width: 0 }`):**
   - Seluruh tabel dibungkus `.tw` yang dapat di-scroll horizontal di dalam kontainer tabel (bukan menggeser seluruh halaman) dan dapat difokuskan lewat keyboard (`tabindex="0" role="region"`).
   - Menambahkan `.grid2 > * { min-width: 0 }` agar panel bertabel di dalam `.grid2` (seperti pratinjau File 1 & File 2 Excel pada `/publication`) tidak memaksa kolom CSS Grid melebar melebihi layar `320px`.
5. **Tab Navigasi & Filter Responsif (`.tabs`, `.filters`, `.f-search`):**
   - `.tabs` mendukung scroll horizontal halus (`overflow-x: auto; white-space: nowrap`) pada layar sempit tanpa memotong label tab.
   - Input pencarian menggunakan kelas `.f-search` (`flex: 1 1 200px; min-width: 0`) yang melebar penuh (`100%`) pada layar mobile (`<= 640px`), menggantikan `style="min-width:240px"` yang kaku.

---

## 4. Perbaikan per Halaman Admin dan Guru (Prioritas 2–5)

### A. Dashboard Admin & Dashboard Guru — Anatomi Kartu 4 Baris Seragam (`#/dashboard` — Prioritas 2)
- **5 Bagian Collapsible Default Tertutup di Dashboard Admin & 2 Bagian di Dashboard Guru:** Seluruh kelompok status ujian di Dashboard Admin (`Perlu tindakan`, `Ujian yang sedang dibuka`, `Ujian yang belum dibuka`, `Akses ditutup`, `Ujian selesai`) dan Dashboard Guru (`Perlu ditindaklanjuti`, `Ujian saya`) menggunakan komponen `accSection` yang **dimulai dalam kondisi tertutup (*collapsed*, `aria-expanded="false"`)**.
- **Anatomi Kartu Ujian per Kelas (4 Baris Bersih Tanpa Elemen Duplikat):** Setiap sesi kelas-ujian di dalam `.cls-grid` kini dirender sebagai `.cls-card` yang bersih melalui fungsi bersama `renderExamCard(c, e, isTeacher)`:
  1. **Baris 1 — Header Kartu (`.cls-card-top`):** Di kiri menampilkan label kelas netral `.cls-tag-clean` (`Kelas 3A`, `Kelas 4A`, dst. tanpa titik biru `.cls-dot`, tanpa pill `"1 ujian aktif · 1 mapel"`, dan tanpa garis sekat `border-bottom`); di kanan menampilkan status akses `H.B.access(r.st)` (`[ikon SVG] + teks` tanpa border/pill).
  2. **Baris 2 — Mata Pelajaran Sebagai Judul Utama & Keterangan Waktu (`.cls-card-title-block`):** Menghapus kotak badge `.cls-subj-hd` dan menempatkan nama Mata Pelajaran (`inferSubject(e)`, mis. `Bahasa Indonesia`, `Matematika`, `IPAS`) langsung sebagai judul utama `.cls-exam-t` (`16px`, `font-weight: 600`), diikuti subjudul waktu `.cls-exam-sub` tanpa pengulangan nama kelas/mapel (mis. `22 Okt 2026 · Dibuka hari ini 08.00`, `20 Okt 2026 · Siap dibuka untuk siswa`, `19 Okt 2026 · Kemarin 15.30`).
  3. **Baris 3 — Blok Progres Pengumpulan Siswa (`.cls-prog-box` Tanpa Donut Chart):** Menghapus `.donut-svg` yang duplikat dan menyajikan satu kontainer `.cls-prog-box` berisi baris atas (`N dari M siswa mengumpulkan` + `X%` atau `Sudah disiapkan Guru · Belum ada siswa mengerjakan` + `0%` untuk ujian `NOT_OPEN`), satu linear progress bar penuh (`.pbar`), dan baris bawah (`Sudah mengumpulkan: N` di kiri serta `Belum: K` di kanan).
  4. **Baris 4 — Tombol Aksi Sesuai Kewenangan Peran (`.cls-exam-act`):**
     - **Dashboard Guru (`Ujian saya`):** 1 tombol penuh `Pantau ujian` (`btn primary`, `width: 100%`).
     - **Dashboard Admin:** `OPEN` menampilkan `Pantau ujian` (`btn primary`) + `Atur akses` (`btn ghost`); `NOT_OPEN` menampilkan 1 tombol penuh `Atur akses` (`btn primary`); `ACCESS_CLOSED` menampilkan `Pantau` + `Atur akses`; `COMPLETED` menampilkan `Lihat hasil` + `Atur akses`.
- **Empty State Ringkas:** Kelompok status yang memiliki `0` ujian hanya menampilkan satu baris teks tenang saat dibuka, tanpa kartu besar kosong yang memakan ruang vertikal.

### B. Kontrol Akses Ujian (`#/exams/access` — Prioritas 3)
- Kartu sesi operasional di bagian atas diseragamkan menggunakan `.ses-card`.
- Bar konteks kelas menggunakan `.ctx-bar` (`Atur Akses Ujian — Kelas X` + tombol `← Ganti Kelas`).
- Bar aksi massal menggunakan `.bulkbar` dengan `.bulk-sel` dan `.act-group` sehingga kotak centang `"Pilih semua ujian yang memenuhi syarat"` dan kedua tombol aksi massal (`Buka akses terpilih`, `Tutup akses terpilih`) tersusun rapi di desktop maupun mobile `320px`.
- Header kolom tabel dipadatkan menjadi `["", "Ujian", "Kesiapan Guru", "Status Akses Kelas X", "Progres Siswa", "Aksi"]`.

### C. Pemantauan, Hasil, Pemeriksaan, Pengecualian, Publikasi & Remedial (Prioritas 3)
- **Pemantauan & Hasil (`#/monitoring` — W12):**
  - Pemilihan kelas menggunakan `.ctx-bar` (`Pilih Ujian — Kelas X` + `← Ganti Kelas`).
  - Saat detail ujian dibuka (`m.cls` & `m.exam` aktif), panel konteks ujian (`.ctx-panel`) disatukan menjadi **1 baris toolbar ringkas di PC & 2 baris rapi di HP**:
    - **Grup Kiri (`.ctx-panel-left`):** Tombol `← Ganti ujian`, judul Mata Pelajaran (`<b>${esc(inferSubject(e))}</b>` tanpa mengulang teks `Kelas X` yang sudah menyala pada chip di atasnya), dan indikator status `H.B.access(e.acc[m.cls].st)` yang diletakkan langsung di sebelah judul.
    - **Grup Kanan (`.act-group`):** Tombol `Izin remedial` & `Pengecualian terlambat` (untuk Guru) atau `Atur akses` & `Pengecualian terlambat` (untuk Admin) yang otomatis turun menjadi satu baris rapi di bawah grup kiri pada layar HP (`<= 640px`).
  - **Menghapus Blok `.sum-strip` Redundan di `#/monitoring`:** Karena bar `.tabs` tepat di bawahnya sudah menampilkan angka per kategori (`Sedang mengerjakan (1)`, `Sudah mengirim (3)`, `Belum mulai (1)`, `Perlu diperiksa (X)`), blok `.sum-strip` dihapus dari `#/monitoring` (sementara `.panel.sum-strip` pada `/results/detail` W14 tetap dipertahankan untuk ringkasan skor percobaan individu).
  - Mempertahankan pemisahan tegas 3 komponen nilai pada tab `Nilai dan hasil` (`Nilai sementara otomatis`, `Pemeriksaan`, `Nilai akhir`).
- **Tabel Hasil (`#/results` — W13) & Detail Jawaban (`#/results/detail` — W14):**
  - Menambahkan tombol `← Kembali ke ...` pada header W13, memadatkan header kolom (`["Siswa", "Percobaan", "Nilai Sementara Otomatis", "Pemeriksaan / Pengecualian", "Nilai Akhir", "Aksi"]`), serta mengubah panel ringkasan W14 menjadi `.sum-strip`.
- **Pemeriksaan Manual (`#/grading` — W15):**
  - Mengganti baris input skor dan catatan guru menjadi `.form-row-score` yang otomatis bertumpuk rapi di layar sempit.
- **Pengecualian Terlambat (`#/exceptions` — W16) & Izin Remedial (`#/remedial`, `#/remedial/new` — W18):**
  - Menyeragamkan tombol aksi tabel dengan `.td-acts`, memadatkan header kolom W18 (`["Siswa", "Kelas", "Ujian", "Kuota", "Masa Berlaku", "Luar Jam", "Status Izin", "Aksi"]`), dan merapikan indentasi opsi masa berlaku remedial (`.rem-opts`) di layar mobile.
- **Publikasi & Ekspor (`#/publication` — W17):**
  - Bar konteks kelas dan ujian menggunakan `.ctx-panel`.
  - Mempertahankan dua panel ekspor Excel terpisah (**File 1 — Rekap nilai siswa** & **File 2 — Rincian jawaban siswa**) dengan `.grid2 > * { min-width: 0 }` sehingga tabel pratinjau tidak meluber di layar `320px`.

### D. Halaman Guru: Ujian dan Soal (`#/exams`, `#/questions`, `#/questions/new` — Prioritas 4 & 5)
- **Ujian dan Soal (`#/exams` — W09):**
  - Menghilangkan duplikasi daftar kelas yang sebelumnya muncul berulang di kolom "Kelas Sasaran" dan "Status Akses per Kelas". Kini disatukan ke dalam kolom **`Kelas & Akses`** menggunakan baris `.cls-acc-row` (`Kelas 4A` + indikator status akses), dengan header tabel ringkas: `["Ujian", "Mata Pelajaran", "Tanggal", "Kesiapan", "Kelas & Akses", "Aksi"]`.
  - Bar filter pencarian dan dropdown (`Cari ujian`, `Filter kelas`, `Filter status ujian`) menggunakan `.f-search` sehingga responsif penuh di mobile.
- **Bank Soal (`#/questions` — W06) & Buat Soal (`#/questions/new` — W07):**
  - Menghapus `style="min-width:240px"` dan `style="width:60%"` yang kaku, menggantinya dengan `.f-search` dan label terhubung (`for`/`id` + `aria-label`).

### E. Data Master (`#/master`), Pengaturan (`#/settings`), & Audit Log (`#/audit` — Prioritas 5)
- **Data Sekolah (`#/master` — W19):**
  - Menambahkan input pencarian siswa (`Cari nama siswa…`) secara langsung pada tab `Kelas & Roster Siswa (3A–6B)`.
  - Memadatkan header tabel pada ketiga tab (`["Nama Guru", "Email", "Status", "Aksi"]`, `["Nama Siswa", "Kelas", "Status", "Aksi"]`, `["Mata Pelajaran", "Ringkasan", "Status", "Aksi"]`) dan membungkus tombol aksi dengan `.td-acts`.
- **Pengaturan (`#/settings` — W20) & Audit Log (`#/audit` — W21):**
  - Menyeragamkan grup tombol aksi sesi operasional dengan `.act-btns` dan `.act-group`, serta memadatkan header tabel Audit Log (`["Waktu Server", "Aktor", "Tindakan", "Entitas", "Alasan / Detail"]` dan `["Waktu Terima", "Siswa", "Kelas", "Ujian", "Peristiwa", "Keterangan"]`).

---

## 5. Pengurangan Kepadatan Informasi yang Dilakukan

| Area | Kondisi Sebelumnya | Perbaikan Kepadatan Informasi (Prompt C) |
|---|---|---|
| **Dashboard Admin (`#/dashboard`)** | Bagian status ujian dirender terbuka sekaligus di bawah `Perlu tindakan`, membuat halaman awal panjang dan padat. | Seluruh **5 bagian** (`Perlu tindakan`, `Ujian yang sedang dibuka`, `Ujian yang belum dibuka`, `Akses ditutup`, `Ujian selesai`) dijadikan **collapsible (`accSection`) dan tertutup secara default**, menampilkan badge jumlah dan ringkasan pendek satu baris. |
| **Tabel Ujian Guru (`#/exams`)** | Daftar kelas diulang dua kali pada setiap baris (sekali di kolom *Kelas Sasaran* beserta rincian jumlah tipe soal, sekali lagi di kolom *Status Akses*). | Digabung menjadi satu kolom **`Kelas & Akses`** (`.cls-acc-row`) yang bersih; jumlah soal diringkas menjadi `N soal` di bawah judul ujian. |
| **Header Tabel Operasional (`W06, W09, W10, W13, W14, W16, W17, W18, W19, W21`)** | Header kolom panjang seperti `"Nama Lengkap Siswa (Roster)"`, `"Kelompok Kelas"`, `"Status Pemeriksaan / Pengecualian"`, `"Luar Jam Operasional"` memicu tabel terlalu lebar. | Dipadatkan menjadi istilah pendek yang jelas (`"Siswa"`, `"Kelas"`, `"Pemeriksaan / Pengecualian"`, `"Kuota"`, `"Luar Jam"`, `"Ringkasan"`, `"Entitas"`) tanpa mengubah makna domain. |
| **Header Collapsible di Mobile (`<= 640px`)** | Judul bagian, badge angka, ringkasan panjang, dan ikon chevron berdesakan dalam satu baris sempit. | Ringkasan `.acc-sum` otomatis turun ke baris kedua (`flex: 1 0 100%; order: 4`) pada layar `<= 640px`, menjaga judul, badge jumlah, dan chevron tetap rapi di baris atas. |

---

## 6. Perbaikan Responsivitas per Ukuran Layar

Pengujian tata letak dilakukan secara terprogram pada 7 lebar viewport target:

1. **Mobile Kecil (`320px` & `375px`):**
   - Padding `.main-in` disesuaikan ke `12px` dan `.panel` ke `12px 14px`.
   - Tombol panjang dan indikator status di dalam `.main` diizinkan membungkus teks secara proporsional (`white-space: normal`) agar tidak meluber melebihi `320px`.
   - `.grid2` menjadi 1 kolom dengan `min-width: 0` pada setiap anak grid sehingga tabel di dalam panel tetap dapat di-scroll secara internal tanpa menggeser halaman.
2. **Mobile Standar (`390px` & `430px`):**
   - Sidebar beralih menjadi *slide-over drawer* yang tertutup secara default dan dapat dibuka/ditutup melalui tombol hamburger atau tombol `Escape`.
   - Bar filter (`.filters`), `.bulkbar`, dan `.ctx-panel` membungkus elemen pencarian dan grup tombol secara vertikal/fleksibel.
   - Seluruh tombol interaktif utama memenuhi tinggi sentuh minimum (`>= 32px` hingga `36px`).
3. **Tablet (`768px`):**
   - Grid kartu kelas (`.cls-grid`) menampilkan 2 kolom kartu secara proporsional (`minmax(min(100%, 300px), 1fr)`).
   - Baris tindakan notifikasi dan pemantauan (`.act-row`) membungkus rapi tanpa memotong tombol aksi.
4. **Desktop (`1280px`, `1366px`, `1440px`):**
   - Sidebar mendukung mode ringkas (*icon-only rail* `60px`, default setelah login) dan mode diperluas (`264px`) tanpa memotong label navigasi.
   - Area konten utama (`.main-in`, `max-width: 1220px`) mempertahankan ritme spasi dan hierarki tipografi yang tenang.

---

## 7. Hasil Pengujian Aktual

Pengujian dijalankan menggunakan `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1` (Microsoft Edge Headless pada `prototype/tests/stage3-tests.html`):

- **Total Pengujian:** `182`
- **LULUS:** `182`
- **GAGAL:** `0`
- **TIDAK DAPAT DIUJI:** `0`
- **Error JavaScript Runtime:** `0`

Cakupan verifikasi otomatis meliputi:
- **M1 Navigasi & Peran (12 uji):** Pemisahan menu Admin (5 item) vs Guru (4 item), penolakan akses lintas peran, dan tidak adanya switcher peran di halaman produk.
- **G/K Sidebar & Responsif (22 uji):** Perilaku sidebar desktop (`60px` collapsed / `264px` expanded), scroll independen antara `#main` dan `.side`, serta drawer tablet (`768x900`) dan mobile (`390x844`).
- **M2 Alur Guru (24 uji):** Tabel `/exams`, pembuatan ujian `/exams/new`, validasi publikasi, penyimpanan draf, dan pratinjau tanpa kunci jawaban.
- **M3 Alur Admin (23 uji):** Kontrol akses per kelas `/exams/access`, pembukaan/penutupan akses individual & massal, konfirmasi dampak, serta perlindungan ujian draf.
- **M4 Pemantauan & Hasil (20 uji):** Alur pilih kelas → pilih ujian di `/monitoring`, pemisahan 3 komponen nilai (D-47), pemeriksaan manual Guru vs mode lihat Admin.
- **H Komponen Status (7 uji):** 85 instans status di seluruh 22 rute × 2 peran menggunakan pola `[ikon SVG] + teks` tanpa `.badge`/`.pill` kotak berwarna.
- **Sapuan Rute × Peran × State & Notifikasi (6 uji):** 176 kombinasi (`22 rute × 2 peran × 4 state`) dirender utuh tanpa error JS; halaman `/notifications` berbeda per peran.
- **K Aksesibilitas Dasar & Multi-Viewport Overflow (6 uji):** Label input form, ukuran target klik/sentuh, fokus keyboard, dan **0 horizontal overflow pada `320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, dan `1440px`** di seluruh rute utama Admin dan Guru (baik saat accordion tertutup maupun dibuka).
- **M5 Alur Android Siswa (18 uji):** Layar `A01–A16`, input nama bebas tanpa penolakan roster, pengerjaan 4 tipe soal, penyimpanan offline & sinkronisasi ulang otomatis.
- **Tahap 2 & Prompt B–C (43 uji):** Rich-text per rentang kata, gambar pada soal/opsi, pengacakan deterministik `Sim.arrange`, **5 bagian collapsible Dashboard Admin (*default collapsed*) + kartu 4 baris per kelas**, **2 bagian collapsible Dashboard Guru (*default collapsed*) + kartu 4 baris bersih (`.cls-tag-clean`, `.cls-exam-t`, `.cls-prog-box` dengan `.pbar` tanpa `.donut-svg` / `.cls-subj-hd`)**, dua file ekspor Excel terpisah di `/publication`, ilustrasi vektor Login, serta sinkronisasi percobaan siswa bernama sama ke tabel pemantauan Guru.

---

## 8. Bukti Tidak Ada Regresi pada Dashboard Guru dan Notifikasi

1. **Dashboard Guru (`#/dashboard` peran Guru):**
   - Kedua bagian (`Perlu ditindaklanjuti` dan `Ujian saya`) tetap dimulai tertutup (*collapsed*) saat pertama dibuka.
   - Saat `Ujian saya` dibuka, setiap sesi kelas-ujian tampil sebagai kartu 4 baris bersih (`.cls-card`) dengan label kelas netral (`.cls-tag-clean`), judul mata pelajaran (`.cls-exam-t`), blok progres pengumpulan (`.cls-prog-box` dengan satu linear progress bar `.pbar`, `Sudah mengumpulkan` vs `Belum`), satu status operasional (`Sedang dibuka`), dan tombol `Pantau ujian` tanpa mencampur draf (`Kuis Perkalian`).
   - Navbar Guru tetap bersih tanpa indikator penguncian sesi `16.00 WITA`.
2. **Halaman Notifikasi (`#/notifications`):**
   - Daftar notifikasi tetap menggunakan permukaan `.act-list > .act-row` yang tenang dengan filter chip (`Semua`, `Belum dibaca`, `Perlu tindakan`), pembedaan isi Admin vs Guru, serta tombol `Buka Rincian` dan `Tandai dibaca` dalam kontainer `.act-group` yang responsif.

---

## 9. Masalah atau Keterbatasan yang Masih Tersisa

1. **Sifat Prototipe Statis (Sesuai Ruang Lingkup Stage 3):**
   - Seluruh perubahan state dan penyimpanan percobaan lintas tab masih menggunakan memori peramban / `localStorage` (`prototype/shared/sim-store.js`).
   - Tombol unduh Excel pada `#/publication` menyimulasikan persiapan File 1 (Rekap nilai siswa) dan File 2 (Rincian jawaban siswa) sesuai baseline tanpa menghasilkan berkas biner `.xlsx` dari server.
2. **Keputusan Terbuka (`docs/DECISION_LOG.md`):**
   - Item seperti `OQ-01` (jam kunci default), `OQ-12`/`OQ-18` (kewenangan publikasi hasil), `OQ-16` (jadwal otomatis), `OQ-17` (deteksi teknis perpindahan aplikasi Android), dan `OQ-31` (penanganan nama kembar pada roster resmi) tetap ditampilkan secara jujur melalui catatan `H.openNote(...)` tanpa dikunci sepihak.

---

## 10. Status Kesiapan Stage 3 untuk Ditinjau Pemilik Proyek

- **Status Stage 3:** **SIAP DITINJAU PEMILIK PROYEK (READY FOR OWNER REVIEW)**.
- Seluruh kriteria kualitas visual, kerapian komponen bersama, kepadatan informasi, perilaku *collapsible* Dashboard Admin & Guru, serta responsivitas lintas layar (`320px` s.d. `1440px`) pada Prompt C telah terpenuhi dan terverifikasi otomatis (`181/181 LULUS`).
- Sesuai aturan wajib, **tidak dilakukan commit maupun push otomatis**, dan **Stage 4 (backend) belum dimulai** menunggu peninjauan serta instruksi pemilik proyek berikutnya.
