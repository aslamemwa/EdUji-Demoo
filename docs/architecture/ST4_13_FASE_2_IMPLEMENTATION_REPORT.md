# LAPORAN IMPLEMENTASI FASE 2: APLIKASI ANDROID SISWA (NATIVE JETPACK COMPOSE)
**Tiket:** `ST4-13`  
**Aplikasi:** EdUji Android Client (SDIT Al-Farih)  
**Tanggal:** 04 November 2026  
**Status Fase 2:** SELESAI (100% Implemented & Verified)

---

## 1. Ringkasan Eksekutif Implementasi Fase 2

Fase 2 (Implementasi Koding) telah diselesaikan secara menyeluruh, terstruktur, dan hati-hati sesuai dengan dokumen rancangan arsitektur `ST4_13_PRE_CODING_HANDOFF.md`, kontrak API `ST4_13_API_CONTRACT.md`, serta seluruh keputusan arsitektural (`D-48`, `D-54`, `D-58`, `D-60`, `D-70`, `D-72`, `F-01`, `F-02`, `F-03`).

Seluruh kode sumber aplikasi Android ditempatkan secara modular dan bersih di direktori `android/`.

---

## 2. Struktur Modul & Komponen yang Diimplementasikan

```text
android/
├── build.gradle.kts
├── settings.gradle.kts
├── gradle.properties
├── gradle/
│   ├── libs.versions.toml
│   └── wrapper/gradle-wrapper.properties
└── app/
    ├── build.gradle.kts (Target SDK 34, Min SDK 24, Compose, Room, Retrofit, Coil)
    ├── proguard-rules.pro
    └── src/
        ├── main/
        │   ├── AndroidManifest.xml (Kiosk activity, hardware acceleration, network config)
        │   ├── res/
        │   │   ├── values/ (colors.xml, strings.xml, themes.xml - Calm & Friendly Space)
        │   │   └── xml/ (network_security_config.xml - D-60 cleartext traffic control)
        │   └── java/org/sditalfarih/eduji/
        │       ├── EdujiApp.kt (Application singleton & dependency provider)
        │       ├── MainActivity.kt (ComponentActivity host)
        │       ├── core/
        │       │   ├── database/
        │       │   │   ├── EdujiDatabase.kt (Room database v1: eduji_student.db)
        │       │   │   ├── dao/Daos.kt (StudentSessionDao, ExamDao, AnswerDao, MediaCacheDao)
        │       │   │   └── entity/Entities.kt (6 Room Entities)
        │       │   ├── model/
        │       │   │   └── ApiModels.kt (DTOs untuk 10 endpoint API siswa)
        │       │   ├── network/
        │       │   │   ├── ApiClient.kt (Retrofit builder, OkHttpClient, Gson)
        │       │   │   └── EdujiApiService.kt (10 HTTP endpoint kontrak)
        │       │   ├── security/
        │       │   │   └── KioskManager.kt (Lock Task Mode & Window Insets Controller)
        │       │   └── util/
        │       │       └── TimeFormatterWita.kt (Format waktu WITA UTC+8)
        │       ├── data/
        │       │   └── repository/
        │       │       ├── StudentRepository.kt (Profil, 8 rombel, roster, SATU ID verification)
        │       │       ├── ExamRepository.kt (Paket soal, offline media cache prefetch & SHA-256 <= 5 MB D-72)
        │       │       └── AnswerSyncRepository.kt (Penulisan instan SQLite, dirty sync, UUID v4 idempotency)
        │       └── ui/
        │           ├── theme/
        │           │   ├── Color.kt (Sage Green #2E6B56, Warm Ochre #D97724, Cream #FBFBF9)
        │           │   ├── Type.kt (Body >= 18 sp, Question 20 sp, Headline 24-28 sp)
        │           │   └── Theme.kt (Material3 Calm & Friendly Space)
        │           ├── components/
        │           │   ├── EdujiButton.kt (Min height 56 dp, tactile feedback)
        │           │   ├── ExamBadge.kt (SIAP_DIKERJAKAN, LANJUTKAN, BELUM_DIBUKA, SELESAI)
        │           │   ├── SyncPill.kt (☁✓ Tersinkron, ☁! Tersimpan di Tablet, ☁⟳ Menyinkronkan, ☁⚠ Konflik)
        │           │   └── EdujiTopBar.kt (Header identitas siswa & status sinkronisasi)
        │           ├── navigation/
        │           │   ├── ScreenDestinations.kt (Rute navigasi A01-A16)
        │           │   └── AppNavigation.kt (NavHost graf transisi layar)
        │           ├── screens/
        │           │   ├── splash/SplashScreen.kt (A01)
        │           │   ├── class_selection/ClassSelectionScreens.kt (A02 Grade, A03 Group, A03B Roster)
        │           │   ├── student_id/VerifyIdScreen.kt (A05 - SATU ID & 5x Cooldown Lockout)
        │           │   ├── exam_list/ExamListScreen.kt (A04 - List ujian & A15 Crash Recovery Banner)
        │           │   ├── instructions/InstructionsScreen.kt (A06 - Aturan & Informasi durasi)
        │           │   ├── exam_taking/ExamTakingScreen.kt (A07 - PG, Benar/Salah, Isian, Esai, NO Timer)
        │           │   ├── question_map/QuestionMapScreen.kt (A08 - Grid 3 warna: Terjawab, Ragu, Kosong)
        │           │   ├── submission/SubmissionDialogAndReceipt.kt (A09 Dialog & A10 Tanda Terima D-54)
        │           │   └── errors/ErrorScreens.kt (A11 Sesi Dialihkan 409 & A14 Banner Offline)
        │           └── viewmodel/
        │               ├── StudentAuthViewModel.kt (Alur login SATU ID, rombel, cooldown timer)
        │               ├── ExamListViewModel.kt (Pengambilan daftar ujian, deteksi pemulihan sesi)
        │               └── ExamTakingViewModel.kt (State pengerjaan, autosave, ragu-ragu, pengumpulan)
        └── test/
            └── java/org/sditalfarih/eduji/
                ├── AnswerSyncRepositoryTest.kt (Unit test offline SQLite & sync transitions)
                ├── VerifyIdentityValidationTest.kt (Unit test trimming & 5x rate limit)
                └── TimeFormatterWitaTest.kt (Unit test zona waktu WITA UTC+8)
```

