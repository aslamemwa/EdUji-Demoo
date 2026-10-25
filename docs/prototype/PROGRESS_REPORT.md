# PROGRESS REPORT — REVISI DESAIN TAHAP 3 (UI/UX EduExam)

**Waktu Pencatatan Awal (Audit):** 2026-10-18 22:12:00 WITA (UTC+8)  
**Pembaruan Revisi Misi B:** 2026-10-24 20:42:00 WITA (UTC+8)  
**Pembaruan Finalisasi Stage 3 (Misi Utama A–N):** 2026-10-25 02:00:00 WITA (UTC+8)  
**Pembaruan Prompt B, Prompt C, & Anatomi Kartu:** 2026-10-25 22:20:00 WITA (UTC+8)  
**Status Sesi:** Revisi & Pengujian UI/UX Stage 3 (Prompt B A–H, Prompt C Polesan Tata Letak/Responsif, Anatomi Kartu Ujian 4 Baris, & Toolbar Konteks Pemantauan) Selesai dan Terverifikasi Penuh (`182 LULUS / 0 GAGAL / 0 TIDAK DAPAT DIUJI`) — **Siap untuk Persetujuan Akhir Pemilik Produk**  
**Lokasi Direktori Proyek:** `c:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm`

---

## 1. Tahap dan Progres Terakhir
* **Tahap Kerja Aktif:** Tahap 3 (Revisi Desain UI/UX & Prototipe Web Admin/Guru).
* **Posisi Terakhir:**
  * **Selesai:** 
    - Verifikasi lokasi fisik seluruh file proyek di repositori lokal.
    - Pembacaan & audit awal file inti styling dan navigasi: [`prototype/assets/tokens.css`](../../prototype/assets/tokens.css), [`prototype/assets/web.css`](../../prototype/assets/web.css), dan [`prototype/web/web-core.js`](../../prototype/web/web-core.js).
    - Identifikasi kelemahan desain terhadap referensi *Modern SaaS* (Next.js, Tailwind CSS, shadcn/ui, Lucide Icons, Supabase, Vercel, Linear, Plain, Cal.com).
    - Implementasi revisi UI/UX prototipe statis Website (`W01–W24`) sesuai instruksi Misi B (lihat Bagian 8 di bawah).
  * **Menunggu Persetujuan / Review:**
    - Peninjauan visual oleh pemilik proyek terhadap hasil revisi UI/UX Website di browser.

---

## 2. Pekerjaan yang Sudah Dilakukan
* **File yang Diperiksa/Dibaca:**
  1. [`prototype/assets/tokens.css`](../../prototype/assets/tokens.css) — Memeriksa palet token warna dan kontras.
  2. [`prototype/assets/web.css`](../../prototype/assets/web.css) — Memeriksa CSS layout, sidebar, header, tabel, button, dan badge.
  3. [`prototype/web/web-core.js`](../../prototype/web/web-core.js) — Memeriksa struktur router, fungsi `shell()`, generator navigasi `nav()`, dan generator badge `B`.
  4. [`PROJECT_BASELINE.md`](../../PROJECT_BASELINE.md) — Memastikan seluruh batasan baseline tetap terjaga.

---

## 3. Hasil Audit Desain: Temuan Konkret & Bukti Kode

### A. Bagian yang Sudah Benar & Tetap Dipertahankan
1. **Pemisahan 5 Sumbu Status:** Status akses kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), status pengerjaan, status penilaian, status pengecualian, dan status sesi operasional tetap terpisah di level logika (`web-core.js` baris 43–55).
2. **Pemisahan Identitas:** `appName` ("EduExam") dan `schoolName` ("SDIT Al-Farih") terpisah dan dapat diubah dinamis.
3. **Cakupan Halaman:** Struktur 24 halaman Web (W01–W24) dan 16 layar Android (A01–A16) lengkap mencakup semua skenario.
4. **Proteksi Hak Akses:** Penolakan akses untuk Guru pada halaman khusus Admin (`denied()` di `web-core.js` baris 69).

### B. Masalah Desain Konkret yang Ditemukan (Pada Prototipe v1 Sebelum Revisi Misi B)
1. **Warna Kuning/Amber Terlalu Dominan & Border Dekoratif Berlebihan:**
   - *Bukti:* `.demo` menggunakan border bawah putus-putus kuning `border-bottom: 3px dashed #FCD34D` (`web.css` baris 5).
   - *Bukti:* Kotak catatan keputusan terbuka `.open` menggunakan latar kuning terang `#FFFBEB` dengan border putus-putus `border: 1px dashed var(--caution-bd)` (`web.css` baris 58).
   - *Dampak:* Mengurangi ketenangan visual, tampak seperti template pengumuman mencolok daripada aplikasi operasional presisi.
2. **Badge & Titik Status Terlalu Ramai:**
   - *Bukti:* Fungsi `badge()` di `web-core.js` baris 44–50 memaksa penggunaan karakter Unicode (`○`, `●`, `◐`, `■`, `◔`, `✔`, `⚠`, `⏱`, `⏳`, `✖`) dengan background warna pekat (`tone-caution`, `tone-critical`, dll.).
   - *Dampak:* Visual berantakan (*visual noise* tinggi), tidak selaras dengan gaya minimalis shadcn/ui.
3. **Sidebar Kaku, Tanpa Hamburger Desktop, dan Submenu Tidak Collapsible:**
   - *Bukti:* `web.css` baris 20–25 & 89–97 menetapkan lebar statis `width: 232px`. Hamburger `.burger` memiliki rule `display: none` pada desktop (`web.css` baris 27) dan hanya aktif pada layar `<1023px`.
   - *Bukti:* Di `web-core.js` baris 104–108, tautan submenu hanya diberi class `.sub` dengan indentasi `padding-left: 22px`, bersifat statis terbuka semua tanpa fitur accordion/collapsible.
4. **Hirarki Navigasi Kurang Matang (Belum Ada Breadcrumb Terintegrasi):**
   - *Bukti:* Fungsi `head()` (`web-core.js` baris 64) hanya merender badge nomor wireframe `[Wxx]` dan judul halaman `<h1>` tanpa jalur breadcrumb hierarkis (`Home / Ujian / Wadah Ujian`).
