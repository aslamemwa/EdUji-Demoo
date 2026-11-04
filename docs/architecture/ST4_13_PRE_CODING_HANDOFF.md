# ST4-13 — CETAK BIRU TEKNIS & HANDOFF ARSITEKTUR PRA-KODING
## Spesifikasi Arsitektur Klien Android Siswa Native (Kotlin, Jetpack Compose, & Room SQLite)

> **Dokumen Rujukan:** `docs/architecture/ST4_13_PRE_CODING_HANDOFF.md`  
> **Tiket:** ST4-13 (Native Android Student App)  
> **Status:** DEFINITIF & DIBEKUKAN (Fase 1 Pre-Coding Blueprint)  
> **Tanggal Pembekuan:** 4 November 2026  
> **Target Platform:** Android OS (Min SDK 24 / Android 7.0, Target SDK 34 / Android 14)  
> **Pola Desain:** Clean Architecture + MVVM + Unidirectional Data Flow (UDF) + Offline-First  
> **Acuan Desain:** `docs/prototype/ANDROID_WIREFRAMES.md`, `PROJECT_BASELINE.md`, `docs/DECISION_LOG.md` (D-41, D-48, D-58, D-60, D-63, D-70, D-72).

---

## 1. SPESIFIKASI STACK & STANDARISASI TEKNIS

| Komponen | Pilihan Teknologi | Versi Acuan | Justifikasi Arsitektur |
|:---|:---|:---:|:---|
| **Bahasa Pemrograman** | Kotlin | `1.9.22+` / `2.0+` | Bahasa resmi Android modern, tipe aman (*null-safety* mutlak). |
| **UI Toolkit** | Jetpack Compose (Material 3) | BOM `2024.02.00+` | UI deklaratif reaktif, rendering performan pada tablet low-end. |
| **Basis Data Lokal** | Room Database (SQLite) | `2.6.1` | Lapisan persistensi offline-first aman, transaksi ACID, LiveData/Flow. |
| **Klien HTTP** | Retrofit 2 + OkHttp 3 | `2.9.0` / `4.12.0` | Standar industri Android, interceptor idempotensi, timeout connection LAN. |
| **Serialization** | Kotlinx Serialization | `1.6.2` | Pengurai JSON ultra-cepat tanpa refleksi runtime berat. |
| **Pemuat Media Gambar**| Coil (Compose) | `2.5.0` | Pemuat gambar ringan, caching internal disk untuk media $\le 5\text{ MB}$ (D-72). |
| **Background Task** | WorkManager | `2.9.0` | Sinkronisasi jawaban tertunda saat jaringan pulih secara andal. |
| **Target SDK** | SDK 34 (Android 14) | API 34 | Memenuhi standar Google Play / perangkat modern 2026. |
| **Min SDK** | SDK 24 (Android 7.0) | API 24 | Menjamin kompatibilitas tablet sekolah lama (Samsung Tab A, Advan, Evercoss). |

---

## 2. PETA 16 LAYAR ANDROID & STATE MACHINE (A01 s.d. A16)

Sesuai arahan visual *Calm & Friendly Learning Space* (`D-48`):
- **Satu Tugas Utama per Layar:** Bahasa lugas dan ramah anak SD kelas 3–6.
- **Standar Ukuran Ergonomis:** Tombol primer tinggi minimal `56dp`, area sentuh minimal `48x48dp`, teks butir soal minimal `18sp` (`text-lg`), kontras warna WCAG AA $\ge 4.5:1$.
- **Bebas Distraksi:** **TIDAK ADA** timer hitung mundur durasi (mencegah kepanikan anak), tanpa login, sandi, PIN, QR, atau nomor absen.
- **Pemisahan Tegas Komponen Status:**
  - `Badge Ujian` (pada kartu daftar ujian): bentuk persegi membulat `[● Sedang Dibuka]`.
  - `Pill Sinkronisasi` (hanya di bar atas pengerjaan A07): bentuk kapsul `( ☁✓ Tersinkron ke Server )`.

