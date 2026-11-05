# 07 · INFRASTRUKTUR: LINGKUNGAN PENGGUNAAN & PANDUAN UJI COBA MANDIRI
**Proyek: EdUji — Sistem Ujian Digital Sekolah**  
**Lokasi Berkas: `Persiapan Pengulangan/07_INFRASTRUKTUR_SERVER_DAN_LINGKUNGAN_UJI.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Panduan Uji Mandiri & Pelindung Reputasi (Anti-Malu Protocol)**

---

## 1. TUJUAN DOKUMEN: JAMINAN KESIAPAN SEBELUM KE SEKOLAH

> [!IMPORTANT]
> **Prinsip Utama Pengguna:**
> **SEMUA HARUS BISA DIINSTAL, DICOBA SENDIRI DI RUMAH, DAN DIUJI DI HP PRIBADI SAMPAI 100% YAKIN, SEBELUM DIDEMOKAN KE GURU ATAU KEPALA SEKOLAH.**
> Tidak ada cerita aplikasi error, layout berantakan, atau tombol macet pas presentasi di depan klien.

---

## 2. LIMA TAHAP LINGKUNGAN PENGGUNAAN (DARI RUMAH HINGGA SEKOLAH)

### TAHAP 1: Lingkungan Development (Laptop Pengembang)
* **Tujuan:** Tempat ngoding, merapikan antarmuka per layar, dan memastikan logika berjalan.
* **Akses Lokal:**
  * Backend API: `http://localhost:3000`
  * Website Unified Portal (Next.js): `http://localhost:3002`
  * Database PostgreSQL 16: `localhost:5432`
* **Fitur:** *Fast Refresh* instan saat kode diubah di VS Code.

---

### TAHAP 2: Uji Coba Mandiri di HP Pribadi (Di Rumah / Di Luar)
Bagaimana pengembang bisa menginstal dan mencoba di HP sendiri tanpa kabel:

1. **Website Guru & Admin di HP:**
   * Cukup buka browser HP (Chrome / Safari), akses URL cloud:  
     👉 `https://eduji-cbt.vercel.app/login`
   * Halaman otomatis menyesuaikan layar HP (responsif penuh). Coba login sebagai `guru` atau `admin`.
2. **Aplikasi Siswa (Android APK Mandiri):**
   * Berkas penginstal: **`EdUji-Siswa-v1.0.apk`**.
   * Pengembang tinggal download file APK ke HP sendiri, klik **Install**, aplikasi ujian siswa langsung terpasang dengan logo resmi EdUji.
3. **Hal yang Diuji Sendiri:**
   * Kenyamanan membaca soal di layar HP, respons tombol opsi A/B/C/D, mengetik esai di keyboard HP, dan tombol simpan.

---

### TAHAP 3: Uji Coba Beberapa Perangkat Sekaligus (Simulasi Mini di Rumah)
Simulasi nyata menghubungkan guru dan siswa sebelum hari-H:

1. **Laptop Pengembang:** Dibuka sebagai **Guru Pengawas** (buka halaman Pemantauan Ujian W12).
2. **1 atau 2 HP Tambahan (HP Pribadi / Keluarga):** Dibuka sebagai **Siswa** yang sedang mengerjakan soal.
3. **Verifikasi Keterhubungan Nyata:**
   * Saat jawaban dipilih di HP, layar laptop guru langsung menampilkan update status secara *real-time*.
   * Saat HP klik "Kirim Jawaban", di laptop guru langsung muncul notifikasi dan skor otomatis masuk ke rekap nilai.
   * **Hasil:** Pengembang membuktikan sendiri sistem bekerja 100% sinkron antar-perangkat.

---

### TAHAP 4: Demonstrasi & Presentasi di Depan Kepala Sekolah / Guru
Skenario presentasi jualan berdaya pikat tinggi (*High-Converting Demo*):

1. **Peralatan:** Cukup bawa laptop pengembang + sambungkan ke proyektor sekolah.
2. **Alur Pameran Fitur:**
   * Tampilkan keindahan visual Stage 3 Dark Slate `#0D1526` (login, dashboard, bank soal Arab proporsional).
   * **Aksi Interaktif:** Minta kepala sekolah atau guru membuka link di HP mereka sendiri untuk mencoba menjawab 1-2 soal contoh.
   * Tunjukkan di layar proyektor bagaimana hasil jawaban mereka langsung terdeteksi dan dinilai secara otomatis di layar pengawas.

---

### TAHAP 5: Server Produksi di Komputer Sekolah (Hari-H Ujian Sebenarnya)
* **Skenario Praktis (Pilihan Pengguna):**
  * 300 Siswa masuk kelas menggunakan HP masing-masing dengan kuota pribadi.
  * Backend Cloud siap melayani traffic ujian serentak.
  * Guru pengawas cukup membuka laptop/HP di kelas untuk memantau tanpa perlu instalasi fisik tambahan.
* **Skenario Cadangan (Jika Sekolah Wajib Offline):**
  * Disediakan paket satu-klik: folder server di flashdisk, klik ganda `start-eduji.bat`, backend langsung aktif di komputer sekolah.

---

## 3. CARA MIGRASI ANTAR-LINGKUNGAN (ZERO HEADACHE MIGRATION)

Bagaimana memindahkan bank soal yang sudah dibuat saat uji mandiri ke sistem sekolah:

1. **Migrasi Konfigurasi (`.env`):**  
   Cukup mengubah 1 variabel target: dari environment `development` lokal ke `production`.
2. **Pemindahan Bank Soal 1-Klik:**  
   Gunakan fitur **Ekspor/Impor Excel** atau **Snapshot Database (`.sql`)**. Seluruh soal yang sudah rapi dibuat di rumah langsung berpindah utuh ke database sekolah dalam 2 detik.
3. **Pembersihan Jejak Uji Coba (Clean Slate Button):**  
   Tersedia fungsi reset data latihan di portal admin untuk membersihkan riwayat pengerjaan coba-coba pengembang, sehingga sistem 100% bersih dan siap untuk ujian siswa SDIT Al-Farih.

---

*Catatan: Dokumen nomor 07 ini menjadi panduan keselamatan uji coba mandiri bagi pengembang agar memiliki kepercayaan diri penuh sebelum mempresentasikan software ke pihak luar.*
