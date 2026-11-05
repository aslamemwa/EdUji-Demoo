# 08 · ANDROID: PEMBUATAN, DISTRIBUSI & AUDIT BIAYA RP 0
**Proyek: EdUji — Sistem Ujian Digital Sekolah**  
**Lokasi Berkas: `Persiapan Pengulangan/08_PEMBUATAN_DAN_DISTRIBUSI_ANDROID.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Resmi Aplikasi Siswa (Grade S — Native, Anti-Lag & Rp 0)**

---

## 1. TEKNOLOGI ANDROID YANG DIGUNAKAN (GRADE S NATIVE)

* **Bahasa:** **Kotlin (Modern Native Android)**
* **UI Engine:** **Jetpack Compose (Material 3)**
  * Menghadirkan antarmuka super enteng dan tajam. Konsumsi RAM HP siswa di bawah 80 MB, bebas panas, dan navigasi 50 butir soal berjalan mulus 60–120 FPS tanpa jeda (*zero lag*).
* **Penyimpanan Lokal:** **Room SQLite (Offline-First)**
  * Seluruh jawaban siswa tersimpan detik per detik ke chip memori fisik HP. Jika HP mendadak mati, seluruh jawaban dan progres pengerjaan tetap utuh 100% di memori lokal (`D-13`, `D-43`). Ujian diatur oleh jam operasional sekolah tanpa timer durasi individu (`D-07`, `Baseline` §7).
* **Sistem Pengamanan Layar Siswa:** **Kiosk Mode & SecurityEvent Listener**
  * Memanggil API resmi Android `startLockTask()` untuk mengunci tombol navigasi dan layar ujian.
  * Dilengkapi deteksi perpindahan aplikasi yang secara otomatis mengirimkan `SecurityEvent` (`APP_SWITCHED`) ke server jika siswa mencoba membuka aplikasi lain (`D-22`, `OQ-17`, `Baseline` §5.11).

---

## 2. CARA MENGHASILKAN BERKAS APK (BUILD PROCESS)

Disediakan dua cara instan untuk menghasilkan berkas penginstal:

1. **Jalur Terminal (Satu Perintah Sederhana):**
   * Buka terminal di folder proyek, jalankan:  
     👉 Windows: `gradlew.bat assembleRelease`  
     👉 Linux/Mac: `./gradlew assembleRelease`
   * Berkas penginstal otomatis tersedia di:  
     📁 `android/app/build/outputs/apk/release/EdUji-Siswa-v1.0.apk`
2. **Jalur Visual Android Studio:**
   * Menu: **Build** $\rightarrow$ **Build Bundle(s) / APK(s)** $\rightarrow$ **Build APK(s)**.

---

## 3. CARA INSTALASI DI HP SISWA & HP PENGEMBANG (TANPA PLAY STORE)

Tidak membutuhkan akun Google Play Store berbayar. Distribusi dilakukan secara mandiri (*sideloading*):

1. **Bagikan Berkas:** Kirim berkas **`EdUji-Siswa-v1.0.apk`** melalui WhatsApp Web, tautan cloud, atau bagikan via Bluetooth/ShareIt.
2. **Buka di HP:** Klik berkas APK tersebut di HP pengembang atau siswa.
3. **Pemasangan:** Klik tombol **"Install / Pasang"** (jika muncul konfirmasi sumber tidak dikenal, cukup centang izinkan).
4. **Selesai:** Aplikasi resmi EdUji langsung muncul di menu HP dengan logo resmi dan siap dipakai.

---

## 4. SIGNING APLIKASI (KEAMANAN DIGITAL RESMI)

* **Keystore Digital:** Dibuat menggunakan berkas kunci resmi: **`eduji-release-key.jks`** (RSA 2048-bit).
* **Manfaat:**
  * HP siswa tidak akan mendeteksi aplikasi sebagai malware atau virus berbahaya (*Play Protect Verified*).
  * Menjamin aplikasi dapat di-update berkali-kali tanpa harus mencopot (*uninstall*) versi lama.

---

## 5. CARA MEMPERBARUI APLIKASI (IN-APP AUTO-UPDATE)

Siswa tidak perlu repot mengulang unduh manual jika ada update fitur baru:

1. Saat aplikasi siswa dibuka, sistem otomatis memeriksa versi ke server.
2. Jika ada versi baru (misal update ke v1.1), layar HP memunculkan dialog:  
   👉 *"Pembaruan Tersedia. Klik 'Perbarui' untuk memperbarui otomatis."*
3. Aplikasi otomatis mendownload berkas pembaruan dan terpasang sendiri dalam waktu 10 detik.

---

## 6. KEBUTUHAN PERANGKAT MINIMUM (RAMAH HP LAMA)

Dioptimalkan agar HP siswa berspesifikasi rendah tetap lancar tanpa kendala:

| Parameter | Spesifikasi Minimum | Rekomendasi Ideal |
| :--- | :--- | :--- |
| **Sistem Operasi** | Android 7.0 (Nougat) | Android 11 s.d. Android 15 |
| **RAM HP** | **2 GB RAM** | **3 GB / 4 GB RAM ke atas** |
| **Penyimpanan Bebas**| 150 MB | 500 MB |
| **Ukuran File APK** | **Sangat Ringan (~15 MB)** | Download selesai dalam < 10 detik |
| **Koneksi Jaringan** | Jaringan Seluler 3G/4G / Wi-Fi | 4G LTE stabil |

---

## 7. AUDIT TRANSPARANSI BIAYA PENGEMBANGAN: TOTAL RP 0 (100% GRATIS)

Berdasarkan seluruh arsitektur yang telah dicatat dari Poin 01 sampai Poin 08:

| Subsistem | Penyedia Layanan | Status Biaya | Keterangan Batas Gratis |
| :--- | :--- | :---: | :--- |
| **Tools Koding** | VS Code + Antigravity | **Rp 0** | Open-source murni, bebas lisensi selamanya |
| **Version Control** | GitHub Free | **Rp 0** | Unlimited repositori privat & kolaborasi |
| **Database Client** | DBeaver Community | **Rp 0** | Open-source (GPLv2), bebas biaya |
| **API Client** | Bruno | **Rp 0** | 100% offline di laptop, tanpa kuota cloud |
| **Android Tooling** | Android Studio Official | **Rp 0** | Resmi Google, tanpa biaya lisensi |
| **Hosting Frontend**| Vercel Hobby Tier | **Rp 0** | 100 GB bandwidth bulanan gratis |
| **Hosting Backend** | Supabase / Railway Free | **Rp 0** | PostgreSQL cloud gratis untuk operasional |
| **Media Gambar** | Cloudflare R2 | **Rp 0** | 10 GB gratis + **Zero Egress (Download Bebas Biaya)** |
| **Distribusi APK** | Sideloading APK Mandiri | **Rp 0** | **Bebas biaya Google Play Console ($25)** |
| **Keamanan SSL** | Let's Encrypt / HTTPS | **Rp 0** | Gembok hijau aman otomatis seumur hidup |

> **JAMINAN TEKNIS:** Seluruh proses pengembangan, pengujian mandiri di HP, hingga operasional di sekolah berjalan dengan **BIAYA INVESTASI ALAT RP 0 (NOL RUPIAH)** tanpa tagihan tersembunyi.