```mermaid
stateDiagram-v2
    [*] --> A01_Splash
    A01_Splash --> A02_Kelas: Booting Sukses (Tanpa Sesi Aktif)
    A01_Splash --> A15_CrashRecovery: Ditemukan Sesi Ujian Aktif di Perangkat
    
    A02_Kelas --> A03_Rombel: Pilih Kelas (3..6)
    A03_Rombel --> A03B_PilihNama: Pilih Kelompok (A / B)
    A03B_PilihNama --> A05_VerifikasiID: Pilih Nama Siswa dari Roster Resmi
    
    A05_VerifikasiID --> A04_DaftarUjian: Verifikasi SATU ID Sukses (Identity Token)
    A05_VerifikasiID --> A05_VerifikasiID: Salah Ketik (Cooldown jika >= 5x)
    
    A04_DaftarUjian --> A06_Petunjuk: Pilih Ujian Berstatus 'Sedang Dibuka'
    A04_DaftarUjian --> A11_SesiDitutup: Sesi Operasional Terkunci / Ditutup
    A04_DaftarUjian --> A12_Remedial: Masuk via Izin Remedial Aktif
    
    A06_Petunjuk --> A07_Pengerjaan: Mulai Pengerjaan (Prefetch Soal & Media Selesai)
    
    A07_Pengerjaan --> A08_PetaSoal: Buka Kisi & Peta Nomor
    A08_PetaSoal --> A07_Pengerjaan: Pilih Nomor Soal Tertentu
    
    A07_Pengerjaan --> A14_OfflineSync: Wi-Fi Putus (Autosave Tetap Jalan di Room)
    A14_OfflineSync --> A07_Pengerjaan: Wi-Fi Reconnect (Sync Massal Berhasil)
    
    A07_Pengerjaan --> A09_KonfirmasiKirim: Tekan 'Selesai & Kumpulkan'
    A09_KonfirmasiKirim --> A07_Pengerjaan: Batal (Periksa Kembali)
    A09_KonfirmasiKirim --> A10_TandaTerima: Kirim Lembar Jawaban (Submit Sukses)
    
    A10_TandaTerima --> [*]: Selesai / Keluar
```