5. **Kurang Selaras dengan Arah Modern SaaS (shadcn/ui, Supabase, Linear):**
   - *Bukti:* Komponen tombol `.btn` (`web.css` baris 35) dan input (`web.css` baris 47) masih menggunakan radius 6px kaku dengan border tebal `border-strong (#CBD5E1)`, bayangan dialog pekat, dan tanpa dukungan varian shadcn (Default, Secondary, Outline, Ghost, Destructive).

---

## 4. Konsep Desain & Struktur Navigasi Baru yang Diajukan

### A. Konsep Visual "Clean Slate & Calm Precision" (shadcn/ui + Tailwind Style)
* **Palet Warna:** Netral berbasis Slate/Zinc (`#0F172A`, `#334155`, `#64748B`, `#E2E8F0`, `#F8FAFC`).
* **Aksen Operasional:** Menghilangkan border dashed kuning dan badge mencolok. Status diwakili dengan *dot badge* mikro (diameter 6px) yang rapi atau badge outline lembut dengan kontras terukur.
* **Komponen Standar shadcn/ui:**
  - *Button:* `default` (slate-900), `outline` (border slate-200), `ghost`, `secondary` (slate-100), `destructive` (red-600).
  - *Table:* Gaya Supabase Studio — baris bersih, header sticky tanpa background berat, hover halus.
  - *Cards:* Border tipis 1px (`#E2E8F0`), tanpa shadow tebal, sudut lengkung terukur (rounded-lg / 8px).

### B. Struktur Navigasi Baru (Collapsible Sidebar + Breadcrumbs)
* **Header Atas (Top Bar):**
  - Tombol Toggle Sidebar (Hamburger/Panel Icon) yang berfungsi di desktop maupun mobile.
  - Breadcrumb dinamis (`Dashboard / Manajemen Ujian / Wadah Ujian`).
  - Indikator Sesi Operasional ringkas & status koneksi.
  - Profil Pengguna & Notifikasi (dropdown bersih ala Vercel/Linear).
* **Sidebar Collapsible:**
  - Bisa diciutkan (*collapse*) menjadi icon-only (lebar 60px) atau disembunyikan.
  - Menu grup bertingkat dengan panah chevron buka-tutup (Accordion):
    1. **Home / Ringkasan** (`/dashboard`)
    2. **Manajemen Ujian / Soal & Wadah Ujian** (Accordion: Wadah Ujian, Bank Soal)
    3. **Kontrol Akses Kelas** (`/exams/access`)
    4. **Pemantauan Pengerjaan** (`/monitoring`)
    5. **Penilaian & Hasil** (Accordion: Hasil Ujian, Pemeriksaan Jawaban, Pengecualian Terlambat, Publikasi & Ekspor)
    6. **Remedial** (`/remedial`)
    7. **Data Master Sekolah** (`/master`)
    8. **Pengaturan & Sistem** (Accordion: Sesi & Profil Sekolah, Audit Log & Keamanan, Pusat Notifikasi, Pengaturan Akun)

---

## 5. Kendala yang Menyebabkan Berhenti (Pada Sesi 18 Oktober 2026)
* Pergantian giliran percakapan (*turn completion*) sebelum langkah konfirmasi dan revisi kode dimulai. Hal ini sesuai dengan instruksi kerja: **Wajib audit dan laporkan terlebih dahulu, lalu tunggu persetujuan pemilik sebelum melakukan revisi besar.**

---

## 6. Langkah Berikutnya (Setelah Persetujuan)
1. Perbarui `prototype/assets/tokens.css` dengan token warna & tipografi berbasis Tailwind/shadcn (Slate scale).
2. Perbarui `prototype/assets/web.css` untuk membersihkan visual noise (hilangkan border dashed kuning, rapikan tabel, perbaiki button & badge).
3. Perbarui `prototype/web/web-core.js` untuk menambahkan state sidebar (expanded/collapsed), accordion submenu, dan baris breadcrumb.
4. Sesuaikan `prototype/web/pages-1.js` dan `prototype/web/pages-2.js` agar kartu, tabel, dan form selaras dengan visual baru.
5. Uji rendering di browser untuk memastikan tidak ada fungsi yang rusak atau hilang.

---

## 7. Instruksi Melanjutkan (Arsip Prompt Sesi 18 Oktober 2026)

```text
Saya menyetujui hasil audit dan konsep revisi desain UI/UX Web EduExam (gaya shadcn/ui, collapsible sidebar, breadcrumbs, dan pembersihan visual noise). Silakan lanjutkan ke revisi kode prototipe (tokens.css, web.css, web-core.js, dan halaman terkait) tanpa mengubah kebutuhan baseline atau membuat backend.
```

---

## 8. Pembaruan Eksekusi Revisi Misi B (2026-10-24)

Seluruh poin rencana pada Bagian 6 di atas telah dieksekusi pada prototipe statis HTML/CSS/JavaScript di folder `prototype/`:

1. **Tipografi & Token Desain ([`prototype/assets/tokens.css`](../../prototype/assets/tokens.css), [`prototype/web/index.html`](../../prototype/web/index.html), [`prototype/index.html`](../../prototype/index.html)):**
   - Memuat font **`Geist`**, **`Geist Mono`**, dan **`Inter`** dengan fallback sistem yang aman serta mengaktifkan `tabular-nums` untuk seluruh kolom angka, jam, dan skor.
   - Menerapkan skala warna netral **Slate/Zinc** (`--slate-50` s.d. `--slate-950`), memperbaiki kontras `--text-muted` (`#526071`) dan `--danger` (`#B91C1C`) sehingga seluruh 17 pasangan warna utama & semantik lulus rasio kontras matematis **WCAG 2.1 Level AA (`>= 4.5:1`)**, serta mempertahankan seluruh token yang dipakai `android.css`.
