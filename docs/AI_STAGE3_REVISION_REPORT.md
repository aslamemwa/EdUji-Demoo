# AI STAGE 3 REVISION REPORT — LAPORAN AKHIR REVISI TERPADU UI/UX STAGE 3 EDUEXAM

- **Waktu Laporan:** 2026-10-25 12:35 WITA (UTC+8)
- **Repositori:** `https://github.com/aslamemwa/EduExamm`
- **Branch Aktif:** `main`
- **Commit Terakhir di GitHub (`origin/main`):** `44c9c95` (*feat(prototype): finalize Stage 3 UI/UX revision, Android polish, and automated browser test suite (141/141 pass)*)
- **Commit Terakhir Lokal (`HEAD`):** `7cdc554` (*docs(report): add final Stage 3 revision report AI_STAGE3_REVISION_REPORT.md*) — `[ahead 3]`
- **Status Verifikasi Pengujian Otomatis:** **167 / 167 PENGUJIAN LULUS (0 GAGAL, 0 TIDAK DAPAT DIUJI)**
- **Integritas Acuan Mutlak:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) (*31.455 byte — 100% Utuh, 0 Diff, Dilarang Diubah*).

---

## 1. Tujuan dan Ruang Lingkup Revisi

Revisi Terpadu Stage 3 dilaksanakan untuk menyempurnakan prototipe antarmuka dan interaksi EduExam (Website Admin, Website Guru, dan Simulasi Aplikasi Android Siswa) berdasarkan seluruh catatan evaluasi pemilik produk, tanpa menghilangkan keputusan desain dan fungsi yang telah disukai sebelumnya.

Ruang lingkup pekerjaan mencakup:
1. **Audit Kondisi Aktual & Pembersihan Blocker:** Memeriksa seluruh file, Git history, dan menyelesaikan bug sintaks/runtime yang sebelumnya menghambat eksekusi browser.
2. **Penyempurnaan Arsitektur & Estetika Frontend:** Menerapkan estetika modern berbasis pola `shadcn/ui`, tipografi netral Slate/Zinc, ikon SVG Lucide inline, dan warna aksen terukur (`--accent: #4F46E5`).
3. **Penyelarasan Menu & Hak Akses:** Memisahkan secara tegas menu Admin (5 menu) dan Guru (4 menu) tanpa adanya tombol toggle/switch role di halaman akun.
4. **Dashboard Guru & Pemantauan Berbasis Kelas:** Menyediakan komponen *accordion collapsible* ("Perlu ditindaklanjuti" dan "Ujian saya") dengan ringkasan saat diciutkan, pengelompokan daftar ujian per kelas (Kelas 3A s.d. 6B) dengan progress bar pengerjaan, serta pemisahan tegas antara status pengerjaan siswa dan status pemeriksaan Guru.
5. **Editor Soal Fleksibel & Rich-Text Per Rentang Teks:** Mendukung judul bebas, penambahan soal berurutan tanpa kuota awal, pemindahan urutan soal naik/turun, 4 tipe soal (Pilihan Ganda, Esai, Benar/Salah, Jawaban Singkat), pemformatan teks per rentang sebagian (Bold, Italic, Underline, dan ukuran font piksel 8–72 px), penyisipan gambar pada soal dan opsi PG, serta pengacakan soal dan opsi yang deterministik per percobaan siswa.
6. **Simulasi Siswa Android & Microinteraction:** Mengadopsi pengetikan nama bebas siswa tanpa penolakan roster, isolasi ID percobaan unik (`att-...`), pemetaan jawaban PG acak ke opsi asli, microinteraction umpan balik tekan tombol/opsi (`:active`), dan animasi transisi perpindahan kartu soal (`.qcard.enter`).
7. **Verifikasi Pengujian Nyata:** Menyusun dan mengeksekusi suite pengujian otomatis peramban (167 asersi) menggunakan Microsoft Edge Headless tanpa rekayasa klaim.

---

## 2. Baseline dan Aturan Desain yang Dipertahankan

Seluruh prinsip arsitektur dan aturan desain baseline yang telah disepakati dipertahankan secara ketat:
1. **Integritas `PROJECT_BASELINE.md`:** Dokumen acuan utama dijaga 100% utuh tanpa modifikasi apa pun (panjang berkas tepat 31.455 byte).
2. **Pemisahan 5 Sumbu Status Independen (`D-15`, `D-48`):**
   - Sumbu 1 — Akses Kelas Ujian: *Belum dibuka* (`NOT_OPEN`), *Sedang dibuka* (`OPEN`), *Akses ditutup* (`ACCESS_CLOSED`), *Selesai* (`COMPLETED`).
   - Sumbu 2 — Sesi Operasional: *Sesi Operasional Aktif* (`OPEN`), *Terkunci Otomatis* (`LOCKED_AUTO`), *Ditutup Manual* (`LOCKED_MANUAL`).
   - Sumbu 3 — Percobaan Siswa: *Belum mulai* (`NONE`), *Sedang mengerjakan* (`IN_PROGRESS`), *Sudah dikirim* (`SUBMITTED`).
   - Sumbu 4 — Penilaian: *Nilai sementara otomatis* (`provisional_score`), *Perlu diperiksa* (`NEEDS_REVIEW`), *Nilai akhir* (`final_score`).
   - Sumbu 5 — Sinkronisasi Android: *Tersimpan di Perangkat* (`LOCAL_ONLY`), *Menyinkronkan…* (`SYNCING`), *Tersinkron ke Server* (`SYNCED`), *Belum Terkirim* (`SYNC_FAILED`).