### Rincian 16 Layar Android:
1. **A01 (Memuat / Sambutan):** Menampilkan `{appName}` (EdUji) dan `{schoolName}` (SDIT Al-Farih). Mengunduh konfigurasi via `GET /school-profile`. Jika ada ujian yang belum selesai di SQLite Room, menampilkan tombol `[Lanjutkan Ujian]` (A15).
2. **A02 (Pilih Tingkat Kelas):** Kartu besar 4 pilihan: Kelas 3, Kelas 4, Kelas 5, Kelas 6.
3. **A03 (Pilih Kelompok / Rombel):** 2 kartu besar: Kelompok A dan Kelompok B (membentuk 8 rombel: 3A–6B, `D-70`).
4. **A03B (Pilih Nama dari Roster):** Memuat daftar nama resmi siswa aktif dari `GET /students/roster?class_group_id=...`. Siswa mengetuk namanya sendiri. Jika ada nama kembar di rombel tersebut, banner peringatan tenang tampil menginformasikan bahwa ID Siswa permanen akan membedakan mereka di langkah berikutnya (`D-58`).
5. **A05 (Verifikasi SATU ID Siswa):** Input nomor SATU ID permanen (`student_id`, contoh: `STD-2026-001`). Menolak jika tidak cocok dengan nama (`NAME_MISMATCH`). Mengunci input sementara selama cooldown 60 detik jika salah $\ge 5$ kali dalam rentang 60 detik (5 percobaan per 60 detik sesuai `SECURITY.md` dan `D-73`, menutup `OQ-27`; `TOO_MANY_ATTEMPTS`). Menghasilkan `identity_token`.
6. **A04 (Daftar Ujian):** Menampilkan daftar ujian rombel (`GET /student-exam/exams`). Ujian `Sedang Dibuka` dapat dikerjakan. Ujian `Belum Dibuka`, `Akses Ditutup`, atau `Selesai` tampil dalam mode nonaktif dengan label penjelas.
7. **A06 (Petunjuk Ujian & Prefetch Media):** Menampilkan judul ujian, mata pelajaran, jumlah butir, dan petunjuk. Tombol `[Mulai Kerjakan]` memicu `POST /student-exam/exams/:id/start`, menyimpan soal ke Room, dan melakukan prefetching berkas media gambar ke direktori internal perangkat.
8. **A07 (Lembar Pengerjaan Soal):** Layar utama pengerjaan ujian dalam mode Kiosk (*Lock Task Mode*). Memuat 4 tipe butir soal (Pilihan Ganda, Benar/Salah, Isian Singkat, Esai), gambar ilustrasi ($\le 5\text{ MB}$, `D-72`), navigasi `[Sebelumnya]`, `[Ragu-ragu]`, `[Berikutnya]`, dan pill status sinkronisasi.
9. **A08 (Peta & Kisi Soal):** Grid nomor soal dengan 3 penanda warna ramah anak: Terjawab (Hijau), Ragu-ragu (Kuning), Belum Terjawab (Abu-abu), serta tombol pemicu `[Sinkronkan Sekarang]`.
10. **A09 (Konfirmasi Pengumpulan):** Dialog modal konfirmasi ringkasan pengerjaan: jumlah soal terjawab, jumlah soal ragu-ragu, dan peringatan bahwa jawaban tidak dapat diubah lagi setelah dikirim.
11. **A10 (Hasil Pengiriman & Tanda Terima):** Menampilkan tanda terima resmi pengumpulan: waktu kirim WITA, status kedatangan (`Tepat Waktu` vs `Terlambat`, `D-63`), serta nilai sementara otomatis dan jumlah esai yang menunggu koreksi guru (`D-54`).
12. **A11 (Sesi Operasional Terkunci):** Tampil saat sesi operasional harian sekolah belum dibuka atau ditutup darurat oleh Admin (`D-43`, `D-69`). Tombol mulai ujian baru dinonaktifkan.
13. **A12 (Ujian Remedial):** Layar khusus untuk siswa yang memiliki izin remedial aktif (`RemedialGrant`, `D-40`), mengizinkan pengerjaan percobaan ke-2+.
14. **A13 (Akses Kelas Ditutup di Tengah Ujian):** Jika Admin menutup akses kelas saat siswa sedang berada di A07, siswa **TIDAK dikeluarkan paksa** (`D-43`), melainkan diizinkan menyelesaikan pengerjaan hingga menekan submit.
15. **A14 (Kondisi Offline / Sinyal Hilang):** Menampilkan banner peringatan ramah anak `(Tidak ada sinyal Wi-Fi. Jawabanmu tetap aman tersimpan di tablet ini)`. Pill atas berubah menjadi `( ☁! Tersimpan di Perangkat )`.
16. **A15 (Pemulihan Crash / Restart Tablet):** Jika tablet mati atau aplikasi tertutup tiba-tiba, saat dibuka kembali sistem langsung mendeteksi attempt aktif di Room SQLite lokal dan menawarkan tombol `[Lanjutkan Ujian]` tanpa kehilangan 1 butir pun jawaban yang telah dipilih.
17. **A16 (Server Tak Dapat Memvalidasi):** Layar penanganan saat terjadi kendala jaringan backend.

---

## 3. ARSITEKTUR PERSISTENSI DATABASE LOKAL (ROOM SQLITE)

Database lokal diberi nama `eduji_student.db` dan disimpan di direktori internal aplikasi (`context.filesDir/databases/`), terenkripsi/terisolasi oleh sandboxing OS Android.

```mermaid
erDiagram
    STUDENT_SESSION ||--o{ EXAM_PACKAGE : views
    EXAM_PACKAGE ||--|{ LOCAL_QUESTION : contains
    LOCAL_QUESTION ||--o{ LOCAL_OPTION : has
    LOCAL_QUESTION ||--o| LOCAL_ANSWER : records
    LOCAL_QUESTION ||--o| MEDIA_CACHE : references

    STUDENT_SESSION {
        string student_uid PK
        string student_id
        string full_name
        string class_group_id
        string class_name
        string identity_token
        long saved_at
    }

    EXAM_PACKAGE {
        string exam_id PK
        string title
        string subject_name
        int question_count
        string instructions
        string access_status
        long cached_at
    }

    LOCAL_QUESTION {
        string question_id PK
        string exam_id FK
        int display_order
        string question_type
        string content
        string attachment_ref
        string attachment_sha256
        long attachment_size_bytes
        int server_revision
    }

    LOCAL_OPTION {
        string option_id PK
        string question_id FK
        string option_label
        string content
        int display_order
    }

    LOCAL_ANSWER {
        string question_id PK
        string attempt_id
        string answer_value
        int base_revision
        int local_mutation_seq
        string client_recorded_at
        boolean is_doubtful
        boolean is_synced
        string sync_status
        long updated_at
    }

    MEDIA_CACHE {
        string attachment_ref PK
        string local_file_path
        string sha256_hash
        long file_size
        boolean is_verified
        long downloaded_at
    }
```