2. **Pembersihan Visual Noise & Komponen SaaS ([`prototype/assets/web.css`](../../prototype/assets/web.css)):**
   - Menghapus border putus-putus kuning dekoratif pada `.demo` dan `.open`.
   - Memisahkan class `.nav-group.is-open` dari `.open` (kotak catatan `OQ-xx`) dan memperbaiki deklarasi `border-width`/`border-style` pada `.badge`, `.pill`, `.note`, dan `.banner` agar warna border lembut `--*-bd` dari `tokens.css` tampil presisi.
   - Menata ulang tombol (`.primary`, `.secondary`, `.warn`, `.danger`, `.ghost`), input/select dengan focus ring bersih, tabel sticky bergaya Supabase Studio, daftar tindakan operasional `.act-list`, serta responsivitas pada layar laptop (`1366×768`), tablet (`768×900`), dan mobile (`<= 640px`).
3. **Collapsible Sidebar, Accordion Submenu, Breadcrumbs, & Ikon SVG Lucide ([`prototype/web/web-core.js`](../../prototype/web/web-core.js)):**
   - Mengganti simbol Unicode kasar pada badge dengan **22 ikon vektor SVG Lucide inline** (`ICONS` / `H.icon`), sambil menjaga pemisahan tegas 5 sumbu status (`D-15`, `D-48`).
   - Menambahkan fitur *collapsible sidebar* di desktop (`248px` penuh ↔ `60px` *icon-rail* dengan tooltip) dan *slide-over drawer* di layar `<1024px`.
   - Menambahkan perilaku *collapsible accordion* pada 3 grup submenu (`Soal & Wadah Ujian`, `Penilaian & Hasil`, `Pengaturan & Sistem`) dengan tetap mematuhi pemisahan modul `D-44`.
   - Menambahkan *breadcrumb* hierarkis dinamis (`BC_MAP` + `breadcrumbHtml()`) di atas judul setiap halaman `W03–W24`.
4. **Penyelarasan Halaman `W01–W24` & Pengujian Nyata ([`prototype/web/pages-1.js`](../../prototype/web/pages-1.js), [`prototype/web/pages-2.js`](../../prototype/web/pages-2.js)):**
   - Mengganti 4 kartu angka besar dekoratif pada Dashboard Guru `W05` menjadi tabel ikhtisar operasional lintas kelas dan daftar antrean kerja nyata (patuh `PROJECT_BASELINE.md` §5.2 & §22).
   - Memverifikasi **184 kombinasi rute–peran–state** (`23` rute mencakup `W01–W24` × `2` peran × `4` state) + **48 pemanggilan handler interaktif (`window.A.*`)** menggunakan JScript engine (**0 error**), memverifikasi **16 layar Android (`A01–A16`)** (**0 error**), serta melakukan inspeksi tangkapan layar (*screenshot*) nyata melalui Microsoft Edge Headless (`1366×768` dan `768×900`).
5. **Status Saat Ini:** Dilanjutkan dengan penyempurnaan komprehensif **Misi Utama Stage 3 (Misi A s.d. Misi N)** pada Bagian 9 di bawah.

---

## 9. Pembaruan Finalisasi Stage 3 — Misi Utama A s.d. N (2026-10-25)

Berdasarkan catatan review pemilik produk pada instruksi **MISI UTAMA — AUDIT, REVISI, DAN FINALISASI STAGE 3 UI/UX EDUEXAM**, berikut adalah rincian 13 poin perubahan, verifikasi otomatis, dan kesiapan persetujuan akhir Stage 3:

### 9.1 Struktur Menu Baru yang Datar & Sederhana (Admin vs Guru)
- **Menu Admin (5 Menu Utama Datar, Tanpa Submenu Bertingkat):**
  1. `Dashboard` (`#/dashboard` — `W04`)
  2. `Kontrol Akses Ujian` (`#/exams/access` — `W11`)
  3. `Pemantauan dan Hasil Ujian` (`#/monitoring` — `W12/W13`, mencakup sub-rute detail hasil, pemeriksaan mode lihat, pengecualian, dan publikasi/ekspor)
  4. `Data Sekolah` (`#/master` — `W19`)
  5. `Pengaturan` (`#/settings` — `W20`, dilengkapi tautan ke `Audit & Keamanan` `#/audit`)
- **Menu Guru (4 Menu Utama Datar, Tanpa Submenu Bertingkat):**
  1. `Dashboard` (`#/dashboard` — `W05`)
  2. `Ujian dan Soal` (`#/exams` — `W09`, mencakup pembuat ujian `#/exams/new` dan bank soal `#/questions`)
  3. `Hasil dan Penilaian` (`#/monitoring` — `W12/W13`, mencakup pemeriksaan `#/grading`, detail jawaban `#/results/detail`, pengecualian `#/exceptions`, izin remedial `#/remedial`, dan publikasi/ekspor `#/publication`)
  4. `Notifikasi` (`#/notifications` — `W22`)

### 9.2 Pemisahan Hak Akses Admin vs Guru (`Misi C`)
- **Admin** berfokus pada operasional sekolah, pembukaan/penutupan akses ujian per kelas, pemantauan pengerjaan, keputusan pengecualian jawaban terlambat, data master sekolah, serta pengaturan sesi operasional. Admin **tidak membuat/mengedit soal atau ujian** (rute `/exams`, `/exams/new`, `/questions`, `/questions/new`, `/questions/preview`, `/remedial/new` menampilkan halaman penolakan akses `denied()` ketika dibuka sebagai Admin).
- **Guru** berfokus pada pembuatan ujian dan soal, pemeriksaan jawaban esai/`NEEDS_REVIEW`, pengajuan pengecualian jawaban terlambat, pemberian izin remedial, dan pemantauan nilai. Guru **tidak mengelola akun Guru lain, tidak mengelola data master sekolah, dan tidak membuka/menutup akses ujian per kelas** (rute `/exams/access`, `/master`, `/settings`, `/audit` menampilkan halaman penolakan akses ketika dibuka sebagai Guru).
- Tidak ada tombol ganti peran di dalam halaman akun pengguna (`#/account`); pemilih peran hanya berada pada bilah atas `KONTROL SIMULASI` (`.demo`) yang ditandai bukan bagian produk.
- Halaman penolakan akses menyatakan secara jujur bahwa pembatasan pada prototipe ini adalah simulasi antarmuka frontend, sedangkan penegakan otorisasi sesungguhnya wajib dilakukan oleh backend server pada Tahap 4+.

