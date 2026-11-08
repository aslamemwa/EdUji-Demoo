# PANDUAN SIDELOADING RELEASE APK & GRAND SOLO PILOT (UJI MANDIRI 3)
**Proyek: EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih Makassar)**  
**Target Rilis: `EdUji-Siswa-v1.0.apk` (Grade S Native, Anti-Lag & Rp 0 Distribusi)**  
**Tanggal Rilis: 9 November 2026**  
**Dokumen Referensi: `Persiapan Pengulangan/08_PEMBUATAN_DAN_DISTRIBUSI_ANDROID.md`**

---

## 1. PENDAHULUAN & AUDIT BIAYA RP 0

Aplikasi siswa EdUji dibangun di atas arsitektur **Kotlin Native** dengan antarmuka **Jetpack Compose (Material 3)** dan mesin penyimpanan **Room SQLite (Offline-First)**.

Sesuai mandat efisiensi sekolah pada Dokumen 08 §7, distribusi aplikasi dilakukan secara mandiri melalui metode **Sideloading Resmi** tanpa memerlukan pendaftaran akun Google Play Console berbayar ($25 / ~Rp 400.000). Berkas APK ditandatangani secara digital dengan **Keystore RSA 2048-bit** (`eduji-release-key.jks`) dengan masa berlaku 10.000 hari (~27 tahun), sehingga terverifikasi aman oleh *Google Play Protect* di seluruh perangkat Android siswa.

### Spesifikasi Berkas Rilis
* **Nama Berkas:** `EdUji-Siswa-v1.0.apk`
* **Lokasi Berkas:** `src/android/app/build/outputs/apk/release/EdUji-Siswa-v1.0.apk`
* **Ukuran APK:** ~12–15 MB (*Sangat Ringan, unduh selesai < 10 detik*)
* **Signing Scheme:** Dual V1 (JAR Signature) + V2 (Full APK Signature v2)
* **Keystore Alias:** `eduji-release` (SDIT Al-Farih Makassar CBT Development Team)
* **Kebutuhan Sistem:** Android 7.0 s.d. Android 15 (Min SDK 26, Target SDK 34, RAM minimum 2 GB)

---

## 2. METODE KONEKSI JARINGAN SERVER CBT

Sebelum instalasi di HP siswa/penguji, pastikan server backend EdUji dapat dijangkau oleh perangkat HP melalui salah satu dari dua metode berikut:

### Opsi A: Jaringan Wi-Fi / Hotspot Lokal (Rekomendasi Ujian Offline Sekolah)
1. Sambungkan laptop server dan HP siswa ke jaringan Wi-Fi yang sama (atau nyalakan Hotspot Portabel dari HP/Laptop).
2. Periksa IP lokal laptop server dengan perintah:
   ```powershell
   ipconfig
   ```
   *(Catat IPv4 Address, misalnya `192.168.1.15` atau `192.168.43.100`)*.
3. Pastikan NestJS backend berjalan di laptop server pada port 4000:
   * URL Basis API: `http://192.168.x.x:4000/api/v1`

### Opsi B: Cloudflare Tunnel (Akses Luar Jaringan / Gratis Tanpa Port Forwarding)
1. Jalankan Cloudflare Tunnel di laptop server:
   ```bash
   cloudflared tunnel --url http://localhost:4000
   ```
2. Salin URL HTTPS publik gratis yang dihasilkan (contoh: `https://xxxx.trycloudflare.com/api/v1`).
3. Siswa dapat mengakses dari manapun tanpa pengaturan router sekolah.

---

## 3. LANGKAH PEMASANGAN (SIDELOADING INSTALLATION)

1. **Distribusi Berkas APK:**
   * Bagikan berkas `EdUji-Siswa-v1.0.apk` ke HP siswa/penguji melalui WhatsApp, kabel USB/OTG, Bluetooth, atau Google Drive.
2. **Buka Berkas di HP:**
   * Buka File Manager atau unduhan di HP, ketuk berkas `EdUji-Siswa-v1.0.apk`.
3. **Izin Sumber Dikenal (Unknown Sources):**
   * Jika muncul peringatan *"Demi keamanan, ponsel Anda tidak diizinkan memasang aplikasi yang tidak dikenal dari sumber ini"*:
     1. Ketuk **Setelan (Settings)**.
     2. Aktifkan toggle **"Izinkan dari sumber ini" (Allow from this source)**.
     3. Tekan tombol Kembali.
4. **Pemasangan:**
   * Ketuk tombol **Pasang (Install)**.
   * Google Play Protect akan memindai berkas dan memverifikasi sertifikat digital resmi SDIT Al-Farih tanpa peringatan bahaya.
5. **Buka Aplikasi:**
   * Ikon resmi **EdUji** akan muncul di layar beranda HP siswa. Ketuk untuk membuka aplikasi.

---

## 4. SKENARIO PENGUJIAN MANDIRI 3 (GRAND SOLO PILOT)

Lakukan 6 skenario pengujian komprehensif berikut untuk memvalidasi ketahanan aplikasi di kondisi riil:

```mermaid
flowchart TD
    S1["Skenario 1: Login & Kiosk Lock"] --> S2["Skenario 2: Cache Naskah Soal"]
    S2 --> S3["Skenario 3: Pengerjaan Mode Pesawat (Offline)"]
    S3 --> S4["Skenario 4: Simulasi HP Mati / Force Stop"]
    S4 --> S5["Skenario 5: Pemulihan Sinyal & Autosave Sync"]
    S5 --> S6["Skenario 6: Final Submission & Verifikasi Nilai"]
```

