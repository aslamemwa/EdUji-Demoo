# AI STAGE 3 REVISION AUDIT — AUDIT KONDISI PROTOTIPE EDUEXAM
**Tahap 1 — Audit dan Persiapan Revisi Terpadu Stage 3**

- **Waktu Audit:** 2026-10-25 09:45 WITA (UTC+8)
- **Repositori:** `https://github.com/aslamemwa/EduExamm`
- **Branch Aktif:** `main`
- **Commit Terakhir:** `44c9c95` (*"feat(prototype): finalize Stage 3 UI/UX revision, Android polish, and automated browser test suite (141/141 pass)"*)
- **Status Sinkronisasi Git:** `HEAD` lokal dan `origin/main` identik (100% tersinkron, working tree clean).
- **Sumber Kebenaran Utama:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) *(31.455 byte — Utuh & Tidak Diubah)*

---

## 1. Ringkasan Eksekutif

Audit ini dilakukan sebagai pelaksanaan **Tahap 1 (Audit dan Persiapan)** pada instruksi kerja revisi terpadu Stage 3. Audit memverifikasi struktur berkas aktual, dependensi teknologi, kondisi working tree, kepatuhan baseline, arsitektur prototipe saat ini, serta checklist pengujian untuk memitigasi risiko regresi sebelum perbaikan lanjutan dilakukan.

### Hasil Utama Audit:
1. **Working Tree & Git:** Bersih (*clean*), tidak ada perubahan lokal yang tertinggal atau belum di-commit.
2. **Kondisi Pengujian Aktual:** Suite pengujian otomatis peramban nyata (`prototype/tests/run-tests.ps1` via Edge Headless) saat ini **141/141 LULUS (0 GAGAL, 0 TIDAK DAPAT DIUJI)**.
3. **Status Adopsi Teknologi:** Repositori **TIDAK MENGGUNAKAN** Next.js, Tailwind CSS (CLI/build), atau React shadcn/ui. Prototipe saat ini adalah **HTML5, CSS3 (variabel desain/tokens), dan JavaScript Vanilla**. Desain visual telah mengadopsi *prinsip estetika* shadcn/ui (palet Slate/Zinc netral, border tipis 1px, ikon SVG Lucide inline, angka tabular), namun tanpa framework atau bundler Node.js.
4. **Kepatuhan Aturan Mutlak:** `PROJECT_BASELINE.md` utuh tanpa modifikasi, Stage 4/backend produksi belum dimulai, dan seluruh keputusan terbuka (`OQ-xx`) dijaga tanpa dikunci sepihak.

---

## 2. Struktur Repositori dan Kondisi Working Tree

```text
EduExamm/
├── .gitattributes
├── PROJECT_BASELINE.md                 # Acuan utama (31.455 byte, DILARANG DIUBAH)
├── README.md                            # Pintu masuk repositori & ringkasan memori
├── docs/                               # Dokumentasi spesifikasi & memori proyek
│   ├── AI_PROJECT_STATE.md             # Memori berkelanjutan tunggal untuk AI/ChatGPT
│   ├── AI_WORKLOG.md                   # Catatan kronologis terperinci pekerjaan
│   ├── AI_RECOVERY_REPORT.md           # Laporan pemulihan dan audit kondisi
│   ├── AI_STAGE3_REVISION_AUDIT.md     # [File ini] Audit persiapan revisi Stage 3
│   ├── DECISION_LOG.md                 # Catatan D-01..D-48, R-01..R-13, OQ-01..OQ-32
│   ├── PRD.md, APP_FLOW.md, ...        # Spesifikasi arsitektur, data model, testing
│   └── prototype/                      # Wireframe tekstual & laporan progres desain
│       └── PROGRESS_REPORT.md          # Laporan progres detail (Bagian 1 s.d. 9)
└── prototype/                          # Kode prototipe statis (Stage 3)
    ├── index.html                      # Hub pembuka prototipe
    ├── assets/
    │   ├── config.js                   # PROTO_CONFIG (appName & schoolName terpisah)
    │   ├── tokens.css                  # Token warna Slate/Zinc, tipografi, radius
    │   ├── web.css                     # Stylesheet aplikasi Web Admin/Guru
    │   └── android.css                 # Stylesheet simulasi layar Android Siswa
    ├── web/
    │   ├── index.html                  # Shell aplikasi Web
    │   ├── web-core.js                 # Router, state, sidebar, breadcrumb, ikon SVG
    │   ├── pages-1.js                  # Halaman W01, W02, W06-W08 (login, bank soal)
    │   ├── pages-2.js                  # Halaman W13-W24 (detail hasil, grading, audit, dll)
    │   └── pages-3.js                  # Halaman revisi Stage 3 (W04/05, W09/10, W11, W12, W22)
    ├── android/
    │   ├── index.html                  # Shell simulasi Android
    │   └── android.js                  # State & logika layar siswa A01-A16
    └── tests/
        ├── run-tests.ps1               # Runner otomatis Edge Headless via HTTP server
        └── stage3-tests.html           # 141 assertion pengujian peramban nyata
```

