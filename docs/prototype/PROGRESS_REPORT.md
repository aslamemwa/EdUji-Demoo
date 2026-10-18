# PROGRESS REPORT — REVISI DESAIN TAHAP 3 (UI/UX EduExam)

**Waktu Pencatatan:** 2026-10-18 22:12:00 WITA (UTC+8)  
**Status Sesi:** Berhenti di tengah jalan (Audit Awal Selesai, Menunggu Persetujuan Konsep Desain)  
**Lokasi Direktori Proyek:** `C:\Users\User\Documents\ASlam\EduExam`

---

## 1. Tahap dan Progres Terakhir
* **Tahap Kerja Aktif:** Tahap 3 (Revisi Desain UI/UX & Prototipe Web Admin/Guru).
* **Posisi Terakhir:**
  * **Selesai:** 
    - Verifikasi lokasi fisik seluruh 25 file proyek di `C:\Users\User\Documents\ASlam\EduExam`.
    - Pembacaan & audit awal file inti styling dan navigasi: [`prototype/assets/tokens.css`](../../prototype/assets/tokens.css), [`prototype/assets/web.css`](../../prototype/assets/web.css), dan [`prototype/web/web-core.js`](../../prototype/web/web-core.js).
    - Identifikasi kelemahan desain terhadap referensi *Modern SaaS* (Next.js, Tailwind CSS, shadcn/ui, Lucide Icons, Supabase, Vercel, Linear, Plain, Cal.com).
  * **Belum Dilakukan:**
    - Modifikasi file CSS/JS prototipe (sesuai instruksi: DILARANG melakukan perubahan besar sebelum disetujui).
    - Restrukturisasi sidebar hamburger & submenu collapsible.
    - Implementasi breadcrumbs dan header modern shadcn/ui.

---

## 2. Pekerjaan yang Sudah Dilakukan
* **File yang Diperiksa/Dibaca:**
  1. [`prototype/assets/tokens.css`](file:///C:/Users/User/Documents/ASlam/EduExam/prototype/assets/tokens.css) (1.585 B) — Memeriksa palet token warna dan kontras.
  2. [`prototype/assets/web.css`](file:///C:/Users/User/Documents/ASlam/EduExam/prototype/assets/web.css) (8.426 B) — Memeriksa CSS layout, sidebar, header, tabel, button, dan badge.
  3. [`prototype/web/web-core.js`](file:///C:/Users/User/Documents/ASlam/EduExam/prototype/web/web-core.js) (14.000 B) — Memeriksa struktur router, fungsi `shell()`, generator navigasi `nav()`, dan generator badge `B`.
  4. [`PROJECT_BASELINE.md`](file:///C:/Users/User/Documents/ASlam/EduExam/PROJECT_BASELINE.md) — Memastikan seluruh batasan baseline tetap terjaga.

---

## 3. Hasil Audit Desain: Temuan Konkret & Bukti Kode

### A. Bagian yang Sudah Benar & Tetap Dipertahankan
1. **Pemisahan 5 Sumbu Status:** Status akses kelas (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), status pengerjaan, status penilaian, status pengecualian, dan status sesi operasional tetap terpisah di level logika (`web-core.js` baris 43–55).
2. **Pemisahan Identitas:** `appName` ("EduExam") dan `schoolName` ("SDIT Al-Farih") terpisah dan dapat diubah dinamis.
3. **Cakupan Halaman:** Struktur 24 halaman Web (W01–W24) dan 16 layar Android (A01–A16) lengkap mencakup semua skenario.
4. **Proteksi Hak Akses:** Penolakan akses untuk Guru pada halaman khusus Admin (`denied()` di `web-core.js` baris 69).

### B. Masalah Desain Konkret yang Ditemukan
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
    2. **Manajemen Ujian** (Accordion: Wadah Ujian, Bank Soal, Akses Kelas)
    3. **Pengerjaan & Pengawasan** (`/monitoring`)
    4. **Penilaian & Hasil** (Accordion: Hasil Ujian, Periksa Jawaban, Pengecualian, Publikasi)
    5. **Remedial** (`/remedial`)
    6. **Pengaturan & Master** (Accordion: Data Master, Profil Sekolah & Jam, Audit Log)

---

## 5. Kendala yang Menyebabkan Berhenti
* Pergantian giliran percakapan (*turn completion*) sebelum langkah konfirmasi dan revisi kode dimulai. Hal ini sesuai dengan instruksi kerja: **Wajib audit dan laporkan terlebih dahulu, lalu tunggu persetujuan pemilik sebelum melakukan revisi besar.**

---

## 6. Langkah Berikutnya (Setelah Persetujuan)
1. Perbarui `prototype/assets/tokens.css` dengan token warna & tipografi berbasis Tailwind/shadcn (Slate scale).
2. Perbarui `prototype/assets/web.css` untuk membersihkan visual noise (hilangkan border dashed kuning, rapikan tabel, perbaiki button & badge).
3. Perbarui `prototype/web/web-core.js` untuk menambahkan state sidebar (expanded/collapsed), accordion submenu, dan baris breadcrumb.
4. Sesuaikan `prototype/web/pages-1.js` dan `pages-2.js` agar kartu, tabel, dan form selaras dengan visual baru.
5. Uji rendering di browser untuk memastikan tidak ada fungsi yang rusak atau hilang.

---

## 7. Instruksi Melanjutkan (Prompt Siap Pakai)

Salin teks berikut untuk melanjutkan ke tahap revisi kode:

```text
Saya menyetujui hasil audit dan konsep revisi desain UI/UX Web EduExam (gaya shadcn/ui, collapsible sidebar, breadcrumbs, dan pembersihan visual noise). Silakan lanjutkan ke revisi kode prototipe (tokens.css, web.css, web-core.js, dan halaman terkait) tanpa mengubah kebutuhan baseline atau membuat backend.
```