### 9.3 Penyederhanaan Alur Pembuatan Ujian Guru (`Misi F` — [`prototype/web/pages-3.js`](../../prototype/web/pages-3.js))
- Di halaman `Ujian dan Soal` (`#/exams`) → `Buat Ujian Baru` (`#/exams/new`):
  - Guru **langsung mengetik judul ujian secara bebas** (mis. *"Evaluasi IPAS Bab Energi"*) tanpa diwajibkan memilih dropdown mata pelajaran di awal.
  - Guru memilih kelas sasaran (`3A–6B`) dengan kotak centang.
  - Guru menambahkan soal **secara berurutan satu per satu** (`+ Pilihan ganda`, `+ Esai`, `+ Benar/Salah`, `+ Jawaban singkat`) **tanpa harus menetapkan kuota/jumlah soal di awal**. Ringkasan jumlah dan komposisi soal (`#qsum`) dihitung otomatis.
  - Pada soal pilihan ganda, Guru dapat menambah/menghapus opsi jawaban (2–5 opsi) dan menetapkan kunci jawaban melalui tombol radio.
  - Menghapus soal kosong langsung menghapus kartu soal, sedangkan menghapus soal yang sudah terisi menampilkan modal konfirmasi.
  - Tersedia 3 aksi jelas: **Simpan draf** (`prep = DRAFT`, akses `Belum bisa dibuka`), **Pratinjau** (menampilkan tampilan siswa tanpa membocorkan kunci jawaban), dan **Tandai siap digunakan** (`prep = READY`, memvalidasi kelengkapan soal/kunci/kelas, meminta konfirmasi yang menegaskan bahwa tindakan ini **tidak membuka akses siswa**, serta mengirim notifikasi ke Admin).

### 9.4 Penyederhanaan Dashboard Admin & Kontrol Akses Ujian per Kelas (`Misi D` — [`prototype/web/pages-3.js`](../../prototype/web/pages-3.js))
- **Dashboard Admin (`W04`):** Menampilkan status sesi operasional, daftar tindakan prioritas (`Perlu tindakan`), serta tabel ujian yang dikelompokkan menurut status akses (`Sedang dibuka`, `Belum dibuka`, `Akses ditutup atau selesai`) tanpa kartu angka dekoratif.
- **Kontrol Akses Ujian (`W11` — `#/exams/access`):**
  - Alur 2 langkah: **1. Pilih kelas (`3A–6B`)** → **2. Atur akses ujian Kelas X**.
  - Sebelum kelas dipilih, tabel ujian tidak ditampilkan agar halaman tidak penuh.
  - Setelah kelas dipilih, Admin langsung melihat daftar ujian yang sudah disiapkan Guru untuk kelas tersebut beserta judul dari Guru (tanpa wajib memilih mata pelajaran).
  - Ujian yang masih berstatus `Draf` ditampilkan terpisah pada bagian **Belum bisa diatur** dengan penjelasan bahwa akses baru dapat dibuka setelah Guru menandainya siap digunakan.
  - Mendukung aksi per ujian (`Buka akses`, `Tutup akses`, `Selesaikan…`) maupun aksi massal (`Pilih semua`, `Buka akses terpilih`, `Tutup akses terpilih`, `Buka semua yang memenuhi syarat (N)`).
  - Setiap perubahan akses wajib melewati modal konfirmasi yang menampilkan jumlah dan nama ujian terdampak, ujian yang tidak ikut diproses beserta alasannya (mis. *Masih draf Guru*), serta jaminan bahwa penutupan akses **tidak memutus siswa yang sedang mengerjakan (`IN_PROGRESS`)**.

### 9.5 Penyatuan Pemantauan dan Hasil Ujian Berbasis Kelas (`Misi E` — [`prototype/web/pages-3.js`](../../prototype/web/pages-3.js))
- Halaman `#/monitoring` (`Pemantauan dan Hasil Ujian` untuk Admin / `Hasil dan Penilaian` untuk Guru) menggabungkan pemantauan pengerjaan dan hasil nilai dalam alur berbasis kelas:
  1. Pilih kelas (`3A–6B`).
  2. Pilih ujian pada kelas tersebut.
  3. Gunakan tab terfokus:
     - `Sedang mengerjakan (N)`
     - `Sudah mengirim (N)`
     - `Belum mulai (N)`
     - `Perlu diperiksa (N)` *(hanya muncul bila ujian memiliki soal esai atau jawaban singkat)*
     - `Nilai dan hasil` *(menampilkan tabel 3 kolom nilai terpisah sesuai `D-47`: `Nilai sementara otomatis`, `Pemeriksaan`, dan `Nilai akhir`, dilengkapi status publikasi serta tombol `Detail`, `Ekspor Excel…`, dan `Publikasi hasil…`)*.
- Sub-halaman terkait (`#/results/detail`, `#/grading`, `#/exceptions`, `#/publication`, `#/remedial`) dilengkapi tombol kembali langsung ke `#/monitoring`.

### 9.6 Perbaikan Sidebar Collapsible & Scroll Independen (`Misi G` — [`prototype/assets/web.css`](../../prototype/assets/web.css), [`prototype/web/web-core.js`](../../prototype/web/web-core.js))
- Pada desktop (`>=1024px`), sidebar mulai dalam keadaan **ringkas (`icon-only`, lebar `60px`)** setelah login agar ruang kerja utama lega, dan dapat diperluas menjadi **`264px`** melalui tombol toggle di header (`.burger`) maupun di kaki sidebar tanpa ada label menu yang terpotong (`scrollWidth <= clientWidth`).
- Kontainer `.body` (`flex: 1; min-height: 0; overflow: hidden`) memisahkan area scroll secara independen antara `.side` (`overflow-y: auto`) dan `#main` (`overflow-y: auto`) sehingga saat konten utama di-scroll panjang, header dan sidebar tetap stabil di tempatnya.
- Pada tablet dan HP (`<=1023px`), sidebar berubah menjadi *slide-over drawer* (`visibility: hidden` saat tertutup agar tidak menerima fokus keyboard) yang membuka lewat tombol hamburger dan otomatis menutup saat memilih menu, mengklik backdrop, atau menekan `Escape`.