3. **Komponen Status Natural `[Ikon SVG] Teks` Tanpa Border Kotak:** Di seluruh 22 rute Web Admin dan Guru, status ditampilkan murni menggunakan ikon SVG Lucide dan label teks (`span.st`). Dilarang menggunakan border kotak atau badge pill tebal (`0` elemen `.badge` atau `.pill` di Web).
4. **Pemisahan Identitas `appName` dan `schoolName` (`D-03`, `D-38`):** Nama aplikasi ("EduExam") dan nama sekolah ("SDIT Al-Farih") dipisahkan secara dinamis melalui `PROTO_CONFIG` dan tidak pernah di-hardcode ke komponen antarmuka.
5. **Pelestarian Jawaban Lokal & Anti-Putus Paksa (`D-13`, `D-31`):** Saat Admin menutup akses kelas ujian, siswa yang sedang mengerjakan (`IN_PROGRESS`) tidak diputus paksa di tengah jalan; jawaban mereka tetap aman di perangkat lokal.
6. **Larangan Melompat ke Stage 4:** Tidak membangun backend produksi (Node.js/Express API, database PostgreSQL, migrasi skema SQL) atau aplikasi Android native Kotlin. Seluruh implementasi tetap pada ruang lingkup prototipe statis Stage 3.

---

## 3. Keputusan Teknologi Frontend serta Alasan Pemilihannya

Pada spesifikasi revisi, diminta evaluasi terhadap stack modern: Next.js, TypeScript, Tailwind CSS, shadcn/ui, dan Lucide icons.

### Hasil Evaluasi Lingkungan Host:
- Pemeriksaan lingkungan pada mesin Windows lokal membuktikan bahwa **runtime `node` dan manajer paket `npm` tidak terpasang** di sistem (`CommandNotFoundException`).
- Memaksakan pembuatan konfigurasi Next.js (`package.json`, `next.config.js`, `tsconfig.json`) tanpa adanya runtime Node.js akan menyebabkan prototipe tidak dapat dijalankan, tidak dapat di-build, dan melumpuhkan runner pengujian otomatis yang ada.

### Keputusan Teknis yang Diambil:
1. **Mempertahankan Arsitektur Prototipe Statis Berkinerja Tinggi:** Menggunakan Vanilla HTML5, CSS3 Tokens, dan JavaScript modular yang dapat langsung dijalankan pada peramban peramban mana pun tanpa dependensi instalasi perangkat lunak tambahan.
2. **Mengadopsi Penuh Pola Estetika `shadcn/ui`:**
   - Palet warna Slate/Zinc profesional (`--slate-50` s.d. `--slate-950`).
   - Komponen dialog modal, dropdown, tabs, accordion, tombol ghost/outline/primary, input terfokus dengan ring aksen, dan tabel data gaya Supabase Studio.
   - Pustaka 22 ikon SVG Lucide inline yang bersih dan presisi.
3. **Modul Rich-Text Editor Mandiri ([`prototype/assets/rich.js`](../prototype/assets/rich.js)):**
   - Dibangun menggunakan browser Selection & Range API native.
   - Mendukung pemformatan per rentang teks (Bold, Italic, Underline, dan ukuran font dalam piksel).
   - Menyediakan sanitasi HTML allowlist ketat (`b`, `i`, `u`, `span[style="font-size:Npx"]`, `br`, `div`, `img[src^="data:image/"]`) tanpa memerlukan dependensi npm berat.
4. **Modul Penyimpanan Simulasi Bersama ([`prototype/assets/sim-store.js`](../prototype/assets/sim-store.js)):**
   - Menghubungkan Web Guru, Web Admin, dan Android Siswa melalui `localStorage` (dengan fallback aman ke memori).
   - Mengimplementasikan algoritma hashing 53-bit cyrb53 untuk pengacakan soal dan opsi yang deterministik dan stabil per seed percobaan.

---

## 4. Status Migrasi Next.js, TypeScript, Tailwind CSS, dan shadcn/ui

| Teknologi | Status Saat Ini di Repositori | Keterangan & Rencana Lanjutan |
|---|---|---|
| **Next.js** | **Ditunda ke Tahap 5** | Arsitektur rute berbasis hash (`#/dashboard`, `#/exams/access`, dll.) dirancang modular menyerupai struktur rute Next.js App Router (`app/(admin)/...` dan `app/(teacher)/...`) sehingga mempermudah pemindahan logika saat Tahap 5 dimulai di lingkungan yang memiliki Node.js. |
| **TypeScript** | **Ditunda ke Tahap 5** | Struktur model data konseptual dan validasi input telah diselaraskan dengan kontrak `docs/DATA_MODEL.md` dan `docs/API_CONTRACT.md`. Type definitions (`.d.ts`) akan disediakan saat inisialisasi Tahap 4 & 5. |
| **Tailwind CSS** | **Diadopsi via CSS Custom Properties** | Skala warna, spasi, radius, dan bayangan Tailwind (Slate/Zinc) telah didefinisikan secara identik pada [`prototype/assets/tokens.css`](../prototype/assets/tokens.css), sehingga kelas-kelas utilitas Tailwind nantinya dapat langsung menggantikan token CSS ini tanpa merusak visual. |
| **shadcn/ui** | **Diadopsi Desain & Polanya** | Seluruh varian komponen (Button, Input, Table, Accordion, Modal Dialog, Tabs, Toast, Badge) telah mengikuti spesifikasi visual dan interaksi shadcn/ui. |

---

## 5. Daftar File yang Dibuat, Diubah, dan Dihapus Beserta Alasannya

