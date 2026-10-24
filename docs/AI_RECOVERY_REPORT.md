# AI RECOVERY REPORT — LAPORAN AUDIT KONDISI TERAKHIR PROYEK EDUEXAM

**Waktu Audit Awal:** 2026-10-24 12:15 WITA (UTC+8)  
**Pembaruan Penyelesaian Tuntas (Misi Lanjutan):** 2026-10-24 20:42 WITA (UTC+8)  
**Pembaruan Finalisasi Stage 3 (Misi Utama A–N):** 2026-10-25 02:02 WITA (UTC+8)  
**Direktori Lokal:** `c:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm`  
**Repositori GitHub:** `https://github.com/aslamemwa/EduExamm`  
**Branch Aktif:** `main`  
**Sumber Kebenaran Utama:** [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md) *(31.455 byte — Utuh & Tidak Diubah)*

Legenda Status Audit:
- **SELESAI DAN TERVERIFIKASI:** Perubahan ada di file/Git lokal dan sudah diperiksa secara terprogram maupun pembacaan kode.
- **SELESAI TAPI BELUM TERVERIFIKASI:** Perubahan sudah selesai dibuat di kode, tetapi belum ditinjau secara visual langsung di browser oleh pemilik atau belum diuji dengan alat eksternal.
- **SEDANG DIKERJAKAN:** Baru sebagian selesai.
- **BELUM DIKERJAKAN:** Belum ada bukti implementasi.
- **GAGAL / TERHAMBAT:** Ada kendala teknis/lingkungan yang menghalangi langkah tersebut selesai otomatis.
- **MENUNGGU PERSETUJUAN GUE:** Pekerjaan tidak boleh diteruskan sebelum pemilik meninjau atau menyetujui hasilnya.

---

### 1. Ringkasan kondisi sekarang

Kabar baik: **Tidak ada pekerjaan yang hilang atau rusak akibat baterai laptop habis.**