### Skenario 1: Autentikasi & Penguncian Layar Kiosk
* **Tindakan:**
  1. Masukkan URL Server CBT pada layar konfigurasi (misal `http://192.168.1.15:4000/api/v1`).
  2. Tekan **Cek Koneksi**. Indikator status berubah hijau: *"Terhubung ke Server EdUji"*.
  3. Masukkan NISN siswa (misal `2024001`) dan PIN (misal `123456`).
  4. Tekan **Masuk Ujian**.
* **Kriteria Keberhasilan:**
  * Login berhasil dan profil siswa (Nama, Kelas, Mata Pelajaran) tampil di portal ujian.
  * Fitur Kiosk Lock aktif; tombol navigasi HP terkunci di dalam aplikasi.

### Skenario 2: Unduh Naskah Soal & Penyimpanan SQLite Lokal
* **Tindakan:**
  1. Pilih ujian yang tersedia pada jadwal aktif.
  2. Tekan tombol **Mulai Kerjakan Ujian**.
* **Kriteria Keberhasilan:**
  * Seluruh paket 50 butir soal beserta opsi pilihan dan aset gambar terunduh ke database Room SQLite lokal HP dalam waktu < 3 detik.
  * Navigasi antar-butir soal berjalan mulus 60 FPS tanpa jeda rendering.

### Skenario 3: Uji Ketahanan Mode Pesawat (Airplane Mode Test)
* **Tindakan:**
  1. Aktifkan **Mode Pesawat (Airplane Mode)** pada HP (seluruh koneksi Wi-Fi dan data seluler mati total).
  2. Jawab soal nomor 1 sampai nomor 10 (pilihan ganda, pilihan majemuk, isian).
  3. Tandai soal nomor 5 dengan status *Ragu-Ragu*.
* **Kriteria Keberhasilan:**
  * Aplikasi tetap responsif 100% tanpa error, tanpa blank screen, dan tanpa notifikasi crash.
  * Indikator sync pada pojok atas menampilkan badge oranye/kuning: *"Tersimpan Lokal (Offline)"*.
  * Setiap perubahan opsi seketika tersimpan di chip penyimpanan fisik HP.

### Skenario 4: Simulasi HP Mati Mendadak / Force Stop Recovery (D-13 & D-43)
* **Tindakan:**
  1. Dalam kondisi ujian masih berlangsung, buka Settings HP -> Manajemen Aplikasi -> EdUji -> tekan **Paksa Berhenti (Force Stop)**, atau lakukan **Restart HP**.
  2. Buka kembali aplikasi EdUji setelah HP menyala.
* **Kriteria Keberhasilan:**
  * Aplikasi langsung memulihkan sesi ujian tanpa meminta login ulang yang rumit.
  * 100% jawaban yang telah dipilih sebelum HP mati tetap utuh dan tersimpan di nomor soal yang sama.
  * Timer operasional ujian sinkron dengan jam sekolah tanpa reset timer.

### Skenario 5: Pemulihan Jaringan & Sinkronisasi Otomatis (Batch Autosave Sync)
* **Tindakan:**
  1. Matikan Mode Pesawat (sambungkan kembali HP ke Wi-Fi server EdUji).
  2. Amati indikator sinkronisasi di layar ujian.
* **Kriteria Keberhasilan:**
  * `ExamSyncManager` mendeteksi sinyal pulih dan menjalankan sync batch dengan jittered debounce (2–3 detik).
  * Ukuran payload transmisi < 5 KB.
  * Indikator sync berubah menjadi hijau: *"Tersinkronisasi"*.
  * Data jawaban terkirim ke endpoint `POST /api/v1/exams/:id/autosave` dan tercatat pada tabel `idempotency_keys` backend.

### Skenario 6: Final Submission & Verifikasi Hasil di Dashboard Admin
* **Tindakan:**
  1. Pada lembar soal terakhir, buka Lembar Peta Soal (Question Map Sheet).
  2. Verifikasi seluruh soal telah terjawab (indikator hijau pada nomor soal).
  3. Tekan tombol **Kumpulkan Ujian (Final Submit)**.
  4. Konfirmasi dialog pengumpulan akhir.
* **Kriteria Keberhasilan:**
  * Status pengerjaan siswa berubah menjadi `SUBMITTED`.
  * Layar HP menampilkan konfirmasi: *"Ujian Berhasil Dikumpulkan"*.
  * Guru/Proktor dapat langsung melihat status `SUBMITTED`, riwayat log autosave, dan nilai siswa di Web Admin Dashboard (`http://localhost:3000/admin/monitoring`).

---

## 5. REKOMENDASI DISTRIBUSI MASSAL DI SEKOLAH

1. **Jalur Hotspot Lokal:** Guru Proktor menyalakan Access Point Wi-Fi di ruang lab komputer / kelas, meletakkan file APK di Web Portal Lokal (misal `http://192.168.1.15:3000/download/EdUji-Siswa-v1.0.apk`) sehingga siswa tinggal memindai QR Code untuk mengunduh.
2. **Jalur USB Flashdisk OTG:** Bagi siswa yang tidak memiliki paket data awal, proktor menyediakan flashdisk OTG berisi file APK untuk disalin langsung ke HP siswa dalam waktu 5 detik.
3. **In-App Auto Update (Dokumen 08 §5):** Untuk rilis versi berikutnya (v1.1+), siswa tidak perlu install manual lagi; sistem aplikasi akan mendeteksi pembaharuan otomatis dari server EdUji.

---
*Dokumen ini diterbitkan oleh Tim Pengembang CBT SDIT Al-Farih Makassar sebagai standar operasional rilis dan pengujian aplikasi mobile siswa.*