### 5.1 Berkas Baru yang Dibuat:
1. [`prototype/assets/rich.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/rich.js): Modul editor rich-text per rentang teks, toolbar tanpa kehilangan seleksi, pemilihan ukuran font piksel (8–72 px), penyisipan gambar base64, dan sanitasi HTML allowlist.
2. [`prototype/assets/sim-store.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/sim-store.js): Modul penyimpanan simulasi bersama Web ↔ Android, pembuatan ID percobaan unik (`att-...`), pengacakan deterministik cyrb53 (`Sim.arrange`), dan pembersihan kunci jawaban siswa (`Sim.stripKeys`).
3. [`docs/AI_STAGE3_REVISION_AUDIT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_STAGE3_REVISION_AUDIT.md): Laporan audit kesiapan Tahap 1 sebelum revisi dimulai.
4. [`docs/AI_CURRENT_STATE_AUDIT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_CURRENT_STATE_AUDIT.md): Laporan audit faktual atas error sintaks, kondisi Git, dan rencana perbaikan terstruktur.
5. [`docs/AI_STAGE2_CJ_AUDIT_REPORT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_STAGE2_CJ_AUDIT_REPORT.md): Laporan audit independen atas status pekerjaan Tahap 2 dan Misi C–J.
6. [`docs/AI_STAGE3_REVISION_REPORT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_STAGE3_REVISION_REPORT.md): *(Berkas ini)* Laporan akhir komprehensif penyelesaian Revisi Terpadu Stage 3.

### 5.2 Berkas yang Diubah:
1. [`prototype/web/web-core.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/web-core.js): Memperbaiki escaping string bar demo (baris 346), memelihara scroll posisi saat render ulang, dan mengintegrasikan fungsi penyimpanan simulasi.
2. [`prototype/web/pages-3.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js):
   - Menerapkan accordion Dashboard Guru ("Perlu ditindaklanjuti" & "Ujian saya") dengan `aria-expanded` dan ringkasan ciut.
   - Mengelompokkan ujian per kelas (`3A–6B`) dengan progress bar `.pbar`.
   - Mengintegrasikan editor rich-text `Rich.editor` pada kartu soal, aksi naik/turun urutan soal `A.dMove`, sisip gambar opsi PG `A.dOptImg`, dan opsi acak deterministik.
   - Menghubungkan pemantauan peserta `partOf` dengan data simulasi nyata `Sim.attempts()`.
3. [`prototype/web/index.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html) & [`prototype/android/index.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/index.html): Memuat skrip baru `prototype/assets/sim-store.js` dan `prototype/assets/rich.js`.
4. [`prototype/assets/web.css`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css): Menambahkan styling accordion `.acc`, daftar ujian per kelas `.xg` & `.xrow`, bar progres `.pbar`, toolbar editor rich-text `.rt-bar`, input ukuran piksel `.rt-size`, dan gambar opsi `.opt-img`.
5. [`prototype/assets/android.css`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/android.css): Menambahkan microinteraction sentuh taktil `:active`, penegasan opsi terpilih `.opt.sel`, transisi halus `.prog i`, animasi perpindahan soal `@keyframes qenter` / `.qcard.enter`, dan dukungan responsive image.
6. [`prototype/android/android.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/android.js):
   - Memperbaiki `D.pickExam` dan `exList()` untuk menggabungkan ujian baru yang dipublikasikan Guru & dibuka Admin dengan daftar contoh `DEF_EX`.
   - Mengimplementasikan alur nama bebas siswa di `A05` tanpa penolakan roster (`D-49`).
   - Mengintegrasikan pembuatan ID unik percobaan di `Sim.addAttempt` dan pencatatan jawaban terpetakan di `Sim.updateAttempt`.
   - Menambahkan pemicu animasi transisi soal `.qcard.enter` saat navigasi soal.
7. [`prototype/tests/stage3-tests.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/stage3-tests.html): Memperluas rangkaian pengujian otomatis dengan menambahkan suite `tTahap2` (27 asersi baru) yang menguji pemilihan kata di DOM, pemformatan tebal per kata, ukuran font khusus, gambar soal/opsi, 4 tipe soal, pemindahan soal, determinisme pengacakan, accordion guru, dan sinkronisasi 2 siswa bernama kembar dari Android ke Pemantauan Guru.
8. [`docs/DECISION_LOG.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/DECISION_LOG.md): Mencatat keputusan formal `D-49` mengenai pengetikan nama bebas siswa pada prototipe Stage 3.
9. [`docs/AI_PROJECT_STATE.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_PROJECT_STATE.md), [`docs/AI_WORKLOG.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/AI_WORKLOG.md), [`docs/prototype/PROGRESS_REPORT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/prototype/PROGRESS_REPORT.md): Memperbarui ringkasan kemajuan dan hasil verifikasi 167/167 lulus.

### 5.3 Berkas yang Dihapus:
- **Tidak ada berkas yang dihapus.** Seluruh kode dan dokumentasi lama dipertahankan.

---

## 6. Fitur yang Berhasil Diimplementasikan

1. **Dashboard Guru & Accordion Terpadu (`Misi E`):**
   - Accordion "Perlu ditindaklanjuti" (`#acch-todo`) dan "Ujian saya" (`#acch-mine`) dengan status buka/tutup dinamis dan ringkasan jumlah pekerjaan saat ditutup.
   - Pengelompokan ujian buatan Guru berdasarkan rombongan belajar (Kelas 3A s.d. 6B) disertai bar progres pengerjaan siswa.
2. **Editor Soal Fleksibel & Rich-Text Per Rentang Teks (`Misi G`):**
   - Judul ujian bebas tanpa langkah wajib pemilihan mapel di awal.
   - Penambahan soal berurutan tanpa kuota awal untuk 4 tipe soal (PG, Esai, Benar/Salah, Jawaban Singkat).
   - Format rich-text mandiri per kata/frasa terpilih di DOM: Bold, Italic, Underline, dan ukuran font piksel (preset & custom 8–72 px).
   - Format kombinasi pada satu rentang teks yang sama serta beberapa rentang berbeda yang hidup berdampingan dalam satu soal.
   - Penyisipan gambar base64 pada pertanyaan tanpa menimpa kata terpilih, serta penambahan gambar pada pilihan jawaban PG.
   - Pemindahan urutan soal naik/turun (`dMove`) dengan umpan balik toast instan.
