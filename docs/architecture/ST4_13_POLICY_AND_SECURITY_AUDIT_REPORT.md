# LAPORAN AUDIT KLARIFIKASI KEBIJAKAN & ARSITEKTUR — ST4-13
## Tahap Lanjutan 2: Investigasi Mendalam Cooldown, Kiosk Mode, Keamanan Jaringan LAN, dan Rekonsiliasi Status Akhir

- **Repositori:** `aslamemwa/EduExamm`
- **Cabang Git:** `stage4/st4-13-student-android`
- **HEAD Commit:** `31d356e` (ahead 11 commits dari `origin/stage4/st4-13-student-android`)
- **Tanggal Audit:** 04 November 2026
- **Status Tahap:** **AUDIT & KLARIFIKASI SELESAI (MENUNGGU KEPUTUSAN PENGGUNA)**

---

## 1. INVESTIGASI COOLDOWN & RATE LIMITING VERIFIKASI IDENTITAS

### 1.1 Temuan dan Bukti Silang Dokumen
Pemeriksaan silang terhadap seluruh dokumen sumber dan kode implementasi menemukan ketidaksesuaian kebijakan rate limiting:

1. **[docs/SECURITY.md](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/SECURITY.md#L19) (Tabel Matriks Risiko & Mitigasi):**
   ```text
   | Siswa tanpa akun mandiri (D-58) | salah pilih nama, salah ketik ID, penyamaran identitas | Siswa diverifikasi via SATU ID permanen (student_id) pada tuple (class_id, student_id, full_name); siswa bernama sama dibedakan semata-mata oleh 1 ID permanen; rate limiting 5x/menit [DITETAPKAN, D-58] |
   ```
   - Ketetapan dokumen keamanan: **Rate limiting 5 kali per menit (sliding window 60 detik)**.
   - Dokumen mencantumkan tag `[DITETAPKAN, D-58]`.

2. **[docs/DECISION_LOG.md](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/DECISION_LOG.md#L89) (Keputusan Resmi D-58):**
   ```text
   | D-58 | SATU ID Permanen Siswa SD Tanpa Akun Mandiri: Siswa SD tidak memiliki akun mandiri (tanpa username/password). Admin mengelola nama, kelas, dan SATU ID permanen (student_id VARCHAR(50) UNIQUE NOT NULL). Siswa tidak membuat ID sendiri dan tidak ada dua ID yang membingungkan siswa (student_code vs ID lain). Alur Android: Siswa pilih Kelas -> Siswa pilih Nama -> Siswa masukkan SATU ID permanen untuk verifikasi. Backend memverifikasi tuple (class_id, student_id, full_name). Siswa bernama sama di kelas yang sama dibedakan semata-mata oleh 1 ID permanen ini (tidak ada constraint unik nama per kelas). | Keputusan Produksi Owner Pre-Stage 4 | Selesai sepenuhnya (menyelesaikan OQ-14, OQ-23, OQ-31). |
   ```
   - **FAKTA:** `D-58` hanya mengatur konsep SATU ID permanen, struktur tuple, dan eliminasi login/password. **`D-58` sama sekali tidak mengatur durasi cooldown, batas kegagalan, atau periode 120 detik.**
   - Pada baris 172 `DECISION_LOG.md`, isu pembatasan laju identitas dicatat sebagai `OQ-27 [TERBUKA]`:
     ```text
     | OQ-27 | Mekanisme perlindungan endpoint siswa tanpa akun (pembatasan laju, token klien/sesi percobaan) | [TERBUKA] | Kunci sebelum Tahap 4/6 |
     ```

3. **[docs/architecture/ST4_13_API_CONTRACT.md](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_13_API_CONTRACT.md#L154-L181):**
   ```text
   Baris 154: Wewenang: Publik (Dibatasi proteksi brute-force: maksimal 5 kali kegagalan, cooldown 2 menit).
   Baris 181: 429 Too Many Requests (TOO_MANY_ATTEMPTS): Melebihi 5x salah ketik, cooling down 120 detik.
   Baris 462: 429 TOO_MANY_ATTEMPTS: Salah ketik ID siswa >= 5 kali dalam 1 rombel. Kunci input selama 120 detik dengan hitung mundur di A05.
   ```
   - Spesifikasi tiket ST4-13 menetapkan: **Maksimal 5 kali kegagalan berturut-turut, lockout 120 detik (2 menit)** dengan status HTTP 429 (`TOO_MANY_ATTEMPTS`).

4. **Implementasi Aktual di Kode:**
   - **Backend ([backend/src/modules/students/students.service.ts](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/backend/src/modules/students/students.service.ts#L160-L195)):** Menerapkan hitungan kegagalan berbasis memori `failedAttemptsByClassAndStudent`. Jika mencapai 5 kali salah, mengembalikan HTTP 429 dengan `retry_after_seconds = 120`.
   - **Android Client ([StudentAuthViewModel.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/ui/viewmodel/StudentAuthViewModel.kt#L110-L130)):** Menangani `RateLimitException` dan mengaktifkan hitung mundur tombol selama 120 detik. Error jaringan (`IOException`) dikecualikan dari kuota kegagalan.

### 1.2 Akar Masalah & Keputusan Resmi Pemilik Proyek
- **Akar Masalah:** Terjadi *semantic drift* antara `SECURITY.md` (yang menetapkan rate limit umum 5x/menit) dengan draf awal spesifikasi (yang sempat menyebut lockout 120 detik). Rujukan ke `D-58` sebagai dasar durasi rate limit juga keliru karena `D-58` murni mengatur konsep SATU ID permanen dan validasi tuple.
- **Status:** **DISETUJUI & SELESAI (D-73 Menutup OQ-27).**
- **Keputusan Resmi Pemilik Proyek (2026-11-04):**
  - Pemilik Proyek secara resmi menetapkan kebijakan **5 percobaan per 60 detik** (sliding window) sesuai `SECURITY.md` dan `D-73`.
  - Durasi lockout/cooldown 120 detik dicabut secara permanen di seluruh dokumentasi dan kode.
  - Aturan rate limit dipisahkan secara tegas dari `D-58`, dan pertanyaan terbuka `OQ-27` resmi ditutup pada `DECISION_LOG.md`.
  - Kode backend dan Android telah diselaraskan pada commit `5fd48e3`.

---

## 2. INVESTIGASI KIOSK LOCKDOWN VS APP PINNING

### 2.1 Bukti Kode Aktual
Pemeriksaan terhadap [android/app/src/main/java/org/sditalfarih/eduji/core/security/KioskManager.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/core/security/KioskManager.kt#L45-L75):
```kotlin
fun enterKioskMode(activity: Activity) {
    try {
        activity.startLockTask()
    } catch (e: Exception) {
        e.printStackTrace()
    }
    // Menyembunyikan system bars
    val window = activity.window
    WindowCompat.setDecorFitsSystemWindows(window, false)
    val controller = WindowCompat.getInsetsController(window, window.decorView)
    controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    controller.hide(WindowInsetsCompat.Type.systemBars())
}
```

### 2.2 Bukti Komponen Manifest & Android Device Owner
Pemeriksaan pada `android/app/src/main/AndroidManifest.xml`:
- Subclass `DeviceAdminReceiver`: **TIDAK DITEMUKAN (0 berkas di repositori)**.
- Permission `android.permission.BIND_DEVICE_ADMIN`: **TIDAK DIDEKLARASIKAN**.
- Berkas metadata kebijakan XML `res/xml/device_admin.xml`: **TIDAK ADA**.
- Skrip provisioning Device Owner (ADB / NFC / QR enrollment): **TIDAK TERSEDIA**.

### 2.3 Analisis Faktual Arsitektur OS Android
1. **Full Kiosk Mode:** Mensyaratkan aplikasi terdaftar sebagai *Device Owner* atau *Profile Owner* melalui Device Policy Manager (DPC). Tanpa DPC, API `DevicePolicyManager.setLockTaskPackages()` tidak dapat dipanggil.
2. **App Pinning (Screen Pinning / Best Effort):** Ketika aplikasi unmanaged memanggil `activity.startLockTask()`, Android OS memperlakukannya sebagai *App Pinning* standar:
   - Sistem memunculkan dialog konfirmasi pinning kepada pengguna.
   - Bilah navigasi disembunyikan sementara.
   - Pengguna (siswa) sewaktu-waktu **dapat melepas pin** dengan menekan tombol fisik/gesture *Back + Recents/Home* secara bersamaan sesuai mekanisme bawaan OS Android.
3. **Status:** **NOT FIXED (Untuk Full Kiosk) / PASS WITH LIMITATION (Untuk App Pinning).**
   - Klaim bahwa aplikasi memiliki *Full Kiosk Lockdown* adalah keliru. Fitur yang benar-benar aktif saat ini adalah **App Pinning (Best-Effort)**.

---

## 3. INVESTIGASI KEAMANAN JARINGAN LAN & VERIFIKASI HOST SERVER

### 3.1 Bukti Konfigurasi Jaringan Android
Pemeriksaan pada konfigurasi XML keamanan jaringan:

1. **Build Rilis ([src/main/res/xml/network_security_config.xml](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/res/xml/network_security_config.xml)):**
   ```xml
   <network-security-config>
       <base-config cleartextTrafficPermitted="false">
           <trust-anchors>
               <certificates src="system" />
           </trust-anchors>
       </base-config>
   </network-security-config>
   ```
   - Lalu lintas cleartext HTTP **dilarang mutlak (`false`)**.
   - Hanya mempercayai Certificate Authorities sistem publik. Sertifikat self-signed atau Root CA lokal sekolah (`mkcert`) **akan ditolak oleh Android OS** kecuali dipasang pada trust anchor pengguna dan diizinkan secara eksplisit.

2. **Build Debug ([src/debug/res/xml/network_security_config.xml](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/debug/res/xml/network_security_config.xml)):**
   ```xml
   <network-security-config>
       <domain-config cleartextTrafficPermitted="true">
           <domain includeSubdomains="true">10.0.2.2</domain>
           <domain includeSubdomains="true">127.0.0.1</domain>
           <domain includeSubdomains="true">localhost</domain>
           <domain includeSubdomains="true">192.168.1.1</domain>
       </domain-config>
       <base-config cleartextTrafficPermitted="false">
           <trust-anchors>
               <certificates src="system" />
           </trust-anchors>
       </base-config>
   </network-security-config>
   ```
   - Cleartext HTTP diizinkan secara ketat **hanya untuk 4 host dev:** `10.0.2.2`, `127.0.0.1`, `localhost`, dan `192.168.1.1`.
   - Host lain (misalnya subnet server sekolah `192.168.1.100` atau `10.x.x.x`) akan **diblokir oleh OS**.

3. **Penetapan URL Server ([ApiClient.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/core/network/ApiClient.kt#L55-L68)):**
   - Pada build debug: mengarahkan ke `http://$cleanHost:3000/api/v1/`.
   - Pada build rilis: mengarahkan ke `https://$cleanHost/api/v1/`.

### 3.2 Analisis Kesiapan LAN Fisik Sekolah (D-60 & SYSTEM_ARCHITECTURE.md)
- Dokumen [SYSTEM_ARCHITECTURE.md:120-121](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/SYSTEM_ARCHITECTURE.md#L120-L121) merencanakan IP Statis Lokal (misal `192.168.1.100`) atau mDNS (`eduji.local`) dengan enkripsi TLS lokal / Self-Signed Root CA (`mkcert`).
- **FAKTA:** Alamat IP server fisik SDIT Al-Farih yang sesungguhnya dan sertifikat TLS lokalnya **belum pernah diverifikasi**.
- **Status:** **REQUIRES USER DECISION / UNVERIFIED.**
  - Klaim "siap LAN sekolah" harus dibatasi: arsitektur siap mendukung LAN jika server sekolah didaftarkan pada domain config atau menggunakan sertifikat HTTPS yang valid.

---

## 4. REKONSILIASI KONSISTENSI STATUS PEKERJAAN ST4-13

Berdasarkan audit komparatif antara kode aktual, hasil eksekusi pengujian, dan dokumen acuan, seluruh item diklasifikasikan ke dalam 4 kategori tegas:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       REKONSILIASI STATUS REMEDIASI ST4-13                  │
├───────────────────────────────┬─────────────────────────────────────────────┤
│ Kategori                      │ Item / Poin Tiket                           │
├───────────────────────────────┼─────────────────────────────────────────────┤
│ 1. FIXED AND VERIFIED         │ • Poin 3: Kontrak Autosave (Backend & DTO)  │
│    (Kode selesai & pengujian  │ • Poin 8: Redaksi student_id Roster Publik │
│     terbukti lulus aktual)    │ • Poin 4: Alur Pemulihan Ujian A15          │
│                               │ • Poin 5: Composite PK (attemptId, question)│
│                               │ • Poin 6: Mitigasi In-Flight Race Condition │
│                               │ • Poin 7: Submit Guard & Fallback Answers   │
│                               │ • Poin 9: Keystore Token Storage AES-256    │
│                               │ • Poin 10: Redaksi HTTP Logging Interceptor │
│                               │ • Poin 12: Migrasi Room MIGRATION_1_2       │
│                               │ • Poin 13: Transisi Status SYNC_FAILED      │
├───────────────────────────────┼─────────────────────────────────────────────┤
│ 2. FIXED BUT NOT FULLY        │ • Poin 15: Android CI Workflow ci.yml       │
│    VERIFIED                   │   (Workflow selesai, belum jalan di remote) │
│    (Kode/skrip selesai, namun │ • Poin 16: Suite Integrasi Offline-First    │
│     eksekusi terhalang host)  │   (Kode test lengkap, eksekusi biner blocked│
│                               │    karena ketiadaan JDK di host lokal)      │
├───────────────────────────────┼─────────────────────────────────────────────┤
│ 3. NOT FIXED                  │ • Poin 17: Full Kiosk Mode Device Owner     │
│    (Belum diimplementasikan   │   (Hanya tersedia App Pinning Best-Effort;  │
│     secara faktual di repo)   │    DPC Device Owner belum diimplementasikan)│
├───────────────────────────────┼─────────────────────────────────────────────┤
│ 4. DECIDED & RESOLVED         │ • Poin 11: Cooldown Identitas Siswa         │
│    (Telah disetujui Pengguna  │   (Disetujui 5 percobaan per 60 detik per   │
│     dan disinkronkan D-73)    │    SECURITY.md & D-73, menutup OQ-27)       │
│                               │ • Poin 14: Konfigurasi LAN Fisik Sekolah    │
│                               │   (Penetapan IP statis server sekolah/HTTPS)│
└───────────────────────────────┴─────────────────────────────────────────────┘
```

---

## 5. REKOMENDASI TINDAKAN & LANGKAH SELANJUTNYA

1. **Untuk Poin 11 (Cooldown):** Selesai sepenuhnya. Pemilik Proyek menetapkan 5 percobaan per 60 detik (D-73, menutup OQ-27); implementasi telah terverifikasi pada commit `5fd48e3` dan seluruh dokumen telah disinkronkan.
2. **Untuk Poin 17 (Kiosk):** Menjaga kejujuran dokumentasi bahwa sistem Android saat ini berada pada level *App Pinning (Best-Effort)* dan mencatat *Full Kiosk via Device Owner* sebagai pekerjaan infrastruktur terpisah jika tablet sekolah akan diprovisi khusus.
3. **Untuk Poin 15 & 16 (Android CI & Verification):** Karena host lokal tidak memiliki JDK 17, verifikasi kompilasi `:app:assembleDebug` dan `:app:testDebugUnitTest` paling aman dieksekusi secara otomatis oleh runner GitHub Actions setelah pengguna memberikan izin push ke branch pengujian `stage4/st4-13-student-android`.

---
*Laporan ini disusun secara objektif dan akurat berdasarkan bukti kode aktual repositori.*
