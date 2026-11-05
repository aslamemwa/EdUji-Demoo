# 05 · INFRASTRUKTUR: BACKEND & API HOSTING (MODEL PRAKTIS TANPA KABEL)
**Proyek: EdUji — Sistem Ujian Digital Sekolah**  
**Lokasi Berkas: `Persiapan Pengulangan/05_INFRASTRUKTUR_BACKEND_DAN_API.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Operasional Praktis (Plug-and-Play / Zero-Hardware Headache)**

---

## 1. KONSEP UTAMA: SISTEM PRAKTIS TINGGAL PAKAI (ZERO CABLE SETUP)

> [!IMPORTANT]
> **Prinsip Operasional yang Dipilih Pengguna:**
> **TIDAK MENGGUNAKAN KABEL LAN & TIDAK PERLU SETTING ROUTER/WIFI SEKOLAH YANG RIBET.**
> * **Siswa:** Menggunakan perangkat HP masing-masing dengan kuota internet pribadi (Telkomsel, Indosat, XL, Tri, dll.). Masuk kelas, buka aplikasi/website, langsung mulai ujian.
> * **Guru:** Membuka laptop atau HP pengawas, memasukkan akun guru, dan langsung memantau progres ujian secara *real-time*.
> * **Sekolah:** Nol kerepotan instalasi jaringan fisik. Tidak perlu teknisi kabel, tidak perlu router mahal.

---

## 2. BACKEND & API DIJALANKAN DI MANA?

Untuk mendukung model siswa berkuota sendiri tanpa kabel lokal:

* **Lokasi Host:** **Cloud Server Berkinerja Tinggi (Railway / Supabase / Render)**
* **Spesifikasi Layanan:**
  * Node.js Engine (NestJS 11) + PostgreSQL 16 Terkelola.
  * Dilengkapi sertifikat keamanan SSL (HTTPS aman otomatis).
* **Keunggulan untuk 300 Siswa Serentak:**
  * Server Cloud memiliki bandwidth gigabit yang sangat besar, sanggup melayani 300 siswa yang mengakses secara bersamaan dari berbagai operator seluler tanpa hambatan.
  * Anti *cold-start* (server selalu siaga, tidak lemot saat dibuka pertama kali).

---

## 3. EFISIENSI KUOTA SISWA (SANGAT HEMAT & RINGAN)

Aplikasi dirancang dengan kompresi data tingkat tinggi:
* **Konsumsi Kuota per Siswa:** Hanya sekitar **1 – 2 MB** untuk satu sesi ujian penuh (50 butir soal).
* **Penyebab Sangat Irit:**
  * Seluruh aset font dan ikon sudah terpasang di dalam aplikasi/browser.
  * Yang dikirim lewat jaringan seluler hanyalah paket data teks JSON murni yang sudah di-gzip.
  * Siswa dengan sisa kuota menipis pun tetap bisa menyelesaikan ujian dengan lancar tanpa terputus.

---

## 4. BAGAIMANA MENJAGA LAYANAN TETAP BERJALAN ANTI-LAG & ANTI-CRASH?

1. **Auto-Scaling Cloud Memory:**
   * Alokasi RAM dan CPU cloud otomatis menyesuaikan saat beban ujian 300 siswa sedang aktif.
2. **PostgreSQL Connection Pool:**
   * Database siap menerima antrean pengiriman lembar jawaban tanpa membuat server macet (*deadlock*).
3. **Penyimpanan Lokal Sementara di HP Siswa:**
   * Jika sinyal operator seluler siswa mendadak turun (1 bar), jawaban yang baru saja dipilih tetap aman tersimpan di HP siswa dan otomatis terkirim begitu sinyal kembali normal.

---

## 5. APAKAH TETAP BISA DIPINDAHKAN KE KOMPUTER SEKOLAH DI MASA DEPAN?

* **BISA BANGET (OPSIONAL):**
  * Kodingan backend NestJS dibuat standar portabel.
  * Jika suatu hari nanti sekolah meminta sistem dijalankan di komputer server fisik mereka sendiri (tanpa kuota internet), sistem tinggal dijalankan secara lokal tanpa perlu mengubah logika kode aplikasi.

---

*Catatan: Dokumen ini menjadi pedoman operasional resmi nomor 05 untuk alur kerja yang mudah, praktis, dan siap pakai di lapangan.*