### 9.7 Komponen Status Natural Tanpa Kotak/Border Berlebihan (`Misi H` — [`prototype/web/web-core.js`](../../prototype/web/web-core.js), [`prototype/assets/web.css`](../../prototype/assets/web.css))
- Seluruh status di aplikasi Web menggunakan komponen tunggal `H.st(tone, iconSvg, label)` (`.st`, `.st-ic`, `.st-tx`) dengan pola **`[Ikon SVG Lucide 15px] Teks status`**, tanpa latar kotak, tanpa border, dan tanpa bentuk *pill*.
- Warna semantik (`st-neutral`, `st-positive`, `st-caution`, `st-info`, `st-critical`) hanya diterapkan pada ikon, sementara teks menggunakan warna teks utama sehingga makna status selalu jelas lewat ikon + teks (tidak bergantung pada warna saja).
- Hasil pemeriksaan DOM otomatis memastikan **`0` elemen `.badge` atau `.pill`** tersisa di seluruh 22 rute × 2 peran (`111` instans `.st` terverifikasi memiliki SVG + teks tanpa background/border).

### 9.8 Polish Terarah Aplikasi Android Siswa (`Misi I` — [`prototype/android/android.js`](../../prototype/android/android.js), [`prototype/assets/android.css`](../../prototype/assets/android.css))
- Mempertahankan desain layar siswa yang hangat dan tenang (`#FCFBF7` di dalam bingkai `.phone`) serta seluruh 16 layar (`A01–A16`).
- Meningkatkan keterbacaan pada layar pengerjaan soal (`A07`):
  - Header progres menampilkan nomor soal (`Soal X dari Y`) berdampingan dengan jumlah terjawab (`Terjawab: X/Y` pada `#qdone`) dan progress bar (`role="progressbar"`, `#qprog`) yang **langsung diperbarui secara real-time** baik saat memilih opsi PG/B-S maupun saat mengetik jawaban singkat/esai (`updProg()`).
  - Menambahkan keterangan jujur di layar pengerjaan bahwa pada prototipe HTML ini penyimpanan perangkat dan sinkronisasi server disimulasikan di memori peramban.
  - Merapikan bar tombol navigasi bawah `.qnav` (`← Sebelumnya` dan `Berikutnya →` / `Periksa & Kirim`), tinggi dan transisi tombol opsi `.opt` (`min-height: 58px`), kepala panel demo `.panel .demohd` (tanpa border dashed kuning), serta responsivitas penuh pada layar sempit `<=540px` (`390×844` tanpa overflow horizontal).

### 9.9 Sistem Notifikasi Simulasi (`Misi J` — [`prototype/web/pages-3.js`](../../prototype/web/pages-3.js))
- Notifikasi difilter berdasarkan peran (`H.myNotifs()`): Admin menerima notifikasi ujian baru yang siap dibuka, pengajuan pengecualian terlambat, dan indikasi keamanan; Guru menerima notifikasi pengiriman jawaban siswa, jawaban esai yang menunggu pemeriksaan, perubahan akses ujian oleh Admin, dan pembuatan izin remedial.
- Setiap item notifikasi menampilkan ikon jenis kejadian, judul, status `Baru`, konteks kelas/ujian, waktu kejadian, tombol `Tandai dibaca`, dan tombol `Buka detail` yang mengarahkan ke halaman terkait.
- Dilengkapi pernyataan jujur bahwa notifikasi ini adalah simulasi di memori peramban dan belum melakukan *polling* ke server (~20 detik sesuai rekomendasi `R-08`).

### 9.10 Hasil Pengujian Otomatis & Visual Nyata (`Misi M1–M6` — [`prototype/tests/stage3-tests.html`](../../prototype/tests/stage3-tests.html), [`prototype/tests/run-tests.ps1`](../../prototype/tests/run-tests.ps1))
- **Perbaikan Runner (`Tahap 1`):** `prototype/tests/run-tests.ps1` diperbaiki agar menyajikan folder `prototype/` melalui server HTTP lokal (`http://localhost:<port>/`) menggunakan `System.Net.HttpListener` dan menerima laporan melalui `POST /__report` pada origin yang sama, mengatasi blokir CORS / *Private Network Access* Chromium pada protokol `file://`.
- **Hasil Eksekusi Suite Uji Otomatis di Microsoft Edge Headless (`141` Pengujian):**
  - **`PASS` (`LULUS`):** **141**
  - **`FAIL` (`GAGAL`):** **0**
  - **`BLOCKED`:** **0**
  - **`NOT TESTED` (`TIDAK DAPAT DIUJI`):** **0**
  - Cakupan kelompok uji:
    1. `M1 Navigasi & peran` (12/12 LULUS)
    2. `G/K Sidebar & responsif` — desktop `1366×768`, layar pendek `1366×300`, tablet `768×900`, HP `390×844` (22/22 LULUS)
    3. `M2 Alur Guru` — daftar ujian, buat ujian bebas judul, tambah/hapus soal & opsi PG, validasi publikasi, pratinjau tanpa kunci, simpan/lanjutkan draf, publikasi `READY` tanpa membuka akses, notifikasi ke Admin (24/24 LULUS)
    4. `M3 Alur Admin` — pilih kelas `3A–6B`, pemisahan draf `Belum bisa diatur`, buka/tutup akses individu & konfirmasi dampak, siswa `IN_PROGRESS` tidak terputus saat akses ditutup, aksi massal `Buka semua yang memenuhi syarat` & `Buka akses terpilih` dengan pengecualian draf eksplisit (24/24 LULUS)
    5. `M4 Pemantauan & hasil` — pilih kelas & ujian, visibilitas kondisional tab `Perlu diperiksa`, pemisahan 3 kolom nilai `D-47`, mode lihat Admin vs tombol `Periksa jawaban` Guru (19/19 LULUS)
    6. `H Komponen status` — `0` `.badge`/`.pill` di 22 rute × 2 peran, `111` komponen `.st` berikon SVG + teks tanpa latar/border, pemisahan sumbu `B.access` vs `B.attempt` (8/8 LULUS)
    7. `Sapuan rute×peran×state` — 176 kombinasi (22 rute × 2 peran × 4 state) ter-render penuh dengan 0 error JS (2/2 LULUS)
    8. `J Notifikasi` — filter per peran, kelengkapan metadata, lencana belum dibaca, dan pernyataan simulasi jujur (4/4 LULUS)
    9. `K Aksesibilitas dasar` — asosiasi `label`/`aria-label`, ukuran target sentuh/klik, fokus keyboard, dan 0 overflow horizontal di `390×844` & `768×900` (6/6 LULUS)
    10. `M5 Alur Android Siswa` — alur lengkap `A02→A03→A04→A05 (4 skenario nama)→A06→A07 (PG, B/S, singkat, esai + offline/online sync)→A08 (Peta soal & Kirim Ulang)→A09→A10`, sapuan `A01–A16`, dan responsivitas `390×844` (20/20 LULUS)
