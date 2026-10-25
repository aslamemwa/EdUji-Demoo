# AI RECOVERY REPORT — STAGE 3 VISUAL REFINEMENT & COMPLETION HANDOFF

**Waktu Laporan:** 2026-10-25 15:15 WITA (UTC+8)  
**Repositori GitHub:** `https://github.com/aslamemwa/EduExamm`  
**Branch Aktif:** `main`  
**Sumber Kebenaran Utama:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) *(31.455 byte — Utuh, Dilarang Diubah, 0 Diff)*  
**Dokumen Terkait:** [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md) · [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) · [`docs/AI_STAGE3_REVISION_REPORT.md`](AI_STAGE3_REVISION_REPORT.md) · [`docs/DECISION_LOG.md`](DECISION_LOG.md) · [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md)

---

## A. Session Metadata

- **Tanggal & Waktu Sesi:** 25 Oktober 2026, 13:30 – 15:15 WITA (UTC+8).
- **Branch Aktif:** `main` (melacak remote `origin/main` pada `https://github.com/aslamemwa/EduExamm.git`).
- **Commit Awal Sesi:** `35ea8824a8aba17dea718a47dfba7dab8aef6d6b` (*"docs(report): add final Stage 3 revision report AI_STAGE3_REVISION_REPORT.md"*).
- **Commit Akhir Sesi (Lokal):** `2729653` (*"feat(prototype): refine Stage 3 visual design per Medtech analytics UX reference and add completion recovery report"*).
- **Status Implementasi:** **SELESAI PENUH (COMPLETE)** untuk seluruh ruang lingkup penyempurnaan visual Stage 3 yang diotorisasi (referensi visual Medtech Platform Dashboard Analytics UX, collapsible sections default-collapsed di Dashboard Guru & Admin, class-grouped exam cards dengan status non-redundan dan aksi kontekstual di `Ujian saya`, penataan tabel terstruktur di `Ujian dan Soal`, serta penambahan asersi uji otomatis hingga 172/172 lulus).
- **Status Commit & Push:** Perubahan telah selesai di-commit di repositori Git lokal pada commit `2729653`. Push ke remote GitHub `origin/main` memerlukan autentikasi kredensial pengguna di terminal interaktif (dijelaskan rinci pada Bagian J).

---

## B. Project State Before Implementation

Sebelum sesi penyempurnaan visual ini dimulai:
1. **Kondisi Faktual Proyek:**
   - Proyek berada pada **Stage 3** (Prototipe UI/UX statis HTML, CSS, JavaScript di folder `prototype/`).
   - Sesi sebelumnya telah menyelesaikan revisi Misi C–J (rich-text editor per rentang teks `rich.js`, penyimpanan simulasi bersama dan pengacakan deterministik `sim-store.js`, accordion awal Dashboard Guru, alur nama bebas siswa `D-49` di Android `A05`, serta pemetaan jawaban PG acak).
   - Pengujian otomatis browser pada commit awal `35ea882` menghasilkan `167 LULUS, 0 GAGAL, 0 TIDAK DAPAT DIUJI` pada Microsoft Edge Headless (Port 8777).
2. **Arsitektur & Struktur Prototipe:**
   - Arsitektur tetap statis murni tanpa framework kompilasi (`index.html`, `prototype/web/index.html`, `prototype/android/index.html`, `prototype/assets/*.css`, `prototype/assets/*.js`, `prototype/web/*.js`).
   - Sesuai baseline `PROJECT_BASELINE.md`, belum ada backend produksi (Node.js/Express), database produksi (PostgreSQL), atau proyek native Android Kotlin (Tahap 4+ belum dimulai).