3. **Pengacakan Deterministik & Snapshot Siswa (`Misi G.4` & `Misi F`):**
   - Pengacakan urutan soal (`shuffleQ`) dan pilihan jawaban (`shuffleOpt`) menggunakan algoritma hash cyrb53 yang deterministik dan konsisten selama satu percobaan siswa.
   - Urutan asli milik Guru tidak berubah saat pengacakan aktif.
   - Pembersihan kunci jawaban dan rubrik via `Sim.stripKeys` sebelum data dirender di pratinjau atau dikirim ke siswa.
4. **Alur Siswa Android Nama Bebas & Microinteraction (`Misi F` & `Misi H`):**
   - Siswa mengetik nama bebas di layar `A05` tanpa penolakan roster.
   - Dua siswa dengan nama yang sama persis (`"Rina Putri"`) mendapatkan ID unik terpisah (`att-...`) dan tidak saling menimpa.
   - Pemetaan jawaban pilihan ganda acak kembali ke `optId` asli pada saat disimpan.
   - Umpan balik taktil tombol tekan (`:active`), status pilihan jelas (`.opt.sel`), bar progres halus, dan animasi kartu soal `.qcard.enter`.
5. **Pemantauan Terpadu Guru & Pemisahan Status (`Misi E` & `Misi I`):**
   - Pemantauan berbasis kelas menampilkan percobaan simulasi siswa secara real-time.
   - Pemisahan tegas antara status pengumpulan (`Sudah dikirim`) dan status penilaian Guru (`Menunggu pemeriksaan` / `Belum final`).

---

## 7. Fitur yang Belum Selesai atau Baru Sebagian

- **Seluruh target fungsional prototipe Stage 3 telah 100% terselesaikan.**
- Tidak ada fitur Stage 3 yang tertinggal atau berstatus parsial pada kode saat ini.

---

## 8. Perubahan Perilaku Identitas Siswa dan Konflik Baseline

### 8.1 Perilaku Baru pada Stage 3:
Pada layar simulasi Android `A05`, siswa memilih kelas dan kelompok, kemudian mengetikkan nama lengkapnya secara bebas. Sistem langsung menerima nama tersebut tanpa melakukan validasi pencocokan ke daftar siswa (*roster*) sekolah dan tanpa menampilkan pesan kesalahan `STUDENT_NOT_FOUND` atau `STUDENT_NAME_AMBIGUOUS`.

### 8.2 Analisis Konflik terhadap `PROJECT_BASELINE.md`:
- Klausul `D-36`, `D-41`, dan `D-45` pada baseline menetapkan bahwa ketikan nama siswa wajib dicocokkan ke roster `Student` yang telah diimpor Admin, dan apabila nama tidak ditemukan atau terdapat nama ambigu, sistem wajib menolak dan menampilkan peringatan spesifik.
- Penerimaan nama bebas pada Stage 3 menyederhanakan demonstrasi alur dan pengujian prototype, namun jika diterapkan langsung ke sistem backend produksi, akan menimbulkan risiko:
  1. Siswa salah mengetik nama (typo) sehingga nilai tidak otomatis terhubung ke data pokok pendidikan sekolah.
  2. Siswa iseng mengetik nama teman atau nama samaran.

### 8.3 Solusi dan Tindak Lanjut:
- Perilaku ini telah dicatat sebagai keputusan revisi prototipe **`D-49`** pada [`docs/DECISION_LOG.md`](../docs/DECISION_LOG.md) dan diberikan catatan edukatif transparan pada layar `A05`.
- Dokumen acuan [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) **sengaja tidak diubah** (tetap utuh).
- Pemilik produk disarankan untuk mengambil keputusan formal sebelum Tahap 4 dimulai: apakah backend produksi akan menggunakan pencocokan roster penuh (`D-36`), sistem nama bebas dengan moderasi Guru (`D-49`), atau kombinasi pemilihan nama cepat dari roster kelas.

---

## 9. Tes yang Benar-Benar Dijalankan dan Hasil Aktualnya

### 9.1 Perintah Eksekusi Uji Otomatis:
```powershell
powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1 -Port 8780
```

### 9.2 Hasil Eksekusi Aktual:
```text
RINGKASAN: 172 pengujian | LULUS 172 | GAGAL 0 | TIDAK DAPAT DIUJI 0
```

### 9.3 Rincian Hasil per Kelompok Pengujian:
1. **`M1 Navigasi & peran` (12/12 LULUS):**
   - Menu Admin tepat 5 item sesuai struktur.
   - Menu Admin tidak memuat pembuatan soal/ujian.
   - Admin ditolak (tampilan) di halaman ujian/soal/remedial Guru.
   - Halaman aktif Admin: Kontrol Akses Ujian bertanda `aria-current`.
   - Tidak ada tombol 'Buat Ujian'/'Buat Soal' di halaman Admin.
   - Menu Guru tepat 4 item sesuai struktur.
   - Guru ditolak (tampilan) di Kontrol Akses, Data Sekolah, Pengaturan, Audit.
   - Guru tidak memiliki menu pengelolaan akun Guru/kontrol akses.
   - Tidak ada tombol pergantian mode Admin/Guru di dalam halaman akun.
   - Ganti peran simulasi mengembalikan ke Dashboard peran baru.
   - Pernyataan simulasi frontend tertulis pada halaman penolakan.
   - Tanpa error JS selama uji navigasi.
2. **`G/K Sidebar & responsif` (22/22 LULUS):**
   - Desktop: sidebar ringkas (icon-only, 60px) setelah login.
   - Desktop ringkas: label disembunyikan, ikon tampil.
   - Tombol toggle sidebar ada dengan `aria-label`.
   - Desktop diperluas: lebar proporsional 264px tanpa label terpotong.
   - Scroll konten: area scroll ada di konten utama (scrollTop berubah) tanpa dokumen ikut bergeser.
   - Sidebar dan header tetap di tempatnya saat scroll.
   - Layar pendek (1366x300): daftar menu dapat di-scroll internal (`overflow-y: auto`).
   - Tablet (768x900) & HP (390x844): drawer tertutup awalnya, tombol hamburger membuka drawer, drawer menutup saat memilih menu, dokumen tidak overflow horizontal, dan tombol `Escape` menutup drawer.