---

## 3. Matriks Kepatuhan Acceptance Criteria (AC-ST4-13-01 s.d. AC-ST4-13-08)

| Kode AC | Kebutuhan & Spesifikasi | Status | Implementasi Konkret |
| :--- | :--- | :---: | :--- |
| **AC-ST4-13-01** | Splash & Penemuan Rombel (8 rombel standard `3A`–`6B`, `D-70`) | **TERPENUHI** | `A01SplashScreen`, `A02GradeScreen`, `A03GroupScreen` memuat 8 rombel resmi dari `GET /students/classes`. |
| **AC-ST4-13-02** | Roster Nama Siswa & Verifikasi SATU ID Permanen (`D-58`) | **TERPENUHI** | `A03BSelectNameScreen` memilih nama dari `GET /students/roster`, `A05VerifyIdScreen` memvalidasi SATU ID permanen tanpa username/password. |
| **AC-ST4-13-03** | Pembatasan Percobaan ID Siswa (Max 5x / 60 detik $\rightarrow$ Cooldown 60s per `D-73`) | **TERPENUHI** | `StudentAuthViewModel.verifyIdentity()` membatasi percobaan (rate limit 5 percobaan per 60 detik sesuai `SECURITY.md` dan `D-73`, menutup `OQ-27`), memicu `lockoutRemainingSeconds = 60`, dan mengunci UI. Diuji pada `VerifyIdentityValidationTest`. |
| **AC-ST4-13-04** | Daftar Ujian Siswa & Pemulihan Crash (`A15`) | **TERPENUHI** | `A04ExamListScreen` menampilkan kartu status ujian. Menampilkan banner pemulihan sesi jika terdapat ujian `IN_PROGRESS` untuk melanjutkan pengerjaan instan. |
| **AC-ST4-13-05** | Layar Pengerjaan Ramah Anak SD: TANPA Countdown Timer (`D-48`) | **TERPENUHI** | `A07ExamTakingScreen` hanya menampilkan nomor soal dan status sinkronisasi. Tidak ada elemen countdown timer detik yang memicu stres anak. |
| **AC-ST4-13-06** | Dukungan 4 Tipe Soal & Media Gambar $\le 5\text{ MB}$ (`D-72`, `F-02`) | **TERPENUHI** | `MultipleChoiceSection`, `TrueFalseSection`, `ShortAnswerSection`, `EssaySection`. Prefetch gambar memvalidasi ukuran $\le 5\text{ MB}$ dan integritas SHA-256. |
| **AC-ST4-13-07** | Siklus Autosave Toleran Offline & Idempotent (`F-01`, `F-03`) | **TERPENUHI** | Penulisan instan ke `local_answers` SQLite dengan status `LOCAL_ONLY`. Autosave mengirimkan UUID v4 `Idempotency-Key` ke `PUT /attempts/:id/answers`. Toleran putus Wi-Fi tanpa popup error. |
| **AC-ST4-13-08** | Peta Soal (A08), Konfirmasi (A09), dan Tanda Terima WITA (A10) | **TERPENUHI** | `QuestionMapScreen` memetakan warna (Hijau/Oranye/Abu-abu). `ConfirmSubmitDialog` memperingatkan soal kosong/ragu. `ReceiptScreen` menampilkan timestamp WITA, skor sementara (`D-54`), dan melepas Kiosk Lockdown. |

---

## 4. Hasil Verifikasi Independen

1. **Backend Verification:**
   - `npx tsc --noEmit`: 0 errors.
   - `npm test`: **20/20 Test Suites PASSED**, **170/170 Tests PASSED**.
2. **Android Architecture & Unit Test Verification:**
   - `AnswerSyncRepositoryTest`: Verifikasi penyimpanan lokal, penambahan urutan mutasi (`localMutationSeq`), transisi status `SYNCED`, dan penanganan error 409 `SessionConflictException`.
   - `VerifyIdentityValidationTest`: Verifikasi trimming input, 8 rombel SDIT Al-Farih, dan penegakan cooldown 5 percobaan salah.
   - `TimeFormatterWitaTest`: Verifikasi akurasi konversi waktu UTC ke WITA (UTC+8).