---

## 3. Identifikasi Status Teknologi (Next.js, Tailwind CSS, shadcn/ui)

| Teknologi | Status di Repo | Keterangan Faktual |
|---|---|---|
| **Next.js** | **Belum Digunakan** | Tidak ada `package.json`, `next.config.js`, atau struktur `app/` / `pages/`. |
| **Tailwind CSS** | **Belum Digunakan (sebagai build/CLI)** | Tidak ada `tailwind.config.js` atau build step PostCSS. Penataan gaya menggunakan CSS murni dengan variabel yang mereplikasi skala warna Slate/Zinc (`--slate-50` s.d. `--slate-950`). |
| **shadcn/ui** | **Diadopsi Pola & Desainnya, Bukan Komponen React** | Menggunakan pola estetika shadcn/ui: border tipis `1px solid var(--border)`, tombol ghost/outline/primary, modal dialog bersih, breadcrumbs, dan ikon SVG inline Lucide, namun dibangun dengan Vanilla JS/DOM injection. |
| **Penyimpanan Data** | **Simulasi di Memori Peramban (In-Memory)** | Data contoh (`S.exams`, `S.notifs`, `st.ans`) disimpan dalam objek JavaScript di memori tab peramban. Reset saat halaman dimuat ulang. |
| **Node.js Runtime** | **Tidak Terpasang di Lingkungan Mesin** | Proyek tidak bergantung pada Node.js/npm. Pengujian dan otomasi menggunakan PowerShell dan Microsoft Edge Headless. |

> [!NOTE]
> Pembatasan tetap pada prototipe statis HTML/CSS/JS di Stage 3 adalah aturan wajib. Inisialisasi Next.js, Express, dan PostgreSQL adalah ruang lingkup **Stage 4 dan Stage 5** dan dilarang dimulai sebelum Stage 3 disetujui pemilik produk.

---

## 4. Pemetaan File UI/UX, Frontend, Data Simulasi, Editor Soal, dan Tes

### 4.1 Desain & Styling
- [`prototype/assets/tokens.css`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/tokens.css): 52 variabel token desain. Skala warna Slate/Zinc, warna semantik (`--positive`, `--caution`, `--info`, `--critical`), font `Geist`/`Inter` & `Geist Mono` (`tabular-nums`), radius sudut terukur (`6px`–`12px`).
- [`prototype/assets/web.css`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css): Styling tata letak aplikasi Web, header, sidebar ciut (`60px`) ↔ penuh (`264px`), scroll independen `.side` dan `#main`, drawer mobile, breadcrumbs, tabel data gaya Supabase, form controls, dan komponen status natural `.st`.
- [`prototype/assets/android.css`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/android.css): Styling simulasi Android, frame ponsel `.phone`, kanvas belajar siswa `#FCFBF7`, tombol navigasi soal `.qnav`, peta soal, dan penyesuaian responsif layar sempit (`@media (max-width:540px)`).

### 4.2 Frontend Core, Navigasi, & Komponen Bersama
- [`prototype/assets/config.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/config.js): Konfigurasi global `PROTO_CONFIG`, memisahkan `appName` ("EduExam") dan `schoolName` ("SDIT Al-Farih") sesuai `D-03` dan `D-38`.
- [`prototype/web/web-core.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/web-core.js):
  - State aplikasi Web (`S.role`, `S.collapsed`, `S.drawer`, `S.pstate`, `S.online`, dll.).
  - Generator navigasi menu datar terpisah: Admin 5 menu vs Guru 4 menu (`Misi B2 & C`).
  - Breadcrumb dinamis hierarkis (`BC_MAP` + `breadcrumbHtml`).
  - Koleksi 22 ikon SVG Lucide inline (`ICONS`).
  - Komponen status tunggal `H.st(tone, iconSvg, label)` tanpa latar kotak warna atau border (*0* `.badge`/`.pill` di Web, `Misi H`).
  - Handler dialog modal (`A.modal`, `A.close`), toast feedback (`A.toast`), dan pelindung penolakan hak akses (`denied()`).