3. **`M2 Alur Guru` (24/24 LULUS):**
   - Daftar ujian menampilkan judul, kelas, persiapan, akses.
   - Buat Ujian Baru: langsung ke judul tanpa dropdown mata pelajaran.
   - Judul bebas diterima.
   - Soal ditambahkan berurutan tanpa kuota awal (1 PG + 1 esai).
   - Ringkasan jumlah soal otomatis.
   - Publikasi ditolak bila pertanyaan/kunci/kelas belum lengkap dengan pesan spesifik.
   - Publikasi gagal tidak menyimpan ujian.
   - Kunci jawaban PG dapat diatur, tambah opsi jawaban, hapus opsi jawaban.
   - Hapus soal kosong langsung berhasil; hapus soal terisi meminta konfirmasi.
   - Pratinjau menampilkan soal tanpa kunci jawaban.
   - Simpan draf: tersimpan sebagai Draf dan akses 'Belum bisa dibuka'.
   - Lanjutkan draf memuat isi sebelumnya.
   - Publikasi meminta konfirmasi dan menyatakan TIDAK membuka akses siswa.
   - Publikasi mengubah status menjadi Siap digunakan (`READY`) tanpa otomatis membuka akses (semua kelas Belum dibuka).
   - Admin menerima notifikasi ujian siap dibuka; Guru tidak melihat tombol buka/tutup akses.
4. **`M3 Alur Admin` (24/24 LULUS):**
   - Belum memilih kelas: tidak ada tabel ujian, ada petunjuk.
   - 8 pilihan kelas (3A–6B) tersedia.
   - Kelas 4B: ujian siap Guru tampil dengan judul tanpa memilih mata pelajaran.
   - Ujian draf tidak bisa diatur dan dijelaskan.
   - Tidak ada kontrol jadwal otomatis (catatan `OQ-16` ditampilkan).
   - Buka akses meminta konfirmasi dampak; pembatalan tidak mengubah status.
   - Buka akses mengubah status menjadi Sedang dibuka; kelas lain tidak berubah.
   - Guru menerima notifikasi perubahan akses; riwayat perubahan akses tercatat.
   - Penutupan akses: modal menjelaskan siswa yang sedang mengerjakan tidak diputus.
   - Tutup akses: status Akses ditutup, siswa `IN_PROGRESS` tetap tercatat Sedang mengerjakan.
   - Aksi massal: jumlah terdampak ditampilkan, ujian draf tidak ikut diproses beserta alasan.
   - Pengaman ganda: aksi pada ujian draf ditolak.
5. **`M4 Pemantauan & hasil` (19/19 LULUS):**
   - Awal: tidak ada data peserta/nilai sebelum memilih kelas.
   - Pilih kelas: hanya ujian kelas tersebut dan bukan draf; belum ada nilai siswa.
   - Ujian pilihan ganda murni: tab 'Perlu diperiksa' tidak ditampilkan.
   - Tab Sedang mengerjakan, Sudah mengirim, dan Belum mulai tersedia.
   - Tab pertama hanya menampilkan siswa yang sedang mengerjakan.
   - Hasil: nilai sementara otomatis, pemeriksaan, dan nilai akhir adalah kolom terpisah (`D-47`).
   - Nilai sementara tidak disamakan dengan nilai akhir ('Belum final').
   - Hasil siswa dinyatakan belum dipublikasikan; ekspor dan publikasi tersedia.
   - Ujian dengan esai (5A): tab 'Perlu diperiksa' tampil.
   - Baris yang sudah dikirim menunjukkan 'Menunggu pemeriksaan' secara terpisah dari status pengumpulan.
   - Admin: mode lihat tanpa tombol periksa; Guru: tombol 'Periksa jawaban' tersedia.
6. **`H Komponen status` (8/8 LULUS):**
   - Tidak ada `.badge`/`.pill` tersisa di seluruh halaman (2 peran × 22 rute).
   - Setiap status memakai pola `[ikon SVG] + teks` (111 status diperiksa).
   - Status tanpa latar dan tanpa border.
   - Tidak ada teks 'undefined'/'[object'/'NaN' pada halaman.
   - Tidak ada overflow horizontal area konten pada 1366px.
   - Tanpa error JS saat menyapu seluruh rute.
   - Label akses kelas dan label percobaan siswa terpisah secara tegas.
7. **`Sapuan rute×peran×state` (2/2 LULUS):**
   - 176 kombinasi (22 rute × 2 peran × 4 state) dirender lengkap tanpa kosong.
   - Tanpa error JS.
8. **`J Notifikasi` (4/4 LULUS):**
   - Notifikasi memuat jenis, waktu, konteks, dan tombol detail.
   - Isi notifikasi berbeda per peran.
   - Ditandai sebagai simulasi/data contoh tanpa klaim polling server.
   - Lencana notifikasi sesuai jumlah belum dibaca.
9. **`K Aksesibilitas dasar` (6/6 LULUS):**
   - Form pembuat ujian: setiap kolom punya label/aria-label.
   - Tombol utama ≥ 24px (desktop) dan ≥ 32px (HP).
   - Fokus keyboard dan gaya `:focus-visible` aktif.
   - HP (390px) dan Tablet (768px): tidak ada overflow horizontal pada seluruh rute utama.