- **Verifikasi Visual Tangkapan Layar Nyata (`M6`):** 9 tangkapan layar PNG diambil dan diperiksa secara visual menggunakan Microsoft Edge Headless (`1366×768`, `768×900`, `390×844`, dan `1100×840`).

### 9.11 Keterbatasan Prototipe Statis Dibanding Sistem Produksi
1. **Penyimpanan Sementara di Memori Peramban:** Seluruh perubahan data (pembuatan ujian baru, pembukaan/penutupan akses kelas, pemeriksaan skor, pengajuan/keputusan pengecualian, pemberian izin remedial, dan jawaban siswa di Android) disimpan di memori JavaScript tab peramban dan kembali ke data contoh awal saat halaman dimuat ulang (*refresh*).
2. **Simulasi Jaringan & Sinkronisasi:** Indikator `Menyinkronkan…` → `Tersinkron ke Server` pada prototipe Android menggunakan pewaktu lokal (`setTimeout`), bukan komunikasi HTTP/API ke server.
3. **Pembatasan Peran di Sisi Antarmuka:** Penolakan halaman Admin/Guru pada prototipe ini hanya berupa pelindung tampilan (*UI guard*); penegakan keamanan dan otorisasi sesungguhnya wajib diimplementasikan di backend API pada Tahap 5.
4. **Ekspor Excel Simulasi:** Tombol `Unduh Berkas Excel (.xlsx)` pada `W17` menampilkan simulasi proses tanpa menghasilkan berkas `.xlsx` dari server.

### 9.12 Keputusan Terbuka yang Tetap Dijaga (`[TERBUKA]`)
Prototipe menjaga seluruh item `[TERBUKA]` di `docs/DECISION_LOG.md` tanpa menguncinya secara sepihak:
- `OQ-01` (jam penguncian operasional default `16.00 WITA` sebagai contoh visual), `OQ-07` (timeout sesi login), `OQ-12` & `OQ-18` (wewenang publikasi hasil, aturan publikasi nilai sementara, dan bentuk hasil `H-1/H-2/H-3` di Android), `OQ-13` (hak ubah `SchoolProfile`), `OQ-15` (toleransi variasi ketikan jawaban singkat), `OQ-16` (ketiadaan jadwal buka/tutup otomatis di MVP), `OQ-17` (mekanisme teknis deteksi pindah aplikasi Android), `OQ-19`..`OQ-29`, serta `OQ-31` (penyelesaian nama siswa ganda di kelas yang sama).

### 9.13 Rekomendasi Kesiapan Persetujuan Akhir Stage 3
- Seluruh kebutuhan produk pada `PROJECT_BASELINE.md`, seluruh arahan desain dan penyederhanaan alur pada **MISI UTAMA Stage 3 (`Misi A–N`)**, serta **Revisi Terpadu Stage 3 (`Misi C–J`)** telah terpenuhi dan terverifikasi otomatis (`167/167 LULUS`, `0 GAGAL`, `0 TIDAK DAPAT DIUJI`).
- **Rekomendasi:** **Stage 3 (Prototipe UI/UX Website Admin/Guru & Aplikasi Android Siswa) SIAP DISETUJUI oleh pemilik produk** sebagai acuan final sebelum memulai Tahap 4 (Struktur Proyek, Model Data Final, dan Kontrak API).

---

## 10. Laporan Penyelesaian Revisi Terpadu Stage 3 — Misi C s.d. J (25 Oktober 2026)

Berdasarkan spesifikasi **Revisi Terpadu Stage 3: UI/UX, Frontend, Interaksi, dan Laporan (Misi C–J)**, seluruh peningkatan tambahan berikut telah diimplementasikan dan diverifikasi secara nyata:

### 10.1 Evaluasi Stack & Arsitektur Modular (`Misi C`)
- Karena lingkungan Windows lokal tidak menyediakan runtime `Node.js` / `npm` (`CommandNotFoundException`), migrasi penuh ke kompilasi Next.js tidak dipaksakan agar tidak merusak keutuhan prototipe statis yang sudah berjalan.
- Sebagai gantinya, pola komponen `shadcn/ui`, token desain konsisten (`tokens.css`, `web.css`), ikon vektor Lucide inline (`web-core.js`), modul penyimpanan simulasi deterministik ([`prototype/assets/sim-store.js`](../../prototype/assets/sim-store.js)), dan modul editor rich-text per rentang teks ([`prototype/assets/rich.js`](../../prototype/assets/rich.js)) diterapkan secara modular tanpa dependensi eksternal.