### 4.3 Alur Kerja & Halaman Web
- [`prototype/web/pages-3.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js):
  - **Dashboard Admin (`W04`):** Tindakan operasional & pengelompokan tabel status ujian tanpa kartu statistik dekoratif (`Misi D`).
  - **Dashboard Guru (`W05`):** Tabel ujian saya & antrean koreksi esai yang dapat ditindaklanjuti.
  - **Daftar Ujian Guru (`W09` `/exams`):** Menampilkan ujian buatan Guru, kelas sasaran, status persiapan (`DRAFT`/`READY`), dan status akses per kelas.
  - **Pembuat Ujian Guru (`W10` `/exams/new`):** Pengetikan judul bebas, pemilihan kelas sasaran, penambahan soal berurutan satu per satu (`PG`, `Esai`, `B/S`, `Jawaban singkat`) tanpa kuota awal, opsi PG & kunci jawaban, simpan draf, pratinjau tanpa kunci, dan tanda siap digunakan (`Misi F`).
  - **Kontrol Akses Ujian Admin (`W11` `/exams/access`):** Alur pilih kelas (`3A–6B`) → tampil judul ujian siap dari Guru tanpa wajib dropdown mapel → aksi buka/tutup individu maupun massal (`Buka semua yang memenuhi syarat`, `Buka terpilih`, `Tutup terpilih`) dengan konfirmasi dampak & isolasi draf (`Misi D`).
  - **Pemantauan & Hasil Ujian (`W12/W13` `/monitoring`):** Penyatuan pemantauan pengerjaan dan hasil nilai per kelas & ujian. Tab `Sedang mengerjakan`, `Sudah mengirim`, `Belum mulai`, `Perlu diperiksa` (hanya jika ada soal esai/isian), dan `Nilai dan hasil` (pemisahan 3 kolom nilai: `Nilai sementara otomatis`, `Pemeriksaan`, `Nilai akhir` per `D-47`) (`Misi E`).
  - **Notifikasi (`W22` `/notifications`):** Notifikasi per peran dengan metadata kejadian dan tautan detail (`Misi J`).
- [`prototype/web/pages-1.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-1.js): Halaman `W01` (Login), `W02` (Ganti Kata Sandi), `W06–W08` (Bank Soal Guru).
- [`prototype/web/pages-2.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-2.js): Sub-halaman pendukung dengan tombol kembali terintegrasi ke `/monitoring`: `W14` (Detail Jawaban), `W15` (Pemeriksaan Esai Guru), `W16` (Pengecualian Terlambat), `W17` (Publikasi & Ekspor Excel), `W18` (Izin Remedial), `W19` (Data Master Sekolah), `W20` (Pengaturan), `W21` (Audit Log), `W23` (Akun Pengguna), `W24` (Galeri State).

### 4.4 Aplikasi Android Siswa
- [`prototype/android/android.js`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/android.js):
  - Layar `A01–A16` (pilih kelas, kelompok, daftar ujian, validasi nama siswa, petunjuk, pengerjaan, peta soal, konfirmasi kirim, hasil, gangguan, remedial, dll.).
  - Penanganan 4 kondisi nama siswa: cocok (`A06`), kosong (`EMPTY`), tidak ditemukan ejaan (`NF`), nama ganda (`AMBIG` dengan catatan `OQ-31`), dan sudah pernah mengirim (`USED`).
  - Pengerjaan soal (`A07`): nomor soal, indikator progres real-time (`#qdone` dan `#qprog`), bar navigasi bawah `.qnav`, pemisahan status penyimpanan lokal vs sinkronisasi server, tombol coba ulang idempoten (`D.retry()`).
  - Keterangan jujur simulasi di memori peramban.

### 4.5 Pengujian Otomatis
- [`prototype/tests/stage3-tests.html`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/stage3-tests.html): 141 assertion pengujian peramban nyata mencakup navigasi, sidebar, responsivitas, alur Guru, alur Admin, pemantauan/hasil, komponen status, sapuan rute, aksesibilitas keyboard/kontras, dan alur Android.
- [`prototype/tests/run-tests.ps1`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/run-tests.ps1): Runner Edge Headless melalui HTTP server lokal PowerShell yang melaporkan hasil via `POST /__report`.

---

## 5. Bagian yang Sudah Benar dan Wajib Dipertahankan

Berdasarkan `PROJECT_BASELINE.md`, `DECISION_LOG.md`, dan hasil audit kode aktual, bagian-bagian berikut **sudah tepat dan tidak boleh dirombak atau dihapus**:

1. **Pemisahan 5 Sumbu Status (`D-15`, `D-48`):**
   - Sumbu 1 — Akses Kelas Ujian: `Belum dibuka`, `Sedang dibuka`, `Akses ditutup`, `Selesai`.
   - Sumbu 2 — Sesi Operasional: `Sesi operasional aktif`, `Sesi terkunci otomatis`, `Sesi ditutup manual`.
   - Sumbu 3 — Percobaan Siswa: `Belum mulai`, `Sedang mengerjakan`, `Sudah dikirim`.
   - Sumbu 4 — Penilaian & Hasil: `Nilai sementara otomatis`, `Pemeriksaan (NEEDS_REVIEW)`, `Nilai akhir`, `Hasil dipublikasikan`.
   - Sumbu 5 — Sinkronisasi Jawaban: `Tersimpan di perangkat`, `Menyinkronkan…`, `Tersinkron ke server`, `Belum terkirim`.
2. **Pemisahan 3 Kolom Penilaian (`D-47`):**
   - Kolom `Nilai sementara otomatis`, `Pemeriksaan`, dan `Nilai akhir` wajib selalu dipisahkan di seluruh tabel hasil (`W12`, `W13`, `W14`). Nilai sementara tidak boleh disamakan dengan nilai akhir.
3. **Pemisahan Identitas Produk dan Sekolah (`D-03`, `D-38`):**
   - `appName` ("EduExam") dan `schoolName` ("SDIT Al-Farih") harus selalu terpisah di header, dokumen, dan kop ekspor.
4. **Pemisahan Menu Datar Admin vs Guru:**
   - Admin tepat 5 menu datar; Guru tepat 4 menu datar. Tidak ada submenu bertingkat yang membingungkan.
5. **Alur Fleksibel Pembuat Ujian Guru:**
   - Judul bebas, kelas sasaran via checkbox, penambahan soal bertahap tanpa kuota di awal, dan tombol "Tandai siap digunakan" yang tidak membuka akses siswa.
6. **Kontrol Akses Ujian Berbasis Kelas Admin:**
   - Pemilihan kelas terlebih dahulu, isolasi draf pada bagian "Belum bisa diatur", dan konfirmasi dampak penutupan akses yang tidak memutus siswa yang sedang mengerjakan.
7. **Komponen Status Natural `[Ikon SVG] Teks`:**
   - Bebas dari latar kotak warna pekat dan border tebal (*0* `.badge`/`.pill` di Web).
8. **Sidebar Desktop Ciut 60px ↔ 264px & Scroll Independen:**
   - Header dan sidebar tetap stabil saat konten utama di-scroll.
9. **Desain Belajar Tenang Siswa Android:**
   - Kanvas `#FCFBF7` dan penanganan 4 kondisi pencocokan nama siswa tanpa auto-pick diam-diam.
10. **Keputusan Terbuka (`OQ-01` s.d. `OQ-31`):**
    - Tetap diberi penanda eksplisit `TERBUKA` tanpa asumsi sepihak.

---

## 6. Daftar Area Kerja Potensial dan Dependensinya

Meskipun Stage 3 saat ini sudah lulus pengujian 141/141 dan memiliki visual yang rapi, berikut adalah area yang dapat disempurnakan lebih lanjut dalam kelompok perubahan yang koheren:

| ID | Area Pekerjaan | Deskripsi & Tujuan | Dependensi | Prioritas |
|---|---|---|---|---|
| **W-01** | **Konsolidasi Handler Duplikat Halaman Web** | Memeriksa apakah ada registrasi rute yang tumpang tindih antara `pages-1.js`/`pages-2.js` dan `pages-3.js` (mis. `/dashboard`, `/exams`, `/monitoring`), memastikan routing bersih dan modular. | `web-core.js`, `pages-3.js` | Sedang |
| **W-02** | **Penyempurnaan Interaksi Mikro Editor Soal** | Menambahkan scroll halus otomatis ke kartu soal baru saat tombol "+ Tambah soal" diklik, serta autofocus pada textarea pertanyaan baru. | `pages-3.js` | Rendah (Polish) |
| **W-03** | **Pengayaan Mock Data Kelas Lain** | Menambahkan data contoh untuk kelas lain (mis. 3B, 5B, 6A) pada `pages-3.js` agar demonstrasi pemantauan lintas kelas lebih kaya saat presentasi. | `pages-3.js` | Rendah |
| **W-04** | **Penyelarasan Tampilan Bank Soal (`W06–W08`)** | Memastikan komponen tabel dan status di Bank Soal (`pages-1.js`) 100% selaras dengan gaya `pages-3.js` (komponen `.st`, tanpa badge lama). | `pages-1.js`, `web-core.js` | Sedang |
| **W-05** | **Checklist Kesiapan Transisi Stage 4** | Memetakan kebutuhan entitas data domain dan endpoint API dari alur prototipe Stage 3 yang sudah divalidasi ke dokumen persiapan Stage 4. | `DATA_MODEL.md`, `API_CONTRACT.md` | Rendah (Persiapan) |

---

## 7. Checklist Pengujian dan Risiko Regresi

Setiap kali melakukan penyesuaian kode pada Stage 3, checklist berikut wajib dijalankan untuk mencegah regresi:

### 7.1 Checklist Pengujian Otomatis
- [x] Jalankan `prototype/tests/run-tests.ps1` dan pastikan hasil tetap **141 LULUS / 0 GAGAL**.
- [x] Uji kelompok `M1` (Menu Admin tepat 5, Guru tepat 4, proteksi denied role).
- [x] Uji kelompok `G/K` (Sidebar collapsed 60px, expanded 264px, scroll independen, drawer responsif 768px dan 390px).
- [x] Uji kelompok `M2` (Buat ujian Guru: judul bebas, urutan soal, simpan draf, pratinjau, tandai siap tanpa buka akses).
- [x] Uji kelompok `M3` (Kontrol akses Admin: pilih kelas 4B, pemisahan draf, buka/tutup akses, siswa mengerjakan tidak diputus, aksi massal).
- [x] Uji kelompok `M4` (Pemantauan & hasil: tab kondisional esai, 3 kolom nilai terpisah, mode lihat Admin vs periksa Guru).
- [x] Uji kelompok `H` (0 badge/pill di 22 rute Web, 100% format `[Ikon SVG] Teks`, status tanpa latar/border).
- [x] Uji kelompok `Sapuan` (176 kombinasi rute×peran×state ter-render tanpa error JS).
- [x] Uji kelompok `K` (Aksesibilitas label form, target klik tombol >=24px desktop & >=32px mobile, 0 horizontal overflow).
- [x] Uji kelompok `M5` (Android: pilih kelas/kelompok, daftar ujian terkunci vs buka, validasi nama siswa, jawab 4 tipe soal, simpan lokal vs sinkronisasi server, peta soal, kirim jawaban).

### 7.2 Risiko Regresi yang Wajib Diwaspadai
1. **Risiko Overflow Horizontal di Layar Sempit:** Penambahan padding atau elemen flex tanpa `min-width: 0` atau `box-sizing: border-box` dapat menyebabkan horizontal scrollbar muncul pada viewport 390px atau 768px.
2. **Risiko Rusaknya Scroll Independen Desktop:** Mengubah properti CSS `height`, `overflow`, atau `flex` pada `.app`, `.body`, `.side`, atau `#main` dapat merusak pemisahan scroll sehingga header ikut tergeser saat konten di-scroll.
3. **Risiko Pencampuran Sumbu Status:** Tidak sengaja menggabungkan status akses kelas dengan status pengerjaan siswa atau sesi operasional (melanggar `D-15` dan `D-48`).
4. **Risiko Kebocoran Kunci Jawaban di Pratinjau Guru:** Modifikasi modal pratinjau soal yang tidak sengaja menampilkan kunci jawaban atau opsi yang dipilih sebagai kunci.
5. **Risiko Regresi Focus pada Input Form Android:** Menggunakan `render()` penuh saat siswa mengetik di field input atau textarea Android yang dapat menyebabkan kursor melompat atau kehilangan fokus (wajib gunakan update parsial `updProg()` / `.outerHTML = pill()`).