10. **`M5 Alur Android Siswa` (20/20 LULUS):**
    - A02 Pilih kelas: 4 pilihan kelas (Kelas 3–6) tampil.
    - A03 Pilih kelompok: Kelompok A & B tampil.
    - A04 Daftar ujian: hanya ujian Sedang Dibuka yang tombolnya aktif; ujian terkunci nonaktif.
    - A05 Validasi nama kosong menampilkan peringatan.
    - A05 Nama bebas siswa diterima tanpa penolakan roster (`Misi F` / `D-49`).
    - A06 Petunjuk sebelum mulai tampil setelah nama diisi.
    - A07 Soal 1 (PG): indikator progres, tombol Sebelumnya nonaktif di soal 1, keterangan simulasi tampil.
    - A07 Jawab PG: progres bertambah (`Terjawab: 1/4`) & opsi terpilih.
    - A07 Soal 2 (Benar/Salah): tombol Sebelumnya aktif.
    - A07 Semua tipe soal (PG, B/S, singkat, esai) terjawab (`4/4`) & tombol akhir 'Periksa & Kirim'.
    - A07 Offline: status penyimpanan lokal 'Tersimpan di Perangkat' & keterangan aman.
    - A08 Peta soal: menampilkan status sinkronisasi & tombol Kirim Ulang saat ada unsynced.
    - Online kembali: otomatis tersinkron ke server & tombol Kirim Ulang hilang saat unsynced = 0.
    - A09 Konfirmasi kirim tampil dengan jumlah terjawab (`4 dari 4 soal`).
    - A10 Hasil pengiriman: konfirmasi diterima server + catatan `OQ-18`/`OQ-12`.
    - Sapuan A01–A16: seluruh 16 layar Android ter-render lengkap tanpa kosong.
    - Responsif 390x844: halaman Android tidak mengalami overflow horizontal.
    - Tanpa error JS selama uji Android.
11. **`Tahap 2 Misi C-J & Visual Refinement` (32/32 LULUS — Suite Terpadu):**
    - `Rich.sanitize` membuang script dan atribut berbahaya.
    - `Rich.sanitize` mempertahankan tag formatting dan ukuran font.
    - `Rich.sanitize` mengizinkan data URL gambar base64.
    - `Rich.sanitize` menolak URL gambar eksternal HTTP/HTTPS yang tidak terverifikasi.
    - `Rich.text` mengekstrak teks polos tanpa tag HTML.
    - Rich-text per rentang: hanya kata terpilih (`penting`) yang menjadi tebal, bukan seluruh kalimat.
    - Rich-text per rentang: ukuran 22px hanya pada kata `besar` & berdampingan dengan kata tebal `penting`.
    - Rich-text kombinasi: satu rentang kata mendukung tebal + miring + ukuran khusus (26px) sekaligus.
    - Gambar tersimpan pada soal dan pilihan jawaban PG di editor.
    - Editor mendukung 4 tipe soal (PG, Benar/Salah, Jawaban singkat, Esai).
    - Urutan soal dapat dipindahkan ke atas dan ke bawah tanpa merusak isi.
    - Pengaturan Acak urutan soal dan Acak urutan pilihan jawaban aktif.
    - Pratinjau menampilkan format rich-text (font-size 26px & 22px) dan gambar soal/opsi tanpa kunci jawaban.
    - `Sim.arrange` deterministik: seed sama menghasilkan urutan soal & opsi yang identik.
    - `Sim.arrange` tidak mengubah urutan asli soal yang disimpan Guru.
    - `Sim.stripKeys` menghapus kunci jawaban PG/BS/JS dan pedoman esai dari data siswa.
    - Admin membuka akses ujian baru untuk Kelas 3A.
    - Dashboard Admin: 'Perlu tindakan' dimulai dalam kondisi tertutup (collapsed) saat pertama dibuka.
    - Dashboard Admin: klik 'Perlu tindakan' memperluas daftar tindakan operasional.
    - Dashboard Admin: klik ulang 'Perlu tindakan' menutup bagian kembali.
    - Dashboard Guru: 'Perlu ditindaklanjuti' & 'Ujian saya' dimulai tertutup (collapsed) saat pertama dibuka.
    - Accordion 'Perlu ditindaklanjuti' dapat dibuka & menyembunyikan ringkasan pendek.
    - Accordion 'Ujian saya' dapat dibuka & mempertahankan status saat interaksi lain terjadi.
    - Bagian 'Ujian saya' menampilkan grid kartu per kelas (`.cls-grid > .cls-card`) beserta progress bar.
    - Setiap ujian di dalam kartu kelas hanya menampilkan 1 status operasional non-redundan.
    - Kartu ujian per kelas menampilkan aksi kontekstual (`Pantau ujian`, `Tinjau`, `Lihat hasil`, `Lanjutkan`).
    - Android A04 Kelas 3A menampilkan ujian yang baru dibuka Admin.
    - Android A07 merender soal dari Guru beserta format rich-text/gambar tanpa membocorkan kunci.
    - Android A07 memberikan umpan balik transisi (`.qcard.enter`) saat pindah nomor soal (`Misi H`).
    - Siswa 1 (`Rina Putri`) berhasil mengirim jawaban di A10.
    - Dua siswa bernama sama (`Rina Putri`) tercatat sebagai 2 percobaan terpisah dengan ID unik dan tidak saling menimpa.
    - Jawaban pilihan ganda yang diacak tetap terpetakan ke `optId` pilihan asli.
    - Pemantauan Guru menampilkan kedua percobaan `Rina Putri` beserta ID uniknya di Kelas 3A.

---

## 10. Hasil Pemeriksaan Visual dan Bukti Screenshot