3. **Catatan Masalah Visual & Perilaku Sebelum Sesi Ini:**
   - *Collapsible sections* pada Dashboard Guru (`Perlu ditindaklanjuti` dan `Ujian saya`) sebelumnya dimulai dalam keadaan terbuka (`accOpen = { todo: true, mine: true }`), sehingga saat pertama kali login halaman langsung memanjang ke bawah.
   - Pada Dashboard Admin (`W04`), bagian `Perlu tindakan` masih berupa blok statis `<h2>Perlu tindakan</h2><div class="act-list">...</div>` yang tidak dapat diciutkan (*non-collapsible*).
   - Daftar ujian pada `Ujian saya` (Dashboard Guru) masih menggunakan tata letak baris tabel penuh (`.xrow`) yang kurang terstruktur sebagai kartu kelas.
   - Pada `Ujian saya`, terdapat dua status yang saling berkompetisi berdampingan pada ujian yang sama (mis. `Siap digunakan` dan `Sedang dibuka` muncul sekaligus pada baris yang sama).
   - Warna aksen dashboard sebelumnya menggunakan indigo tua generic (`#4F46E5`), kanvas latar belakang mendekati putih flat (`#F8FAFC`), dan belum memiliki kehalusan bayangan serta pembagian kartu seperti referensi visual Medtech.
4. **Kondisi Working Tree Awal:**
   - Working tree berada dalam kondisi bersih (*clean*) pada commit `35ea882`, tanpa berkas yang tertinggal atau berstatus uncommitted.

---

## C. Work Completed

Penyempurnaan visual dan perilaku yang diselesaikan pada sesi ini:

### 1. Penyelarasan Sistem Desain dengan Referensi Medtech Analytics UX
- **Masalah:** Tampilan sebelumnya terasa datar (*flat*) dengan kanvas latar dan kartu yang kontrasnya minim, serta warna aksen yang belum seimbang.
- **Perubahan UI:** 
  - Kanvas latar belakang utama diperbarui menjadi abu-abu netral sejuk yang tenang: `--bg-canvas: #F3F5F9`.
  - Permukaan kartu kerja dan panel menggunakan warna putih bersih yang kontras: `--bg-surface: #FFFFFF` dengan border halus `--border: #E3E8F0` dan radius sudut terukur (`--radius-md: 10px`, `--radius-lg: 12px`).
  - Latar sekunder halus `--bg-subtle: #F8FAFC` diterapkan pada header kartu kelas dan hover baris.
  - Warna aksen utama diperbarui menjadi biru-indigo terukur: `--accent` / `--web-primary: #3B5BDB`, dengan varian interaksi `--accent-hover: #2B44B8`, latar belakang lembut `--accent-soft: #EDF2FF`, dan ring fokus `--accent-ring: rgba(59, 91, 219, 0.22)`.
  - Sidebar navigasi aktif (`.nav-item.on`) menggunakan latar belakang `--accent-soft` dengan aksen bar kiri `inset 3px 0 0 var(--accent)` dan teks tebal yang tegas.
- **File Terdampak:** [`prototype/assets/tokens.css`](../prototype/assets/tokens.css), [`prototype/assets/web.css`](../prototype/assets/web.css).

### 2. Bagian Dapat Diciutkan (*Collapsible Sections*) Default-Collapsed pada Dashboard Guru & Admin
- **Masalah:** Beban kognitif tinggi saat pertama login karena seluruh daftar operasional dan ujian langsung terbuka panjang; Dashboard Admin tidak memiliki perilaku collapsible yang konsisten dengan Dashboard Guru.
- **Perubahan UI & Perilaku:**
  - **Dashboard Guru (`W05`):** Bagian **`Perlu ditindaklanjuti`** (`#acch-todo`, `#accb-todo`) dan **`Ujian saya`** (`#acch-mine`, `#accb-mine`) diatur untuk **selalu dimulai dalam kondisi tertutup (`collapsed` / `aria-expanded="false"`)** saat dashboard pertama kali dibuka atau setelah login baru (`A.resetAcc()`).
  - **Dashboard Admin (`W04`):** Bagian **`Perlu tindakan`** (`#acch-adminTodo`, `#accb-adminTodo`) kini dibungkus dengan komponen `accSection` yang identik (chevron indicator, judul, lencana jumlah butir operasional, dan teks ringkasan saat tertutup), serta **dimulai dalam kondisi tertutup (`collapsed`)**.
  - **Interaksi:** Mengklik header section atau chevron membuka konten; mengklik kembali menutupnya. Status buka/tutup disimpan di variabel state `accOpen` di memori sehingga tidak ter-reset secara tidak sengaja oleh interaksi lain di halaman (seperti membuka lonceng notifikasi atau toggle sidebar).
  - Teks ringkasan (`.acc-sum`) secara otomatis disembunyikan saat bagian terbuka dan ditampilkan saat bagian tertutup.