### 10.2 Baseline Desain & Komponen Bersama (`Misi D`)
- Komponen status di seluruh halaman Web tetap menggunakan pola natural **`[Ikon SVG] Teks`** (`span.st`) tanpa latar kotak atau border (`0` `.badge`/`.pill` di seluruh 22 rute × 2 peran).
- Warna aksen terukur (`--accent: #4F46E5`, `--accent-soft: #EEF2FF`, `--accent-ring`) diterapkan pada aksi utama, fokus input, tab aktif, dan indikator progres tanpa mengubah karakter *Clean Slate & Calm Precision*.

### 10.3 Dashboard Guru (Accordion & Pengelompokan Kelas) dan Pemantauan (`Misi E`)
- Bagian **`Perlu ditindaklanjuti`** (`#acch-todo`, `#accb-todo`) dan **`Ujian saya`** (`#acch-mine`, `#accb-mine`) pada Dashboard Guru dibuat sebagai komponen *collapsible/expandable accordion* yang aksesibel (`aria-expanded`, `aria-controls`, `role="region"`) dan menampilkan ringkasan pekerjaan/jumlah ujian (`.acc-sum`) saat diciutkan.
- Daftar ujian Guru dikelompokkan berdasarkan kelas sasaran (`Kelas 3A`, `Kelas 3B`, `Kelas 4A`, `Kelas 4B`, `Kelas 5A`, `Kelas 5B`, dst.) menggunakan struktur `.xg` dan `.xrow`, menampilkan judul, status kesiapan & akses kelas, jumlah siswa mulai vs mengumpulkan, progress bar `.pbar`, indikator jawaban menunggu pemeriksaan, serta tombol `Pantau` dan `Pratinjau`.
- Pemantauan peserta (`partOf`) menggabungkan data contoh awal dengan percobaan simulasi nyata dari `Sim.attempts()`, menampilkan nama yang diketik siswa, ID unik percobaan, waktu mulai/kumpul, dan memisahkan secara tegas status pengerjaan (`Sedang mengerjakan` / `Sudah dikirim`) dari status pemeriksaan Guru (`Menunggu pemeriksaan` / `Belum final`).

### 10.4 Identitas Siswa Nama Bebas & Isolasi Percobaan (`Misi F` & `D-49`)
- Pada prototipe Android (`A05`), siswa memilih kelas & kelompok lalu mengetik nama secara bebas tanpa penolakan pencocokan daftar nama (*roster*).
- Setiap percobaan siswa yang dimulai (`D.start()`) mendapatkan ID unik (`att-...`) melalui `Sim.addAttempt`, sehingga dua siswa atau dua percobaan dengan nama yang sama persis tercatat sebagai percobaan terpisah dan tidak pernah saling menimpa.
- Perbedaan aturan ini terhadap `PROJECT_BASELINE.md` (`D-36`, `D-41`, `D-45`) telah dicatat secara eksplisit pada `A05` dan [`docs/DECISION_LOG.md`](../DECISION_LOG.md) (`D-49`) tanpa mengubah `PROJECT_BASELINE.md`.

### 10.5 Editor Soal Rich-Text Per Rentang Teks, Gambar, & Pengacakan Deterministik (`Misi G`)
- **Rich-text per rentang teks ([`prototype/assets/rich.js`](../../prototype/assets/rich.js)):** Mendukung pemilihan kata/frasa sebagian di dalam kalimat pertanyaan untuk diberi format **Tebal (`B`)**, **Miring (`I`)**, **Garis bawah (`U`)**, serta **ukuran huruf** (preset `Kecil 12px`, `Normal 16px`, `Besar 22px`, `Judul 30px`, maupun input khusus `8–72 px`). Mendukung kombinasi beberapa format pada rentang yang sama maupun beberapa rentang berbeda dalam satu soal.
- **Pelestarian Seleksi & Sanitasi:** Tombol toolbar mencegah kehilangan fokus seleksi (`mousedown` `preventDefault` + penyimpanan `Range` terakhir `ed.__r`), dan output HTML disanitasi ketat (`Rich.sanitize`) sebelum disimpan atau dirender di pratinjau maupun layar Android.
- **Gambar Soal & Pilihan Jawaban:** Mendukung penyisipan gambar (`data:image/png|jpeg|gif|webp;base64`) pada badan pertanyaan (`Rich.insertImage` dengan penciutan seleksi agar tidak menimpa kata terpilih) maupun pada setiap pilihan jawaban PG (`A.dOptImg` / `A.dOptImgDel`).
- **Pengacakan Deterministik (`Sim.arrange`):** Opsi `Acak urutan soal` (`shuffleQ`) dan `Acak urutan pilihan jawaban` (`shuffleOpt`) menggunakan fungsi hash 53-bit (`cyrb53`) terhadap ID soal/pilihan + seed percobaan (`attemptId`), sehingga urutan stabil selama percobaan berlangsung, tidak mengubah urutan asli Guru, dan jawaban PG siswa tetap dipetakan ke `optId` pilihan asli (`recordAns`).

### 10.6 Microinteraction Android Siswa (`Misi H`)
- Penambahan umpan balik tekan taktil (`:active { transform: scale(.985) }`), penegasan opsi jawaban terpilih (`.opt.sel`), animasi transisi kartu soal saat berpindah nomor (`.qcard.enter`), transisi halus bar progres (`.prog i`), dan tata letak responsif gambar soal/opsi pada [`prototype/assets/android.css`](../../prototype/assets/android.css).

### 10.7 Hasil Verifikasi Akhir (`Misi J` & Penyempurnaan Visual Medtech Analytics UX — `172 / 172 LULUS`)
- Penyempurnaan visual tahap akhir mengikuti referensi **HALO LAB Medtech platform dashboard analytics UX** (`#F3F5F9` kanvas sejuk, `#FFFFFF` kartu bersih, `#3B5BDB` aksen biru-indigo, bagian collapsible `Perlu tindakan`, `Perlu ditindaklanjuti`, dan `Ujian saya` yang dimulai tertutup saat pertama dibuka, grid kartu per kelas `.cls-grid > .cls-card` pada `Ujian saya` dengan satu status non-redundan per ujian, serta tabel terstruktur pada `/exams`).
- Eksekusi nyata `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1 -Port 8780` di Microsoft Edge Headless menghasilkan:
  - **`RINGKASAN: 172 pengujian | LULUS 172 | GAGAL 0 | TIDAK DAPAT DIUJI 0`** (mencakup 140 pengujian regresi Misi A–N + 32 pengujian `Tahap 2 Misi C-J & Visual Refinement`).