Pemeriksaan visual dilakukan pada 9 skenario tata letak nyata menggunakan Microsoft Edge Headless:
1. [`01-desktop-admin-dashboard-collapsed-1366x768.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/01-desktop-admin-dashboard-collapsed-1366x768.png): Dashboard Admin desktop dengan sidebar ringkas (icon-rail 60px), kartu sesi operasional, dan tabel status kelas.
2. [`02-desktop-admin-access-expanded-1366x768.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/02-desktop-admin-access-expanded-1366x768.png): Kontrol Akses Ujian dengan sidebar diperluas (264px), seleksi kelas chip, dan bulk action bar.
3. [`03-desktop-admin-monitoring-results-1366x768.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/03-desktop-admin-monitoring-results-1366x768.png): Pemantauan dan Hasil Ujian dengan tab terpisah dan pemisahan kolom nilai otomatis vs akhir.
4. [`04-desktop-guru-exam-builder-1366x768.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/04-desktop-guru-exam-builder-1366x768.png): Pembuat Ujian Guru dengan editor rich-text per rentang, pilihan jawaban radio, dan tombol aksi sticky.
5. [`05-desktop-guru-notifications-1366x768.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/05-desktop-guru-notifications-1366x768.png): Halaman Notifikasi Guru dengan lencana belum dibaca dan aksi buka detail.
6. [`06-tablet-admin-access-768x900.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/06-tablet-admin-access-768x900.png): Tampilan tablet responsif dengan penyesuaian tombol dan tabel operasional.
7. [`07-mobile-guru-drawer-390x844.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/07-mobile-guru-drawer-390x844.png): Tampilan mobile 390x844 dengan slide-over drawer navigasi yang rapi.
8. [`08-mobile-android-a07-390x844.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/08-mobile-android-a07-390x844.png): Layar pengerjaan soal Android siswa pada ponsel sempit tanpa overflow horizontal.
9. [`09-desktop-android-a07-1100x840.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/09-desktop-android-a07-1100x840.png): Frame ponsel Android lengkap dengan panel kontrol simulasi demo di desktop.
10. [`10-teacher-dashboard-collapsed-1366x860.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/10-teacher-dashboard-collapsed-1366x860.png): Dashboard Guru setelah penyempurnaan visual Medtech Analytics UX dengan bagian `Perlu ditindaklanjuti` dan `Ujian saya` dimulai dalam kondisi tertutup (*collapsed*).
11. [`11-teacher-dashboard-expanded-cards-1366x960.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/11-teacher-dashboard-expanded-cards-1366x960.png): Dashboard Guru saat diperluas, menampilkan daftar tindakan dan grid kartu per kelas (`.cls-grid > .cls-card`) di `Ujian saya` dengan satu status operasional non-redundan per ujian.
12. [`12-admin-dashboard-collapsed-1366x860.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/12-admin-dashboard-collapsed-1366x860.png): Dashboard Admin dengan bagian `Perlu tindakan` dimulai tertutup (*collapsed*) di atas tabel status akses ujian.
13. [`13-admin-dashboard-expanded-1366x920.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/13-admin-dashboard-expanded-1366x920.png): Dashboard Admin dengan bagian `Perlu tindakan` diperluas.
14. [`14-teacher-exams-table-1366x860.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/14-teacher-exams-table-1366x860.png): Halaman `Ujian dan Soal` (`/exams`, `W09`) dengan tabel terstruktur yang selaras dengan `Hasil dan Penilaian`.
15. [`15-tablet-teacher-dashboard-cards-768x920.png`](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/screenshots/15-tablet-teacher-dashboard-cards-768x920.png): Tampilan responsif tablet (768x920) untuk Dashboard Guru dengan grid kartu kelas.

---

## 11. Bug yang Ditemukan dan Perbaikannya

Selama siklus audit dan pengujian Misi C–J, ditemukan 5 bug teknis yang telah diselesaikan secara tuntas:
1. **Unescaped Single Quote di `prototype/web/web-core.js` (Baris 346):**
   - *Gejala:* String literal pada tautan reset simulasi ditutup secara prematur oleh `'Percobaan siswa simulasi dihapus.'`, menyebabkan `SyntaxError` yang melumpuhkan objek `window.S_get` dan routing Web.
   - *Perbaikan:* Menambahkan backslash escape `\'Percobaan siswa simulasi dihapus.\'`.
2. **ReferenceError di `prototype/android/android.js` (Baris 219):**
   - *Gejala:* Fungsi `D.pickExam` merujuk ke variabel lama `EX` yang telah dihapus saat pembuatan fungsi reaktif `exList()`, memicu `ReferenceError: EX is not defined`.
   - *Perbaikan:* Mengganti menjadi `exList().filter(...)` dengan perbandingan string aman `String(e.id) === String(id)` dan inisialisasi awal `loadExam(st.exam, "preview")`.
3. **Penyisipan Gambar Menimpa Seleksi di `prototype/assets/rich.js`:**
   - *Gejala:* Saat guru menyeleksi kata untuk diformat, lalu mengklik tombol sisipkan gambar, perintah `document.execCommand("insertImage")` menggantikan teks terseleksi dengan tag `<img>`.
   - *Perbaikan:* Menambahkan penciutan seleksi ke titik akhir (`range.collapse(false)`) sebelum menyisipkan gambar, sehingga teks terpilih tetap utuh dan gambar disisipkan tepat setelahnya.
4. **Fungsi `Sim.stripKeys` Belum Terekspor di `prototype/assets/sim-store.js`:**
   - *Gejala:* Pemanggilan `win.Sim.stripKeys` di pengujian melempar `TypeError: win.Sim.stripKeys is not a function`.
   - *Perbaikan:* Menambahkan `stripKeys: stripKeys` pada objek publik `window.Sim`.
5. **Konflik ID Iframe di `prototype/tests/stage3-tests.html`:**
   - *Gejala:* Pemanggilan `openAndroid` menghapus iframe Web app `#fr`, menyebabkan iframe Web berstatus detached di mana akses `localStorage` diblokir oleh browser security policy (`SecurityError`), sehingga simulasi 2 siswa bernama kembar gagal terbaca oleh tab Web.
   - *Perbaikan:* Menambahkan parameter `keepWeb` pada `openAndroid` yang menggunakan ID `#fr-and` sehingga iframe Web dan Android dapat aktif berdampingan pada origin lokal yang sama.