- **File Terdampak:** [`prototype/web/pages-3.js`](../prototype/web/pages-3.js), [`prototype/web/pages-1.js`](../prototype/web/pages-1.js), [`prototype/web/web-core.js`](../prototype/web/web-core.js), [`prototype/assets/web.css`](../prototype/assets/web.css).

### 3. Desain Ulang `Ujian saya` Menjadi Grid Kartu Per Kelas & Status Non-Redundan
- **Masalah:** Daftar ujian Guru sebelumnya disajikan sebagai daftar baris memanjang dengan duplikasi status yang membingungkan (`Siap digunakan` bersanding dengan `Sedang dibuka`).
- **Perubahan UI & Perilaku:**
  - Penyajian `Ujian saya` dirombak menjadi **grid kartu per kelas yang terstruktur** (`.cls-grid > .cls-card.xg`), mencakup kelompok kelas aktif (`Kelas 3A`, `Kelas 4A`, `Kelas 4B`, `Kelas 5A`, `Kelas 5B`).
  - Setiap kartu kelas memiliki header yang jelas (`.cls-card-h.xg-h`) dengan indikator titik aksen (`.cls-dot`), nama kelas, dan lencana ringkas jumlah ujian (`2 ujian`).
  - **Satu Status Non-Redundan:** Setiap entri ujian (`.cls-exam`) di dalam kartu kelas hanya menampilkan **1 indikator status operasional**:
    - Ujian draf: menampilkan status persiapan `Draf` (`H.B.prep("DRAFT")`).
    - Ujian siap tanpa kelas: menampilkan status persiapan `Siap digunakan` (`H.B.prep("READY")`).
    - Ujian siap yang telah ditentukan kelasnya: menampilkan status akses kelas aktual (`Belum dibuka`, `Sedang dibuka`, `Akses ditutup`, atau `Selesai` via `H.B.access(r.st)`).
  - Informasi pengerjaan siswa (`3 mulai · 2 mengumpulkan`) dan progress bar pengerjaan (`.pbar`) disajikan sebagai metadata sekunder yang bersih, bukan sebagai badge status yang bersaing.
  - **Aksi Kontekstual:** Tombol aksi pada setiap entri disesuaikan dengan kondisi ujian:
    - Status draf: tombol `Lanjutkan` dan `Pratinjau`.
    - Jawaban menunggu pemeriksaan (`rv > 0`): tombol `Tinjau` dan `Pratinjau`.
    - Status selesai (`COMPLETED`): tombol `Lihat hasil` dan `Pratinjau`.
    - Status dibuka / akses ditutup: tombol `Pantau ujian` dan `Pratinjau`.
    - Status belum dibuka: tombol `Pratinjau`.
- **File Terdampak:** [`prototype/web/pages-3.js`](../prototype/web/pages-3.js), [`prototype/assets/web.css`](../prototype/assets/web.css).