---

## 11. Laporan Penyelesaian Prompt B, Prompt C, Anatomi Kartu Ujian 4 Baris, & Toolbar Konteks Pemantauan (25 Oktober 2026)

### 11.1 Ringkasan Implementasi Prompt B (Poin A–H)
- **Dashboard Guru (`W05`):** `Ujian saya` difilter khusus menampilkan ujian aktif (`OPEN`), dikelompokkan per Kelas & Mata Pelajaran tanpa draf (draf di `/exams`), menampilkan progres pengerjaan Sudah/Belum mengumpulkan, dan tombol aksi `Pantau ujian`.
- **Navigasi & Operasional:** Breadcrumb redundan pada halaman root disembunyikan (`trail.length <= 1`), hierarki breadcrumb tetap ada di sub-halaman. Indikator kunci sesi `16.00 WITA` disembunyikan di navbar Guru & dipertahankan di navbar Admin.
- **Halaman Ujian (`/exams`, `W09`):** Tabel disederhanakan dengan filter pencarian, filter kelas, dan filter status ujian.
- **Hasil & Ekspor Excel (`/publication`, `W17`):** Header natural (`Pilih Kelas`, `Pilih Ujian — Kelas X`) dan dua tombol & pratinjau ekspor Excel terpisah sesuai baseline: File 1 (Rekap nilai siswa) & File 2 (Rincian jawaban siswa).
- **Editor Soal:** Input ukuran font langsung (`px`) tanpa tombol `Terapkan`, serta ikon SVG gambar ringkas dengan tooltip ramah.
- **Aplikasi Siswa Android:** Keterbacaan tipografi ditingkatkan, 3 state proses eksplisit (`Memuat ujian…`, `Menyimpan jawaban…`, `Menyinkronkan jawaban…`), ikon peringatan segitiga SVG (`WARN_TRI`), dan catatan teknis `OQ-17`.
- **Halaman Login:** Ilustrasi vektor SVG desktop bertema ujian (`LOGIN_SVG`).

### 11.2 Ringkasan Implementasi Prompt C (Polesan Tata Letak & Responsif)
- **Komponen Bersama Standar:** Pembungkus header halaman `.ph-main` & `.ph-acts`, kartu sesi operasional `.ses-card`, bilah konteks `.ctx-bar` dan panel konteks `.ctx-panel` dengan kelompok aksi `.act-group`, strip ringkasan metrik `.sum-strip`, perapian sel aksi tabel `.td-acts` / `.act-btns`, filter `.f-search`, bilah aksi massal `.bulkbar`, serta pembungkus tabel aksesibel `.tw[tabindex="0"]`.
- **Dashboard Admin Collapsible:** 5 bagian collapsible (`accSection`: `Perlu tindakan`, `Ujian yang sedang dibuka`, `Ujian yang belum dibuka`, `Akses ditutup`, `Ujian selesai`), seluruhnya dimulai dalam status tertutup (`collapsed` / `aria-expanded="false"`) saat halaman pertama kali dibuka.
- **Audit Responsif 7 Ukuran Layar:** Uji komprehensif pada `320px`, `375px`, `390px`, `430px`, `768px`, `1280px`, dan `1440px`. Dipastikan seluruh 7 viewport memiliki **0 horizontal document overflow**.

### 11.3 Revisi Anatomi Kartu Ujian 4 Baris Bersih
- Diterapkan pada Dashboard Guru (`#/dashboard` bagian Ujian saya) dan Dashboard Admin (`#/dashboard` pada 4 bagian status ujian: Ujian yang sedang dibuka, Ujian yang belum dibuka, Akses ditutup, dan Ujian selesai):
  - **Baris 1:** Tag netral kelas `.cls-tag-clean` (tanpa titik `.cls-dot`, tanpa background pil mencolok) di kiri + status akses kelas `H.B.access` (`.st` ikon SVG + teks) di kanan.
  - **Baris 2:** Judul mata pelajaran sebagai heading utama `.cls-exam-t` (16px font-weight 600) + subjudul tanggal/waktu `.cls-exam-sub`.
  - **Baris 3:** `.cls-prog-box` dengan metrik `subm dari total siswa mengumpulkan` & `pct%` di atas, full-width progress bar `.pbar` di tengah, dan rincian `Sudah mengumpulkan: subm` & `Belum: notSubm` di bawah (atau kondisi B untuk ujian `NOT_OPEN` dengan 0 attempt: teks informatif `Sudah disiapkan Guru · Belum ada siswa mengerjakan` + progress bar netral 0%).
  - **Baris 4:** Tombol aksi kontekstual `.cls-exam-act`.

### 11.4 Penyederhanaan Toolbar Konteks Pemantauan (`#/monitoring`)
- Menghapus blok ringkasan angka `.sum-strip` yang redundan pada `#/monitoring`.
- Menyatukan toolbar `.ctx-panel` menjadi 1 baris di desktop dan 2 baris rapi di mobile: tombol `← Ganti ujian` + nama mapel `<b>${inferSubject(e)}</b>` + status `H.B.access` di kiri, dan kelompok aksi `.act-group` di kanan tanpa pengulangan teks kelas berulang.

### 11.5 Hasil Verifikasi Pengujian Otomatis Browser Aktual (182 / 182 LULUS)
- Eksekusi nyata `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1` via Microsoft Edge Headless:
  - **`RINGKASAN: 182 pengujian | LULUS 182 | GAGAL 0 | TIDAK DAPAT DIUJI 0`**
  - **0 JavaScript runtime errors.**
  - **0 badge/pill visual noise.**
  - **0 document horizontal overflow pada 320px s.d. 1440px.**
- Integritas acuan: `PROJECT_BASELINE.md` (31.455 byte) dan `docs/PRD.md` (19.190 byte) **100% utuh tanpa perubahan (0 diff)**.