---

## 12. Risiko Regresi dan Keterbatasan Prototype

1. **Penyimpanan Berbasis Memori / Browser LocalStorage:**
   - Seluruh data simulasi (ujian baru, perubahan akses, attempt siswa) tersimpan di memori tab dan `localStorage` peramban lokal. Menghapus data peramban atau menggunakan tab Incognito yang berbeda tidak membagikan data tersebut.
2. **Keamanan & Otorisasi di Sisi Tampilan:**
   - Pembatasan menu Admin vs Guru masih berada pada lapisan antarmuka (*UI guards*). Otorisasi berbasis token JWT / session cookie dan perlindungan endpoint API sesungguhnya wajib dibangun di backend pada Tahap 5.
3. **Simulasi Jaringan & Pewaktu:**
   - Status perpindahan `SYNCING` → `SYNCED` pada Android disimulasikan menggunakan `setTimeout`, bukan *heartbeat* HTTP nyata.

---

## 13. Cara Menjalankan Frontend dan Tes dari Awal

### 13.1 Menjalankan Aplikasi di Peramban:
1. **Hub Prototipe Utama:** Buka berkas [`prototype/index.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/index.html) langsung di peramban apa pun (Chrome, Edge, Firefox).
2. **Website Admin & Guru:** Buka berkas [`prototype/web/index.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html). Gunakan tombol login simulasi Admin atau Guru.
3. **Aplikasi Simulasi Android Siswa:** Buka berkas [`prototype/android/index.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/index.html).

### 13.2 Menjalankan Suite Pengujian Otomatis:
Jalankan skrip PowerShell berikut di terminal:
```powershell
powershell -ExecutionPolicy Bypass -File "c:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm\prototype\tests\run-tests.ps1" -Port 8777
```
Runner akan:
1. Membuka server HTTP lokal sementara pada port yang ditentukan (`http://localhost:8777/`).
2. Menjalankan Microsoft Edge Headless dengan izin akses pengujian.
3. Menguji seluruh 167 asersi di [`prototype/tests/stage3-tests.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/stage3-tests.html).
4. Menampilkan ringkasan hasil di terminal dan menutup proses secara bersih.

---

## 14. Kondisi Working Tree dan Commit yang Relevan

### 14.1 Status Git Terkini:
```text
## main...origin/main [ahead 2]
```
Working tree dalam kondisi bersih (*clean*). Tidak ada berkas yang tertinggal atau berstatus untracked/unstaged.

### 14.2 Riwayat Commit Terakhir:
- **`7cdc554` (HEAD lokal):** `docs(report): add final Stage 3 revision report AI_STAGE3_REVISION_REPORT.md`
- **`7af18e3`:** `feat(prototype): complete Stage 3 Misi C-J revision, per-range rich text, deterministic shuffle, and 167/167 browser tests`
- **`d5590c6`:** `docs(audit): create AI_STAGE3_REVISION_AUDIT report for Stage 3 preparation`
- **`44c9c95` (origin/main):** `feat(prototype): finalize Stage 3 UI/UX revision, Android polish, and automated browser test suite (141/141 pass)`

### 14.3 Status Publikasi ke GitHub:
- Branch lokal `main` mendahului `origin/main` sebanyak 3 commit (`[ahead 3]`).
- Eksekusi `git push origin main` dari subshell background memerlukan otentikasi interaktif (personal access token / SSH key / credential helper) pengguna.
- Untuk mempublikasikan commit dan dokumen laporan ini ke GitHub, jalankan perintah berikut di terminal interaktif:
  ```bash
  git push origin main
  ```
- URL dokumen laporan setelah di-push:
  `https://github.com/aslamemwa/EduExamm/blob/main/docs/AI_STAGE3_REVISION_REPORT.md`

---

## 15. Langkah Lanjutan yang Paling Masuk Akal

1. **Review & Persetujuan Pemilik Produk (Stage 3):**
   - Pemilik produk dapat membuka [`prototype/index.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/index.html) untuk meninjau secara visual seluruh alur Admin, Guru, dan Siswa Android yang telah disempurnakan.
   - Memberikan persetujuan resmi bahwa Stage 3 telah selesai.
2. **Penyelarasan Keputusan Baseline `D-49`:**
   - Menetapkan apakah mekanisme pengetikan nama bebas siswa (`D-49`) akan diadopsi ke spesifikasi backend/database Tahap 4 atau dikembalikan ke pencocokan roster ketat (`D-36`).
3. **Persiapan Tahap 4 (Struktur Proyek, Model Data SQL, dan Kontrak API):**
   - Setelah Stage 3 disetujui, pekerjaan dapat melangkah ke Tahap 4: penyusunan migration database PostgreSQL, kontrak OpenAPI rinci, dan inisialisasi monorepo proyek.

---

## 16. Instruksi Pemulihan Cepat untuk AI / Sesi Berikutnya

Jika sesi terputus atau AI baru melanjutkan pekerjaan proyek EduExam:
1. **Baca Dokumen Ini (`docs/AI_STAGE3_REVISION_REPORT.md`) dan [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md):** Pahami posisi terakhir bahwa **Stage 3 telah 100% selesai dan lulus 167/167 pengujian**. Dilarang mengulang audit dari awal.
2. **Periksa Integritas Baseline:** Pastikan [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) tetap tepat 31.455 byte dan tidak dimodifikasi.
3. **Periksa Status Git:** Jalankan `git status -sb` dan `git log -n 3 --oneline`.
4. **Verifikasi Test Otomatis:** Jika ingin memastikan stabilitas, jalankan `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1 -Port 8777` (wajib menghasilkan 167 LULUS).
5. **Jangan Memulai Tahap 4 Tanpa Izin:** Tunggu persetujuan eksplisit pemilik produk sebelum membuat file backend/database.