### 4. Penyelarasan Tabel Terstruktur pada Halaman `Ujian dan Soal` (`/exams`, `W09`)
- **Masalah:** Halaman master ujian Guru (`/exams`) sebelumnya menggunakan fungsi yang sama dengan dashboard sehingga terasa redundant.
- **Perubahan UI:** Halaman master `Ujian dan Soal` (`/exams`) kini menggunakan fungsi `examsTable(mine)` yang menyajikan seluruh ujian dalam tabel data operasional terstruktur (`Ujian`, `Kelas sasaran`, `Status persiapan`, `Status akses per kelas`, `Pengerjaan`, `Aksi`) yang selaras dengan desain tabel `Hasil dan Penilaian`, dengan urutan draf tanpa kelas diletakkan di akhir tabel untuk kompatibilitas pengujian alur pembuatan ujian.
- **File Terdampak:** [`prototype/web/pages-3.js`](../prototype/web/pages-3.js).

---

## D. Design Decisions

1. **Referensi Visual Utama (Dribbble):**
   - Mengacu pada Dribbble shot: `https://dribbble.com/shots/19419939-Medtech-platform-dashboard-analytics-UX` oleh HALO LAB.
   - Karakteristik yang diadaptasi:
     - Kanvas halaman abu-abu lembut sejuk (`#F3F5F9`) dengan kontras tinggi terhadap kartu konten putih murni (`#FFFFFF`).
     - Aksen biru-indigo profesional (`#3B5BDB`) dengan latar belakang lembut (`#EDF2FF`) untuk seleksi aktif.
     - Struktur kartu berbatas tipis (`#E3E8F0`) dan bayangan berlapis sangat halus (`rgba(15, 23, 42, 0.04)`).
     - Indikator chevron yang dilingkupi kotak halus dengan transisi rotasi 90 derajat yang presisi saat terbuka.
     - Lencana hitungan berbentuk kapsul lembut dengan angka tabular font monospace (`Geist Mono`).
2. **Pelestarian Domain & Aturan Produk EduExam:**
   - Seluruh arsitektur informasi, sitemap (`W01–W24` dan `A01–A16`), pemisahan hak akses Admin (5 menu) vs Guru (4 menu), alur kontrol akses per kelas, evaluasi akses 4 variabel, dan pelestarian jawaban lokal tetap 100% terjaga.
   - Status tetap menggunakan pola **`[Ikon SVG] + Teks`** (`span.st`) tanpa latar kotak atau border (tidak ada elemen `.badge` atau `.pill` di Web).
   - Menghindari tampilan "generic AI dashboard" yang dipenuhi kartu KPI dekoratif, gradien warna-warni berlebihan, atau grafik tanpa fungsi operasional.
3. **Keputusan Desain yang Ditolak / Dihindari:**
   - Ditolak: Menampilkan kartu metrik angka besar di dashboard (karena tidak dapat ditindaklanjuti secara operasional oleh guru/admin SD).
   - Ditolak: Menampilkan dua status berdampingan (`Siap digunakan` + `Sedang dibuka`) di kartu `Ujian saya` (karena status akses kelas sudah mencakup makna bahwa ujian telah siap digunakan).
   - Ditolak: Mengubah tata letak layar siswa Android (karena ruang lingkup sesi ini difokuskan pada penyempurnaan visual dashboard web Admin dan Guru).

---

## E. Functional Verification

Berikut adalah matriks pengujian fungsional dan perilaku interaktif aktual:

| Fitur / Perilaku yang Diuji | Status | Penjelasan & Bukti Aktual |
|---|---|---|
| **Dashboard Guru: Status Awal Collapsible** | `PASS` | Saat masuk pertama ke `/dashboard`, `#acch-todo` dan `#acch-mine` memiliki `aria-expanded="false"`, `#accb-todo` dan `#accb-mine` berstatus `hidden=true`, dan ringkasan `.acc-sum` tampil. |
| **Dashboard Guru: Toggle `Perlu ditindaklanjuti`** | `PASS` | Klik pada `#acch-todo` mengubah `aria-expanded="true"`, menampilkan `#accb-todo`, dan menyembunyikan `.acc-sum`. Klik kedua menutup kembali. |
| **Dashboard Guru: Toggle `Ujian saya`** | `PASS` | Klik pada `#acch-mine` mengubah `aria-expanded="true"` dan menampilkan grid kartu kelas `#accb-mine`. |
| **Dashboard Admin: Status Awal `Perlu tindakan`** | `PASS` | Saat login Admin, `#acch-adminTodo` memiliki `aria-expanded="false"` dan `#accb-adminTodo` berstatus `hidden=true`. |
| **Dashboard Admin: Toggle `Perlu tindakan`** | `PASS` | Klik pada `#acch-adminTodo` membuka daftar tindakan operasional (`aria-expanded="true"`), klik kedua menutup kembali (`aria-expanded="false"`). |
| **Persistensi State Collapsible saat Interaksi Lain** | `PASS` | Membuka/menutup lonceng notifikasi (`A.set('bell', true)`) atau toggle sidebar tidak mereset status buka/tutup section accordion yang telah dipilih pengguna. |
| **Grid Kartu Per Kelas di `Ujian saya`** | `PASS` | Merender kontainer `.cls-grid` dengan kartu `.cls-card.xg` untuk `Kelas 3A`, `Kelas 4A`, `Kelas 4B`, `Kelas 5A`, `Kelas 5B` lengkap dengan header `.xg-h`, lencana jumlah ujian, dan progress bar `.pbar`. |
| **Status Non-Redundan di `Ujian saya`** | `PASS` | Setiap entri `.cls-exam` diuji secara terprogram di browser: `el.querySelectorAll(".st").length === 1` terbukti benar untuk seluruh kartu ujian. |
| **Aksi Kontekstual di `Ujian saya`** | `PASS` | Terverifikasi merender teks aksi yang sesuai kondisi: `Pantau ujian`, `Tinjau`, `Lihat hasil`, `Lanjutkan`, dan `Pratinjau`. |
| **Tabel Terstruktur `Ujian dan Soal` (`/exams`)** | `PASS` | Menampilkan tabel 6 kolom dengan status persiapan, status akses per kelas, dan aksi yang tetap mendukung alur tes pembuatan ujian (`lBtns.pop().click()`). |
| **Responsivitas Desktop (`1366px`)** | `PASS` | Area konten tidak mengalami overflow horizontal (`scrollWidth <= clientWidth + 1`). |
| **Responsivitas Layar Sempit (`768px` & `390px`)** | `PASS` | Diuji pada resolusi `768x900` (tablet) dan `390x844` (mobile) baik dalam kondisi collapsed maupun expanded: tidak ada dokumen atau container `#main` yang mengalami overflow horizontal. |
| **Pemeriksaan Console & Runtime Error** | `PASS` | Seluruh sapuan rute dan interaksi menghasilkan 0 error JavaScript (`errs.length === 0`). |

---

## F. Test Results