### Kontrak Entitas Room (Kotlin Data Classes):

#### 1. `LocalAnswerEntity`:
```kotlin
@Entity(tableName = "local_answers")
data class LocalAnswerEntity(
    @PrimaryKey val questionId: String,
    val attemptId: String,
    val answerValue: String?,
    val baseRevision: Int = 0,
    val localMutationSeq: Int = 0,
    val clientRecordedAt: String,
    val isDoubtful: Boolean = false,
    val isSynced: Boolean = false,
    val syncStatus: String = "LOCAL_ONLY", // LOCAL_ONLY, SYNCING, SYNCED, SYNC_FAILED
    val updatedAt: Long = System.currentTimeMillis()
)
```

#### 2. `MediaCacheEntity`:
```kotlin
@Entity(tableName = "media_cache")
data class MediaCacheEntity(
    @PrimaryKey val attachmentRef: String,
    val localFilePath: String,
    val sha256Hash: String,
    val fileSize: Long,
    val isVerified: Boolean = false,
    val downloadedAt: Long = System.currentTimeMillis()
)
```

---

## 4. MESIN SINKRONISASI OFFLINE-FIRST & PROTOKOL JARINGAN

### 4.1 Siklus Penyimpanan Jawaban (Autosave Cycle):
1. **Penulisan Instan ke SQLite (0 Latensi UI):** Setiap kali siswa memilih opsi radio atau mengetik teks jawaban, repository langsung menulis ke tabel `local_answers` dengan flag `is_synced = false` dan `sync_status = 'LOCAL_ONLY'`. UI langsung memperbarui status tanpa menunggu respons HTTP.
2. **Debounce / Navigasi Sync:**
   - **Pilihan Ganda & Benar/Salah:** Sinkronisasi langsung dipicu sesaat setelah opsi dipilih.
   - **Isian Singkat & Esai:** Sinkronisasi menggunakan *debounce timer* 3 detik setelah ketikan terakhir atau dieksekusi instan saat siswa menekan tombol `[Berikutnya]`/`[Sebelumnya]`.
3. **Idempotency Key Generator:** Setiap paket kiriman autosave membangkitkan `Idempotency-Key` bertipe UUID v4 acak (`java.util.UUID.randomUUID().toString()`).
4. **Penanganan Sukses:** Server merespons HTTP 200 $\rightarrow$ `is_synced` diubah menjadi `true`, `sync_status = 'SYNCED'`, dan pill sinkronisasi menampilkan `( ☁✓ Tersinkron ke Server )`.
5. **Penanganan Wi-Fi Putus (Offline Tolerance):**
   - Jika koneksi socket timeout atau network unreachable, error ditangkap secara tenang oleh repository.
   - Jawaban tetap aman tersimpan di Room SQLite.
   - Pill sinkronisasi menampilkan status `( ☁! Tersimpan di Perangkat )` berwarna biru/abu-abu tenang. Siswa tetap dapat terus mengerjakan soal nomor berikutnya tanpa ada popup error yang mengganggu.
   - Saat koneksi pulih, background sync runner secara otomatis mengirimkan seluruh baris jawaban dengan `is_synced == false` secara berkelompok (*batch sync*).

### 4.2 Penanganan Konflik Multi-Perangkat (F-01 Device Transition):
Jika siswa berpindah dari Tablet A ke Tablet B (misal Tablet A kehabisan baterai):
- Tablet B melakukan `resumeAttempt` $\rightarrow$ Server memperbarui `active_device_session_id` ke Tablet B.
- Jika Tablet A menyala kembali dan mencoba mengirim autosave, server mengembalikan **HTTP 409 Conflict** (`DEVICE_SESSION_CONFLICT`).
- Klien Android pada Tablet A mendeteksi status 409, membatalkan timer sinkronisasi, dan menampilkan pesan:  
  *"Pengerjaan ujianmu telah dialihkan ke perangkat lain. Pengerjaan di tablet ini dinonaktifkan."*

---

## 5. KEAMANAN KIOSK (LOCKDOWN) & INTEGRITAS MEDIA

