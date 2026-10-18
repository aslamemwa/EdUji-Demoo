# ANTIGRAVITY RESUME PROMPT — PROMPT SIAP SALIN UNTUK LAPTOP BARU

Dokumen ini berisi prompt siap salin untuk memulai sesi baru di Antigravity setelah repositori `aslamemwa/EduExamm` di-clone ke laptop baru.

Tersedia **dua pilihan prompt** di bawah ini:
- **Prompt A (Direkomendasikan — Verifikasi Dulu):** Meminta Antigravity membaca seluruh memori, memeriksa kondisi file & Git di laptop baru, melaporkan hasil perbandingan, lalu menunggu instruksi Anda.
- **Prompt B (Verifikasi + Langsung Eksekusi Revisi Desain Tahap 3):** Jika Anda ingin Antigravity memverifikasi kondisi proyek lalu langsung mengeksekusi revisi kode desain Website Tahap 3 (`shadcn/ui`, sidebar collapsible, breadcrumbs) yang tertunda di sesi sebelumnya.

---

## Prompt A — Verifikasi Serah-Terima & Lanjutkan dari Titik Terakhir (Standar)

Salin seluruh blok teks di bawah ini ke chat Antigravity di laptop baru:

```text
Kita melanjutkan pengembangan proyek EduExam di perangkat baru setelah serah-terima (handoff).

Jangan mulai dari nol, jangan mengarang aturan baru, dan jangan mengubah kode sebelum menyelesaikan langkah verifikasi berikut secara berurutan:

1. Baca `PROJECT_BASELINE.md` terlebih dahulu sebagai sumber kebenaran utama yang tidak boleh diubah.
2. Baca `docs/ANTIGRAVITY_MEMORY.md` untuk memahami identitas proyek (`appName` = EduExam sementara / fallback EdUji, `schoolName` = SDIT Al-Farih di Bima dengan zona waktu `Asia/Makassar`), preferensi kerja gue, aturan wajib AI, serta seluruh keputusan `D-01` s.d. `D-48`.
3. Baca `docs/ANTIGRAVITY_HANDOFF.md` untuk mengetahui kondisi faktual proyek saat serah-terima.
4. Baca `docs/prototype/PROGRESS_REPORT.md`, `docs/DECISION_LOG.md`, dan `docs/UI_UX_GUIDELINES.md`.
5. Periksa kondisi file aktual dan status Git (`git status`, `git branch`, `git log -n 3`, `git remote -v`) di laptop baru ini.
6. Bandingkan kondisi aktual file di direktori kerja dengan manifest yang tercatat di `docs/ANTIGRAVITY_HANDOFF.md`.
7. Laporkan hasil pemeriksaan tersebut kepada gue:
   - Apakah seluruh file dokumentasi (`docs/`) dan prototipe (`prototype/` untuk W01–W24 dan A01–A16) lengkap dan utuh?
   - Apakah ada perbedaan antara kondisi aktual di laptop baru dengan laporan serah-terima?
   - Apa titik progres terakhir yang terverifikasi pada Tahap 3 (Revisi Desain Website)?
8. Lanjutkan dari titik terakhir yang benar-benar terverifikasi (Tahap 3B — Revisi Desain Website menuju arah Next.js, Tailwind CSS, shadcn/ui, Lucide Icons, collapsible sidebar + accordion submenu, breadcrumb, dan pengurangan visual noise), bukan mengulang seluruh pekerjaan dari awal.
9. JANGAN memulai backend, membuat endpoint API, membuat migrasi database, atau masuk ke Stage 4 tanpa persetujuan eksplisit gue.
10. JANGAN mengubah `PROJECT_BASELINE.md` atau menetapkan keputusan yang masih berstatus `[TERBUKA]` (`OQ-xx`) tanpa persetujuan gue.

Berikan laporan verifikasi singkat dan jelas dalam Bahasa Indonesia, lalu tunggu instruksi gue apakah akan langsung mengeksekusi revisi kode desain prototipe Web (`tokens.css`, `web.css`, `web-core.js`, `pages-1.js`, `pages-2.js`).
```

---

## Prompt B — Verifikasi & Langsung Eksekusi Revisi Kode Desain Website Tahap 3

Jika di laptop baru Anda ingin Antigravity memeriksa file lalu **langsung mengerjakan revisi kode desain Website Tahap 3** sesuai konsep yang sudah diaudit di `PROGRESS_REPORT.md`, salin blok teks berikut:

```text
Kita melanjutkan proyek EduExam di perangkat baru.

Langkah 1 — Pemulihan Konteks & Verifikasi:
1. Baca `PROJECT_BASELINE.md`, `docs/ANTIGRAVITY_MEMORY.md`, `docs/ANTIGRAVITY_HANDOFF.md`, `docs/prototype/PROGRESS_REPORT.md`, `docs/DECISION_LOG.md`, dan `docs/UI_UX_GUIDELINES.md`.
2. Periksa kondisi file dan Git aktual di laptop baru ini, pastikan cocok dengan `docs/ANTIGRAVITY_HANDOFF.md`. Jika ada file yang hilang atau rusak, berhenti dan laporkan terlebih dahulu.

Langkah 2 — Eksekusi Revisi Desain Website Tahap 3 (Disetujui):
Jika seluruh file utuh, gue menyetujui konsep revisi desain Website Tahap 3 yang tercatat di `docs/prototype/PROGRESS_REPORT.md` dan `docs/ANTIGRAVITY_MEMORY.md` §5.3. Silakan lakukan revisi pada file prototipe Web (`prototype/assets/tokens.css`, `prototype/assets/web.css`, `prototype/web/web-core.js`, `prototype/web/pages-1.js`, dan `prototype/web/pages-2.js`) dengan ketentuan wajib:
- Arah visual mengikuti prinsip Next.js + Tailwind CSS + shadcn/ui + Lucide Icons (referensi: Supabase Studio, Vercel, Linear, Plain, Cal.com) yang tenang, bersih, dan terstruktur tanpa menyalin merek referensi.
- Hilangkan border putus-putus kuning dekoratif (`.demo`, `.open`), kurangi dominasi warna kuning, ganti simbol Unicode kasar pada badge dengan indikator dot/ikon vektor SVG Lucide yang proporsional, dan bersihkan kartu angka di W05 agar sesuai aturan anti-template.
- Sediakan Home/Dashboard (`W04`/`W05`) sebagai halaman pertama setelah login.
- Perbarui Sidebar (`W03`) agar mendukung tombol Hamburger (berfungsi di desktop maupun mobile untuk menyembunyikan/mengecilkan navigasi) serta submenu yang dapat dibuka-tutup (collapsible accordion).
- Tambahkan Breadcrumb dinamis pada header halaman serta rapikan penggunaan tab dan dropdown sesuai fungsi halaman.
- Pertahankan seluruh cakupan halaman `W01–W24` dan layar Android `A01–A16`, pemisahan 5 sumbu status, pemisahan `appName` ("EduExam") dan `schoolName` ("SDIT Al-Farih"), serta semua placeholder keputusan `[TERBUKA]`.
- Jangan mengubah `PROJECT_BASELINE.md` dan jangan memulai Stage 4 / backend.
- Jika proses berhenti di tengah jalan karena limit/kuota/error, wajib perbarui `docs/prototype/PROGRESS_REPORT.md` dan tampilkan laporan progres 6 poin sebelum berhenti.
```