- **Perintah Eksekusi Uji Otomatis:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File "prototype/tests/run-tests.ps1" -Port 8780
  ```
- **Hasil Eksekusi Aktual:**
  ```text
  RINGKASAN: 172 pengujian | LULUS 172 | GAGAL 0 | TIDAK DAPAT DIUJI 0
  ```
- **Rincian per Kelompok Uji:**
  1. `M1 Navigasi & peran`: 12/12 LULUS (100%)
  2. `G/K Sidebar & responsif`: 22/22 LULUS (100%)
  3. `M2 Alur Guru`: 24/24 LULUS (100%)
  4. `M3 Alur Admin`: 24/24 LULUS (100%)
  5. `M4 Pemantauan & hasil`: 19/19 LULUS (100%)
  6. `H Komponen status`: 8/8 LULUS (100%)
  7. `Sapuan rute x peran x state`: 2/2 LULUS (100%)
  8. `J Notifikasi`: 4/4 LULUS (100%)
  9. `K Aksesibilitas dasar`: 6/6 LULUS (100%)
  10. `M5 Alur Android Siswa`: 20/20 LULUS (100%)
  11. `Tahap 2 Misi C-J & Visual Refinement`: 32/32 LULUS (100% — bertambah 5 asersi pengujian baru untuk collapsible default-collapsed, toggle admin, keunikan status non-redundan, dan aksi kontekstual).
- **Pengujian yang Gagal atau Diblokir:** **0 Gagal, 0 Diblokir.**
- **Pemeriksaan Visual Headless Edge:** 6 tangkapan layar baru berhasil diambil di Microsoft Edge Headless (`10` s.d. `15`) dan diperiksa secara visual.

---

## G. Changed Files

### File yang Diubah pada Sesi Ini:
1. [`prototype/assets/tokens.css`](../prototype/assets/tokens.css): Memperbarui token warna kanvas (`#F3F5F9`), permukaan kartu (`#FFFFFF`), border (`#E3E8F0`), aksen biru-indigo (`#3B5BDB`), radius sudut (`10px`/`12px`), dan bayangan berlapis halus.
2. [`prototype/assets/web.css`](../prototype/assets/web.css): Menambahkan styling kontainer *collapsible* (`.acc`, `.acc-h`, `.acc-chev`, `.acc-n`, `.acc-sum`, `.acc-b`), styling grid kartu per kelas (`.cls-grid`, `.cls-card`, `.cls-card-h`, `.cls-exam`), penyesuaian sidebar active item (`.nav-item.on`), dan penanganan responsif `<=680px`.
3. [`prototype/web/web-core.js`](../prototype/web/web-core.js): Menambahkan reset collapsible saat pergantian peran di bilah demo simulasi (`A.resetAcc()`) dan dukungan parameter URL `openAcc=1`.
4. [`prototype/web/pages-1.js`](../prototype/web/pages-1.js): Menghubungkan pemanggilan `A.resetAcc()` saat login Admin maupun Guru agar dashboard selalu dimulai dalam keadaan tertutup.
5. [`prototype/web/pages-3.js`](../prototype/web/pages-3.js): Mengatur state awal `accOpen` menjadi false, membungkus `Perlu tindakan` Admin dengan `accSection`, merombak `groupedExams` menjadi grid kartu kelas dengan status non-redundan dan aksi kontekstual, serta menambahkan `examsTable` untuk `/exams`.
6. [`prototype/tests/stage3-tests.html`](../prototype/tests/stage3-tests.html): Memperbarui rangkaian tes `tTahap2` dan `tA11y` dengan 5 asersi baru untuk memverifikasi collapsible default-collapsed, status non-redundan, dan bebas overflow saat expanded di 390px/768px (total 172 tes).
7. [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md): Memperbarui status proyek, catatan perubahan, dan hasil pengujian 172/172 lulus.
8. [`docs/AI_WORKLOG.md`](AI_WORKLOG.md): Mencatat rincian pekerjaan sesi penyempurnaan visual Medtech dan verifikasi pengujian.
9. [`docs/prototype/PROGRESS_REPORT.md`](prototype/PROGRESS_REPORT.md): Memperbarui ringkasan verifikasi visual dan hasil tes.
10. [`docs/AI_STAGE3_REVISION_REPORT.md`](AI_STAGE3_REVISION_REPORT.md): Memperbarui rincian tes 172/172 dan daftar screenshot verifikasi.
11. [`docs/AI_RECOVERY_REPORT.md`](AI_RECOVERY_REPORT.md): Menyusun laporan pemulihan dan serah-terima lengkap ini.

### File yang Sengaja Tidak Disentuh (Di Luar Ruang Lingkup):
- [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md): **DILARANG DIUBAH** (31.455 byte, 0 diff).
- [`prototype/android/index.html`](../prototype/android/index.html), [`prototype/android/android.js`](../prototype/android/android.js), [`prototype/assets/android.css`](../prototype/assets/android.css): Tetap dipertahankan untuk menjamin stabilitas alur siswa Android.
- Seluruh file backend / database / API: Tidak dibuat karena proyek masih berada di Stage 3.