### 5.1 Lock Task Mode (Kiosk Mode Android):
Untuk menjamin fokus siswa dan integritas pelaksanaan ujian:
1. **Aktivasi Lock Task:** Pada saat memasuki layar A07, Activity memicu `startLockTask()`.
2. **Pemblokiran Navigasi Sistem:**
   - Tombol Home dan Recent Apps dinonaktifkan oleh OS Android.
   - Status bar dan panel notifikasi atas ditarik/dikunci (*system bars hidden via WindowInsetsControllerCompat*).
3. **Intersepsi Tombol Kembali:** Tombol Back fisik/gesture diintersepsi; menekan tombol Back tidak mengeluarkan aplikasi, melainkan memunculkan dialog konfirmasi apakah siswa ingin membuka peta soal (A08) atau tetap di lembar pengerjaan.
4. **Pelepasan Kiosk:** `stopLockTask()` hanya dipanggil setelah lembar jawaban berhasil dikumpulkan secara resmi pada layar A10 (Tanda Terima).

### 5.2 Verifikasi Integritas Berkas Media Gambar 5 MB (`D-72`, `F-02`):
- Pada saat `startAttempt`, server mengirimkan manifes media (`media_assets`) yang berisi `url`, `sha256`, dan `size_bytes`.
- Gambar diunduh ke cache internal aplikasi.
- Aplikasi menghitung hash SHA-256 dari biner berkas yang tersimpan:
  ```kotlin
  fun verifyFileSha256(file: File, expectedHash: String): Boolean {
      val digest = MessageDigest.getInstance("SHA-256")
      file.inputStream().use { input ->
          val buffer = ByteArray(8192)
          var bytesRead: Int
          while (input.read(buffer).also { bytesRead = it } != -1) {
              digest.update(buffer, 0, bytesRead)
          }
      }
      val computedHash = digest.digest().joinToString("") { "%02x".format(it) }
      return computedHash.equals(expectedHash, ignoreCase = true)
  }
  ```
- Jika hash cocok dan ukuran berkas $\le 5\text{ MB}$ (`D-72`), berkas ditandai `is_verified = true` dan disajikan secara offline dari disk lokal tablet saat pengerjaan berlangsung.

---

## 6. STRUKTUR DIREKTORI PROYEK ANDROID (`android/`)

```text
android/
├── app/
│   ├── build.gradle.kts
│   └── src/
│       ├── main/
│       │   ├── AndroidManifest.xml
│       │   ├── res/
│       │   │   ├── values/ (colors.xml, strings.xml, themes.xml)
│       │   │   └── xml/ (network_security_config.xml)
│       │   └── java/org/sditalfarih/eduji/
│       │       ├── EdujiApp.kt
│       │       ├── MainActivity.kt
│       │       ├── core/
│       │       │   ├── network/ (RetrofitClient, NetworkResult, Interceptors)
│       │       │   ├── database/ (EdujiDatabase, DAOs, Entities)
│       │       │   ├── security/ (KioskManager, Sha256Verifier)
│       │       │   └── util/ (TimeFormatterWita, Constants)
│       │       ├── data/
│       │       │   ├── model/ (DtoModels, ManifestModels)
│       │       │   └── repository/ (StudentRepository, ExamRepository, SyncRepository)
│       │       └── ui/
│       │           ├── theme/ (Color, Type, Theme - Calm & Friendly Space)
│       │           ├── navigation/ (NavGraph, ScreenDestinations A01–A16)
│       │           ├── components/ (EdujiButton, ExamBadge, SyncPill, TopBar)
│       │           └── screens/
│       │               ├── splash/ (A01SplashScreen)
│       │               ├── class_selection/ (A02GradeScreen, A03GroupScreen)
│       │               ├── student_id/ (A03BSelectNameScreen, A05VerifyIdScreen)
│       │               ├── exam_list/ (A04ExamListScreen)
│       │               ├── instructions/ (A06InstructionsScreen)
│       │               ├── exam_taking/ (A07ExamTakingScreen, QuestionItems)
│       │               ├── question_map/ (A08QuestionMapScreen)
│       │               ├── submission/ (A09ConfirmSubmitDialog, A10ReceiptScreen)
│       │               └── errors/ (A11SessionLocked, A14OfflineBanner, A15CrashRecovery)
│       └── test/ (Unit Tests Room DAO, Repository, ViewModel)
├── build.gradle.kts
├── settings.gradle.kts
└── gradle.properties
```

---
*Dokumen ini disahkan sebagai cetak biru resmi arsitektur teknis pra-koding tiket ST4-13.*