Tepat sebelum baterai laptop habis pada sesi sebelumnya:
1. Seluruh dokumen memori untuk **MISI A** (`docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md`) **sudah selesai dibuat**.
2. Seluruh kode revisi UI/UX Website Tahap 3 untuk **MISI B** (`prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, `prototype/web/pages-2.js`, `prototype/web/index.html`, `prototype/index.html`, dan `docs/prototype/PROGRESS_REPORT.md`) **sudah selesai diedit 100% dan sudah berhasil di-commit ke Git lokal** pada commit **`f882ceb`** (`feat(prototype): revise Stage 3 web UI/UX and add persistent AI project memory`).
3. Baterai laptop habis tepat ketika perintah **`git push origin main`** sedang menunggu autentikasi kredensial GitHub di latar belakang. Akibatnya, commit `f882ceb` **sudah aman tersimpan di Git lokal laptop ini**, tetapi **belum terkirim (belum di-push) ke GitHub (`origin/main`)**.
4. Pemeriksaan integritas objek Git (`git fsck --full`) dan pemeriksaan byte seluruh file menunjukkan **0 file rusak (tidak ada file 0 byte atau korup NUL byte)** dan tidak ada file `.git/index.lock` yang tertinggal.

---

### 2. Status MISI A

| Komponen MISI A | Status | Bukti Aktual di Repositori |
|---|---|---|
| Pemulihan konteks dari seluruh dokumen spesifikasi & kode prototipe | **SELESAI DAN TERVERIFIKASI** | Seluruh 17 kelompok dokumen (`PROJECT_BASELINE.md`, `README.md`, 9 dokumen spesifikasi `docs/*.md`, 4 dokumen `docs/ANTIGRAVITY_*.md`, 4 dokumen `docs/prototype/*.md`) dan 11 file kode di `prototype/` telah dibaca dan dicocokkan. |
| Pembuatan [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md) (13 bagian wajib) | **SELESAI DAN TERVERIFIKASI** | File tersedia (`27.386 byte`, `244 baris`), memuat seluruh 13 bagian wajib (identitas `appName`/`schoolName`, status tahapan, cakupan MVP, arsitektur final vs kandidat, keputusan final `D-01..D-48`, keputusan terbuka `OQ-xx`, preferensi desain *Clean Slate & Calm Precision* + tipografi `Geist Sans`/`Inter`, daftar file, bukti kerja, konflik dokumen, dan panduan pemulihan). |
| Pembuatan [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) | **SELESAI DAN TERVERIFIKASI** | File tersedia (`10.348 byte`, `71 baris` sebelum entri audit ini), mencatat riwayat kronologis Misi 0, Misi A, dan Misi B. |
| Audit faktual desain prototipe v1 terhadap `PROGRESS_REPORT.md` | **SELESAI DAN TERVERIFIKASI** | Tercatat di `docs/AI_WORKLOG.md` dan `docs/prototype/PROGRESS_REPORT.md`; memverifikasi 5 masalah visual v1 serta bagian baseline yang wajib dipertahankan. |
| Commit lokal dokumen memori MISI A | **SELESAI DAN TERVERIFIKASI** | Masuk ke dalam commit lokal `f882ceb` di branch `main`. |
| Push dokumen memori MISI A ke GitHub (`origin/main`) | **GAGAL / TERHAMBAT** | Terhenti saat baterai habis dan terhambat karena terminal non-interaktif belum memiliki kredensial login GitHub (`fatal: could not read Username for 'https://github.com': terminal prompts disabled`). Perubahan aman di commit lokal `f882ceb`. |

---

### 3. Status MISI B

Seluruh perubahan kode untuk revisi UI/UX prototipe statis Website Admin/Guru (`W01–W24`) menuju konsep **"Clean Slate & Calm Precision"** telah selesai ditulis ke file dan masuk ke commit lokal `f882ceb`, serta telah diverifikasi melalui eksekusi runtime JavaScript (`cscript`), namun **menunggu peninjauan visual langsung oleh pemilik di browser**:

1. **Sistem Tipografi (`SELESAI DAN TERVERIFIKASI` di kode / `SELESAI TAPI BELUM TERVERIFIKASI` secara visual oleh pemilik):**
   - [`prototype/index.html`](../prototype/index.html) (baris 7–9) dan [`prototype/web/index.html`](../prototype/web/index.html) (baris 7–9) memuat Google Fonts **`Geist`**, **`Geist Mono`**, dan **`Inter`** (`display=swap`).
   - [`prototype/assets/tokens.css`](../prototype/assets/tokens.css) (baris 65–66, 96–99) menetapkan `--font-sans: "Geist", "Geist Sans", "Inter", -apple-system, ...` dan `--font-mono: "Geist Mono", "JetBrains Mono", ...` dengan `font-variant-numeric: tabular-nums` pada `.num` dan `.mono`.
2. **Palet Warna Slate/Zinc & Pembersihan Visual Noise (`SELESAI DAN TERVERIFIKASI` di kode):**
   - Skala `--slate-50` s.d. `--slate-950` didefinisikan di [`prototype/assets/tokens.css`](../prototype/assets/tokens.css) (baris 8–18) tanpa menghapus satu pun variabel yang dibutuhkan oleh [`prototype/assets/android.css`](../prototype/assets/android.css).
   - Border putus-putus kuning mencolok `border-bottom: 3px dashed #FCD34D` pada `.demo` dan kotak kuning `.open` telah dihapus dari [`prototype/assets/web.css`](../prototype/assets/web.css), digantikan oleh bar kontrol simulasi gelap netral (`--slate-950`) dan kotak catatan arsitektur `.open` beraksen kiri netral (`border-left: 3px solid var(--slate-600)`).
   - 4 kartu angka besar dekoratif pada Dashboard Guru `W05` telah dihapus dari [`prototype/web/pages-1.js`](../prototype/web/pages-1.js) (baris 87–101) dan diganti dengan 2 tabel operasional yang dapat ditindaklanjuti (*Antrean Perlu Diperiksa & Pengecualian* serta *Ringkasan Modul & Pintasan Kerja*).
3. **Ikon Vektor SVG Lucide & Badge 5 Sumbu Status (`SELESAI DAN TERVERIFIKASI` di kode):**
   - Simbol Unicode kasar (`○`, `●`, `◐`, `■`, `◔`, `✔`, `⚠`, `⏱`, `⏳`, `✖`) telah diganti dengan 22 ikon SVG Lucide inline (`ICONS` / `H.icon`) di [`prototype/web/web-core.js`](../prototype/web/web-core.js) (baris 52–77).
   - Pemisahan tegas 5 sumbu status (`B.access`, `B.attempt`, `B.review`, `B.exc`, `B.grant`, `B.session`) tetap dipertahankan 100% sesuai `D-15` dan `D-48`.
4. **Collapsible Sidebar (Desktop & Mobile), Collapsible Submenu (Accordion), & Breadcrumb (`SELESAI DAN TERVERIFIKASI` di kode):**
   - Sidebar desktop mendukung mode diperluas (`248px`) dan mode ciut *icon-only rail* (`60px`, `.side.collapsed`) melalui tombol toggle di header maupun footer sidebar (`A.toggleSidebar()`), serta bekerja sebagai *slide-over drawer* dengan `.side-backdrop` pada layar `<1024px`.
   - Tiga grup modul (`Soal & Wadah Ujian`, `Penilaian & Hasil`, `Pengaturan & Sistem`) mendukung perilaku *collapsible accordion* (`A.toggleGrp()`) dengan tetap menjaga pemisahan modul sesuai `D-44`.
   - Setiap halaman `W03–W24` menampilkan *breadcrumb* hierarkis dinamis (`BC_MAP` + `breadcrumbHtml()` di `web-core.js` baris 145–190).
5. **Bagian yang Tidak Disentuh Sesuai Aturan Mutlak (`SELESAI DAN TERVERIFIKASI`):**
   - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md), [`prototype/assets/config.js`](../prototype/assets/config.js), [`prototype/assets/android.css`](../prototype/assets/android.css), [`prototype/android/index.html`](../prototype/android/index.html), dan [`prototype/android/android.js`](../prototype/android/android.js) dipastikan tidak berubah.
   - Tidak ada inisialisasi Next.js, Express, database, atau perubahan ke keputusan `[TERBUKA]`.

---

### 4. Daftar pekerjaan terperinci

| Pekerjaan | Status | Bukti yang ditemukan | Kekurangan / catatan |
|---|---|---|---|
| **Misi 0:** Verifikasi awal repositori & pembacaan dokumen di laptop baru | **SELESAI DAN TERVERIFIKASI** | 31 file awal dari commit `de48928` terverifikasi utuh. | Tidak ada kekurangan. |
| **Misi A.1:** Pembuatan `docs/AI_PROJECT_STATE.md` | **SELESAI DAN TERVERIFIKASI** | File ada (`27.386 B`), masuk di commit lokal `f882ceb`. | Belum ter-push ke GitHub karena autentikasi terminal. |
| **Misi A.2:** Pembuatan `docs/AI_WORKLOG.md` | **SELESAI DAN TERVERIFIKASI** | File ada (`10.348 B`), masuk di commit lokal `f882ceb`. | Belum ter-push ke GitHub karena autentikasi terminal. |
| **Misi B.1:** Pembaruan token desain & tipografi (`prototype/assets/tokens.css`, `prototype/index.html`, `prototype/web/index.html`) | **SELESAI DAN TERVERIFIKASI** | Diff commit `f882ceb`: `tokens.css` (+127/-36 baris), `prototype/index.html` (+89/-36 baris), `prototype/web/index.html` (+5/-1 baris). Uji variabel CSS: 52 token, 0 hilang. | Menunggu review visual langsung oleh pemilik di browser. |
| **Misi B.2:** Pembaruan stylesheet Web (`prototype/assets/web.css`) — bersih dari kuning dominan/border dashed, dukungan sidebar ciut, submenu accordion, breadcrumb, tabel & tombol `shadcn/ui` | **SELESAI DAN TERVERIFIKASI** | Diff commit `f882ceb`: `web.css` (+1.348/-97 baris). Pemeriksaan regex memastikan `dashed #FCD34D` sudah tidak ada. | Menunggu review visual langsung oleh pemilik di browser. |
| **Misi B.3:** Pembaruan inti aplikasi Web (`prototype/web/web-core.js`) — ikon SVG Lucide, badge 5 sumbu, toggle sidebar, toggle accordion, breadcrumb `BC_MAP` | **SELESAI DAN TERVERIFIKASI** | Diff commit `f882ceb`: `web-core.js` (+367/-92 baris). | Menunggu review visual langsung oleh pemilik di browser. |
| **Misi B.4:** Penyelarasan halaman `W01–W12` (`prototype/web/pages-1.js`) termasuk penggantian 4 kartu angka `W05` dengan tabel operasional | **SELESAI DAN TERVERIFIKASI** | Diff commit `f882ceb`: `pages-1.js` (+245/-116 baris). | Menunggu review visual langsung oleh pemilik di browser. |
| **Misi B.5:** Penyelarasan halaman `W13–W24` (`prototype/web/pages-2.js`) dengan tetap menjaga 3 kolom nilai (`D-47`) & catatan `OQ-xx` | **SELESAI DAN TERVERIFIKASI** | Diff commit `f882ceb`: `pages-2.js` (+327/-127 baris). | Menunggu review visual langsung oleh pemilik di browser. |
| **Misi B.6:** Uji eksekusi runtime JavaScript pada seluruh rute `W01–W24`, peran, dan state | **SELESAI DAN TERVERIFIKASI** | Skrip uji `cscript` mengeksekusi 23 rute × 2 peran × 4 state = 184 kombinasi render + toggle sidebar/submenu dengan hasil **0 error** (diuji ulang pasca-baterai habis). | Pengujian dilakukan melalui engine JScript & inspeksi DOM statis, bukan klik manual di jendela browser GUI. |
| **Misi B.7:** Review visual hasil revisi prototipe Web di browser oleh pemilik proyek | **MENUNGGU PERSETUJUAN GUE** | Prototipe siap dibuka di `prototype/index.html` atau `prototype/web/index.html`. | Pemilik belum melihat/menyetujui tampilan baru karena laptop mati sebelum laporan tampil. |
| **Misi A & B Git Push:** Mengirim commit lokal ke `origin/main` di GitHub | **GAGAL / TERHAMBAT** | `git status -sb` menunjukkan `## main...origin/main [ahead 1]` (sebelum commit laporan audit ini). Uji `git ls-remote` non-interaktif menghasilkan `fatal: could not read Username for 'https://github.com': terminal prompts disabled`. | Perlu di-push oleh pemilik melalui aplikasi GitHub Desktop atau terminal interaktif yang sudah login. |
| **Pasca-Review Tahap 3:** Sinkronisasi dokumentasi `README.md`, `docs/UI_UX_GUIDELINES.md`, `docs/prototype/WEB_WIREFRAMES.md`, dan `docs/DECISION_LOG.md` | **BELUM DIKERJAKAN** | Dokumen-dokumen tersebut masih mencerminkan status sebelum revisi Misi B disetujui. | Sengaja belum diubah sampai pemilik menyetujui hasil visual revisi Tahap 3. |
| **Tahap 4 s.d. Tahap 9:** Struktur monorepo, skema DB/migration, API kontrak rinci, Next.js, Express, Android Kotlin | **BELUM DIKERJAKAN** | Tidak ada file kode produksi di repositori. | Dilarang dimulai sebelum Tahap 3 dinyatakan selesai oleh pemilik. |

---

### 5. Kondisi Git dan GitHub

- **Branch Aktif:** `main` (melacak remote `origin/main` → `https://github.com/aslamemwa/EduExamm.git`).
- **Posisi Remote (`origin/main`):** Commit `de48928` (*"docs: add Antigravity handoff, memory, resume prompt, and restore checklist"*).
- **Commit Lokal Sebelum Audit Ini:** Commit `f882ceb4607df2cb793d53de00028fca36e4e8ea` (*"feat(prototype): revise Stage 3 web UI/UX and add persistent AI project memory"*, tertanggal `2026-10-24 19:46:08 +0800` pada jam sistem saat itu).
- **Daftar 10 File di dalam Commit Lokal `f882ceb`:**
  1. `docs/AI_PROJECT_STATE.md` *(file baru)*
  2. `docs/AI_WORKLOG.md` *(file baru)*
  3. `docs/prototype/PROGRESS_REPORT.md` *(diperbarui)*
  4. `prototype/index.html` *(diperbarui)*
  5. `prototype/web/index.html` *(diperbarui)*
  6. `prototype/assets/tokens.css` *(diperbarui)*
  7. `prototype/assets/web.css` *(diperbarui)*
  8. `prototype/web/web-core.js` *(diperbarui)*
  9. `prototype/web/pages-1.js` *(diperbarui)*
  10. `prototype/web/pages-2.js` *(diperbarui)*
- **Commit Dokumentasi Audit Ini:** Menambahkan `docs/AI_RECOVERY_REPORT.md` serta memperbarui `docs/AI_PROJECT_STATE.md` dan `docs/AI_WORKLOG.md` sebagai commit dokumentasi tersendiri di atas `f882ceb`.
- **Perubahan yang Belum Di-commit (*Uncommitted Changes*):** Tidak ada (`working tree clean`).
- **Status Push ke GitHub:** **Belum ter-push ke GitHub (`origin/main`)**. Seluruh commit baru saat ini baru tersimpan di repositori Git lokal pada laptop baru karena Git di terminal PowerShell non-interaktif belum memiliki sesi kredensial GitHub (`fatal: could not read Username for 'https://github.com': terminal prompts disabled`).

---

### 6. Hasil pengujian

Berikut adalah pengujian yang **benar-benar telah dijalankan** beserta batasannya secara jujur:

1. **Uji Integritas Git & File Pasca-Baterai Habis (`SELESAI DAN TERVERIFIKASI`):**
   - Menjalankan `git fsck --full`: tidak ada objek Git yang rusak (*corrupt*).
   - Memeriksa ukuran byte, jumlah baris, dan keberadaan karakter `NUL` (`0x00`) pada 17 file utama dokumentasi dan prototipe: seluruh file utuh (`NUL=False`).
2. **Uji Eksekusi Runtime JavaScript Seluruh Rute & State (`SELESAI DAN TERVERIFIKASI`):**
   - Menggunakan engine Windows Script Host (`cscript //Nologo`) untuk memuat `prototype/assets/config.js`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, dan `prototype/web/pages-2.js`.
   - Mengeksekusi seluruh **23 rute hash** (`/login`, `/change-password`, `/dashboard`, `/questions`, `/questions/new`, `/questions/preview`, `/exams`, `/exams/new`, `/exams/access`, `/monitoring`, `/grading`, `/results`, `/results/detail`, `/exceptions`, `/publication`, `/remedial`, `/remedial/new`, `/master`, `/settings`, `/audit`, `/notifications`, `/account`, `/states` — mencakup seluruh **24 halaman `W01–W24`**) × **2 peran** (`admin`, `teacher`) × **4 state** (`normal`, `loading`, `empty`, `error`) = **184 kombinasi render**, ditambah pemanggilan `A.toggleSidebar()` dan `A.toggleGrp('soal'|'nilai'|'sistem')`.
   - **Hasil:** **184 kombinasi menghasilkan HTML valid (`length > 50`) dengan 0 runtime/syntax error.**
3. **Uji Pencocokan Token CSS & Referensi Ikon SVG (`SELESAI DAN TERVERIFIKASI`):**
   - Membandingkan seluruh pemanggilan `var(--...)` di `prototype/assets/web.css` dan `prototype/assets/android.css` terhadap definisi di `prototype/assets/tokens.css` (**52 token terdefinisi, 0 token hilang**).
   - Membandingkan seluruh pemanggilan `H.icon('...')` di seluruh file JS terhadap objek `ICONS` di `web-core.js` (**22 ikon terdefinisi, 0 ikon hilang**).
4. **Verifikasi Visual Browser Nyata (Headless Edge), Validasi Kontras WCAG 2.1 AA, & Sinkronisasi Dokumen (`SELESAI DAN TERVERIFIKASI` pada Misi Lanjutan):**
   - Tangkapan layar nyata telah dirender dan diperiksa menggunakan **Microsoft Edge Headless (`msedge.exe --headless=new --screenshot`)** pada resolusi desktop (`1366x768`) dan tablet (`768x900`).
   - Lima penyempurnaan visual/CSS telah diterapkan dan diverifikasi ulang: perbaikan bentrokan class `.open` vs `.nav-group.is-open`, perbaikan border lembut `.badge`/`.pill`/`.note`, perapian ukuran ikon SVG `.act-ic`, tata letak responsif `.demo` & `.hdr` pada `<1180px` dan `<900px`, serta peningkatan kontras `--text-muted` (`#526071`) dan `--danger` (`#B91C1C`) sehingga **17 dari 17 pasangan token warna lulus WCAG 2.1 Level AA (`>= 4.5:1`)**.
   - Pengujian otomatis JScript mencakup **184 kombinasi rute–peran–state Web + 48 pemanggilan handler interaktif (`window.A.*`)** (**0 error**) serta **16 layar Android (`A01–A16`)** (**0 error**).
   - Ketidaksinkronan teks status pada `README.md` baris 5 dan tautan path laptop lama pada `docs/UI_UX_GUIDELINES.md` baris 82 telah diperbaiki.

---

### 7. Hal yang berpotensi bermasalah

1. **Perubahan Lokal Belum Naik ke GitHub (`PENTING`):**
   - Karena commit `f882ceb` (dan commit laporan audit ini) baru ada di Git lokal laptop baru dan belum ter-push ke `origin/main`, ChatGPT yang membaca langsung dari GitHub **belum bisa melihat `docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, atau `docs/AI_RECOVERY_REPORT.md` sampai Anda melakukan push ke GitHub**.
   - Selain itu, karena folder proyek berada di dalam `OneDrive\Documents\...`, sinkronisasi file lokal dibantu oleh OneDrive, tetapi pencadangan resmi ke GitHub tetap wajib dilakukan melalui `git push`.
2. **Ketidaksinkronan Teks Status di Dokumen Lama (`RENDAH — Sudah Dicatat`):**
   - `README.md` baris 5 masih menulis *"tahap dokumentasi. Belum ada UI..."* sementara baris 66 menulis *"Tahap 3 Selesai"*.
   - `docs/UI_UX_GUIDELINES.md` baris 82 masih memuat path absolut laptop lama (`C:\Users\User\...`).
   - Tiga keputusan tata letak UI di `ANTIGRAVITY_MEMORY.md` §5.2 sudah diterapkan di prototipe tetapi belum diberi nomor `D-xx` di `docs/DECISION_LOG.md`.
   - Ketiga hal ini sengaja dicatat tanpa diubah sepihak agar disinkronkan sekaligus setelah Anda meninjau hasil revisi Misi B.
3. **Seluruh Keputusan `[TERBUKA]` (`OQ-01`, `OQ-07`, `OQ-12`, `OQ-18`, `OQ-29`, `OQ-31`, dll.):**
   - Tetap ditampilkan sebagai placeholder eksplisit di prototipe dan tidak boleh dianggap sudah final sebelum Anda memutuskannya.

---

### 8. Posisi terakhir dan langkah berikutnya

**Posisi Terakhir Saat Ini:**
- Misi A (dokumen memori `AI_PROJECT_STATE.md` & `AI_WORKLOG.md`) dan Misi B (revisi kode UI/UX prototipe Website `W01–W24` bergaya *Clean Slate & Calm Precision*) **sudah selesai diimplementasikan dan di-commit di Git lokal (`f882ceb`)**, dilengkapi laporan pemulihan ini (`docs/AI_RECOVERY_REPORT.md`).

**Urutan Tindakan Paling Aman Berikutnya (Untuk Dilakukan Pemilik):**
1. **Langkah 1 — Push Commit Lokal ke GitHub:**
   - Buka **GitHub Desktop** di laptop baru (atau jalankan `git push origin main` langsung di terminal PowerShell interaktif Anda hingga jendela login GitHub muncul dan berhasil), lalu dorong (*push*) commit lokal ke `origin/main` agar `docs/AI_PROJECT_STATE.md`, `docs/AI_WORKLOG.md`, `docs/AI_RECOVERY_REPORT.md`, dan revisi prototipe tersimpan aman di GitHub serta dapat dibaca oleh ChatGPT.
2. **Langkah 2 — Tinjau Visual Prototipe Website Hasil Revisi Misi B di Browser:**
   - Buka file [`prototype/index.html`](../prototype/index.html) atau langsung [`prototype/web/index.html`](../prototype/web/index.html) di browser (Edge/Chrome).
   - Periksa tampilan halaman Login (`W01`), Dashboard Admin (`W04`), Dashboard Guru (`W05` — kini menggunakan tabel operasional tanpa 4 kartu angka besar), fitur *collapse/expand* sidebar desktop (tombol ikon panel di kiri atas header atau tombol *Ciutkan navigasi* di kiri bawah sidebar), buka-tutup submenu *accordion* (`Soal & Wadah Ujian`, `Penilaian & Hasil`, `Pengaturan & Sistem`), jalur *Breadcrumb* di atas judul halaman, serta badge 5 sumbu status yang kini memakai ikon SVG Lucide.
3. **Langkah 3 — Berikan Keputusan Review kepada Antigravity:**
   - Jika masih ada bagian warna, ukuran font, spasi, atau perilaku sidebar yang ingin disesuaikan, sampaikan catatan revisinya.
   - Jika desain sudah sesuai harapan, berikan instruksi untuk menyelaraskan dokumen pendukung Tahap 3 (`README.md`, `UI_UX_GUIDELINES.md`, `WEB_WIREFRAMES.md`, `DECISION_LOG.md`) atau melangkah ke tahap berikutnya.

---

### 9. Instruksi pemulihan untuk sesi Antigravity berikutnya

Salin atau gunakan konteks minimum berikut jika memulai sesi Antigravity baru:

```text
Baca terlebih dahulu:
1. docs/AI_RECOVERY_REPORT.md
2. docs/AI_PROJECT_STATE.md
3. docs/AI_WORKLOG.md
4. PROJECT_BASELINE.md

Condition faktual proyek saat ini:
- Misi A, Misi B, serta **Misi Utama Stage 3 (Misi A s.d. N — pemisahan menu datar Admin 5 item vs Guru 4 item, alur kontrol akses & pemantauan berbasis kelas, pembuat ujian Guru berurutan tanpa kuota awal, komponen status `[Ikon SVG] Teks`, polish Android siswa, dan pengujian otomatis `141/141 LULUS`)** SUDAH SELESAI diimplementasikan, diverifikasi, dan di-commit di branch `main`.
- Jangan mengubah `PROJECT_BASELINE.md` dan jangan memulai Tahap 4 / backend / database / Next.js / Android native sebelum pemilik memberikan persetujuan akhir atas Stage 3.
- Selalu baca dan perbarui `docs/AI_PROJECT_STATE.md` serta `docs/AI_WORKLOG.md` setiap selesai mengerjakan satu unit tugas.
```