---

## H. Outstanding Issues and Risks

1. **Penyimpanan Berbasis Memori / LocalStorage:**
   - Seluruh data pembuatan ujian dan attempt simulasi tersimpan di memori JavaScript tab browser dan `localStorage`. Saat tab dimuat ulang (*refresh*), data kembali ke contoh default. Ini adalah karakteristik prototipe statis Stage 3, bukan bug.
2. **Otorisasi Sisi Klien:**
   - Pembatasan hak akses Admin vs Guru masih berupa proteksi antarmuka (*UI guards*). Otorisasi sesungguhnya berbasis token dan middleware harus dibangun di backend pada Tahap 5.
3. **Keputusan Terbuka yang Memerlukan Keputusan Pemilik (`[TERBUKA]`):**
   - Nilai default final jam kunci operasional (`OQ-01`).
   - Wewenang publikasi hasil dan batas rilis nilai sementara (`OQ-12`, `OQ-18`).
   - Penyelesaian formal pengetikan nama bebas siswa `D-49` terhadap aturan baseline `D-36` sebelum backend dibangun.
   - Pilihan hosting, database, dan infrastruktur backend (`OQ-19`, `OQ-20`).

---

## I. Exact Continuation Instructions

Jika sesi baru dimulai oleh AI lain:

1. **Langkah 1 — Baca Sumber Acuan Utama:**
   - Baca **[`docs/AI_RECOVERY_REPORT.md`](AI_RECOVERY_REPORT.md)** ini dan **[`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md)**.
   - Baca **[`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md)** (jangan pernah memodifikasi file ini).
2. **Langkah 2 — Periksa Status Repositori:**
   ```bash
   git status -sb
   git log -n 3 --oneline
   ```
3. **Langkah 3 — Verifikasi Uji Otomatis:**
   Jalankan test runner untuk memastikan lingkungan kerja dalam keadaan prima (wajib 172 LULUS):
   ```powershell
   powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1 -Port 8780
   ```
4. **Langkah 4 — Prioritas Tugas Selanjutnya:**
   - **Prioritas 1 (Kritikal):** Dapatkan persetujuan resmi pemilik produk (*product owner sign-off*) atas seluruh prototipe visual dan alur Stage 3 (Admin, Guru, Android).
   - **Prioritas 2:** Konfirmasi keputusan baseline mengenai input nama siswa (`D-49` vs `D-36`).
   - **Prioritas 3:** Bersiap melangkah ke **Tahap 4** (Struktur Monorepo, Skema Database SQL/Migration PostgreSQL, dan Spesifikasi Kontrak API OpenAPI). Jangan membuat file backend/database sebelum pemilik menginstruksikan dimulainya Tahap 4.

---

## J. Git and Repository Status

- **Branch Saat Ini:** `main`.
- **Status Working Tree:** Bersih (*clean*).
- **Commit Terakhir (Lokal):** `2729653` (`[ahead 1]` terhadap `origin/main`).
- **Status Sinkronisasi Remote:**
  - Repositori remote: `https://github.com/aslamemwa/EduExamm.git`.
  - **Status Push:** Menunggu eksekusi push di terminal interaktif pengguna. Pada lingkungan subshell non-interaktif latar belakang, Git HTTPS menahan proses karena memerlukan otentikasi kredensial (Personal Access Token / browser login).
  - **Langkah Push Mandiri bagi Pemilik:**
    Jalankan perintah berikut di PowerShell atau terminal Git Bash interaktif Anda:
    ```bash
    git push origin main
    ```
    Atau lakukan push melalui aplikasi **GitHub Desktop**.
- **Tautan Akses Laporan di GitHub Setelah Push:**
  - `https://github.com/aslamemwa/EduExamm/blob/main/docs/AI_RECOVERY_REPORT.md`
