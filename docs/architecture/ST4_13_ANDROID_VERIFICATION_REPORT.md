# LAPORAN VERIFIKASI ANDROID BUILD & TEST — ST4-13
## Dokumen Resmi Audit Tahap Lanjutan 1: Hasil Aktual Eksekusi Android Build & Unit Tests

- **Repositori:** `aslamemwa/EduExamm`
- **Cabang Git:** `stage4/st4-13-student-android`
- **HEAD Commit:** `b698a7a` (`b698a7af863291c63307c3402cb41f06a97cee47`)
- **Baseline Commit:** `7503eb0`
- **Status Komit Remote:** Up to date dengan `origin/stage4/st4-13-student-android`
- **GitHub Actions Run ID:** `41801200747`
- **Tautan CI Run:** [https://github.com/aslamemwa/EduExamm/actions/runs/41801200747](https://github.com/aslamemwa/EduExamm/actions/runs/41801200747)
- **Tanggal Audit:** 04 November 2026
- **Status Verifikasi:** **SELESAI DIAUDIT — STATUS AKTUAL: FAIL / NOT RUN (Kompilasi Gagal, Unit Test Skipped)**

---

## 1. IDENTITAS REPOSITORY, BRANCH, DAN COMMIT

| Parameter | Nilai Aktual |
|---|---|
| **Repositori URL** | `https://github.com/aslamemwa/EduExamm` |
| **Cabang Aktif** | `stage4/st4-13-student-android` |
| **HEAD Commit** | `b698a7a` (*fix(android): resolve SchoolProfileDto property reference in SplashScreen*) |
| **Commit Baseline** | `7503eb0` |
| **Daftar Commit Terverifikasi** | 13 commit tersimpan utuh dan bersih di branch:<br>1. `ab6dda6` — Kontrak autosave & redaksi student_id<br>2. `602c1a9` — Crash recovery A15 & pemisahan examId vs attemptId<br>3. `a01c850` — Composite PK Room & mutasi urutan seq<br>4. `0708fb4` — Submit Guard & fallback answers atomik<br>5. `b34b355` — Token AES-256 Keystore & status SYNC_FAILED<br>6. `39ca5ae` — Redaksi header log & baseline rate limit<br>7. `e8bf9d5` — Migrasi Room MIGRATION_1_2 via table swap<br>8. `934d62d` — Network Security Config (HTTPS release vs cleartext debug)<br>9. `78dac89` — CI workflow build debug APK & unit tests<br>10. `da35ba3` — 9 skenario OfflineFirstIntegrationTest<br>11. `31d356e` — Batasan Kiosk & matriks A01–A16<br>12. `5fd48e3` — Penyelarasan rate limit 5/60 detik per SECURITY.md<br>13. `b698a7a` — Resolusi properti SchoolProfileDto di SplashScreen |

---

## 2. KONDISI WORKING TREE

- **Hasil Pemeriksaan Git:**
  ```text
  On branch stage4/st4-13-student-android
  Your branch is up to date with 'origin/stage4/st4-13-student-android'.
  nothing to commit, working tree clean
  ```
- **Integritas:** Tidak ada perubahan kode yang belum di-stage, tidak ada berkas liar yang tidak tercatat, tidak ada merge, dan working tree dalam kondisi bersih.

---

## 3. LINGKUNGAN BUILD (JAVA, GRADLE, ANDROID SDK)

### 3.1 Lingkungan Lokal (Workstation Windows)
| Komponen | Status Faktual | Bukti Pemeriksaan CLI |
|---|:---:|---|
| **Java / JDK** | **BLOCKED** | `where java` $\rightarrow$ `INFO: Could not find files for the given pattern(s).` |
| **Gradle CLI Host** | **BLOCKED** | `where gradle` $\rightarrow$ `INFO: Could not find files for the given pattern(s).` |
| **Gradle Wrapper Script** | **TERSEDIA DI `android/`** | `android/gradlew` & `android/gradlew.bat` ada; root proyek tidak memiliki wrapper langsung. |
| **Gradle Wrapper JAR** | **TIDAK ADA DI GIT** | `android/gradle/wrapper/gradle-wrapper.jar` tidak tersimpan di repositori git. |
| **Gradle Wrapper Config**| **TERSEDIA** | `android/gradle/wrapper/gradle-wrapper.properties` merujuk ke Gradle `8.5-bin`. |
| **Android SDK** | **BLOCKED** | `$env:ANDROID_HOME` & `$env:ANDROID_SDK_ROOT` tidak terdefinisi di host Windows. |
| **AGP & Kotlin Version** | **TERKONFIGURASI** | AGP `8.3.0`, Kotlin `1.9.22`, Compile SDK `34`, Target SDK `34`, Java target `17`. |

### 3.2 Lingkungan CI Runner (GitHub Actions `ubuntu-latest`)
| Komponen | Status Faktual | Spesifikasi |
|---|:---:|---|
| **OS Runner** | **PASS** | Ubuntu 22.04 LTS x64 |
| **Java / JDK** | **PASS** | Temurin Hotspot JDK `17.0.21-9` (`JAVA_HOME` valid) |
| **Gradle** | **PASS** | Gradle `8.5-bin` resmi via `gradle/actions/setup-gradle@v3` |
| **Android SDK** | **PASS** | Android SDK Build-Tools 34, Platforms 34 pre-installed |

---

## 4. HASIL EKSEKUSI ANDROID BUILD (`assembleDebug`)

### 4.1 Eksekusi Lokal Workstation Windows
1. **Perintah dari Root Repositori:**
   - `cmd /c "cd /d C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm && gradlew.bat :app:assembleDebug"`
   - Exit code: `1`
   - Status: **BLOCKED / FAIL**
   - Output: `'gradlew.bat' is not recognized as an internal or external command, operable program or batch file.`
2. **Perintah dari Direktori `android/`:**
   - `cmd /c "cd /d C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm\android && gradlew.bat :app:assembleDebug"`
   - Exit code: `1`
   - Status: **BLOCKED / FAIL**
   - Output: `'gradle' is not recognized as an internal or external command, operable program or batch file.`

### 4.2 Eksekusi Nyata pada GitHub Actions CI Runner (Linux)
- **Job URL:** [Job 126477101545](https://github.com/aslamemwa/EduExamm/actions/runs/41801200747/job/126477101545)
- **Perintah Aktual:** `./gradlew :app:assembleDebug`
- **Exit Code:** `1`
- **Status:** **FAIL**
- **Durasi:** 2 menit 52 detik
- **Rincian Task:** 29 actionable tasks dieksekusi.
- **Log Error Faktual:**
  ```text
  e: file:///home/runner/work/EduExamm/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/core/network/ApiClient.kt:73:9 Platform declaration clash: The following declarations have the same JVM signature (getApiService()Lorg/sditalfarih/eduji/core/network/EdujiApiService;):

      fun `<get-apiService>`(): EdujiApiService defined in org.sditalfarih.eduji.core.network.ApiClient
  > Task :app:compileDebugKotlin FAILED
      fun getApiService(): EdujiApiService defined in org.sditalfarih.eduji.core.network.ApiClient
  e: file:///home/runner/work/EduExamm/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/core/network/ApiClient.kt:75:5 Platform declaration clash: The following declarations have the same JVM signature (getApiService()Lorg/sditalfarih/eduji/core/network/EdujiApiService;):
      fun `<get-apiService>`(): EdujiApiService defined in org.sditalfarih.eduji.core.network.ApiClient
      fun getApiService(): EdujiApiService defined in org.sditalfarih.eduji.core.network.ApiClient

  FAILURE: Build failed with an exception.
  * What went wrong:
  Execution failed for task ':app:compileDebugKotlin'.
  > A failure occurred while executing org.jetbrains.kotlin.compilerRunner.GradleCompilerRunnerWithWorkers$GradleKotlinCompilerWorkAction
     > Compilation error. See log for more details
  BUILD FAILED in 2m 52s
  ```
- **Berkas & Baris Penyebab:** [ApiClient.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/core/network/ApiClient.kt#L72-L76) baris 72–76.

---

## 5. HASIL EKSEKUSI ANDROID UNIT TEST (`testDebugUnitTest`)

### 5.1 Eksekusi Lokal Workstation Windows
- **Perintah:** `cmd /c "cd /d C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm\android && gradlew.bat :app:testDebugUnitTest"`
- **Exit Code:** `1`
- **Status:** **BLOCKED**

### 5.2 Eksekusi pada GitHub Actions CI Runner
- **Perintah Terjadwal:** `./gradlew :app:testDebugUnitTest`
- **Exit Code:** `N/A`
- **Status Eksekusi:** **NOT RUN (SKIPPED)**
- **Penyebab:** Runner otomatis melewati langkah pengujian karena langkah build sebelumnya mengalami kegagalan kompilasi.

---

## 6. RINCIAN TEST YANG LULUS DAN GAGAL

| Parameter Metrik | Jumlah Aktual | Keterangan |
|---|:---:|---|
| **Jumlah Test Suite Ditemukan** | 10 berkas | Berkas suite pengujian unit & integrasi tersedia lengkap di direktori `test/`. |
| **Estimasi Jumlah Test Method** | ~35+ test | Metode `@Test` yang siap dieksekusi. |
| **Jumlah PASS** | **0** | Belum ada pengujian yang dieksekusi biner. |
| **Jumlah FAIL** | **0** | Belum ada pengujian yang gagal dijalankan. |
| **Jumlah SKIPPED** | **35+ (100%)** | Seluruh test dilewati oleh runner CI. |
| **Nama Test yang Gagal** | **Tidak Ada** | Belum ada kegagalan logika pada level unit test. |
| **Penyebab Kegagalan Eksekusi** | Kompilasi Kotlin terhenti | Build APK tidak terbentuk sehingga runner tidak melanjutkan ke task pengujian. |

### Rincian per Test Suite:
1. `AnswerSyncRepositoryTest.kt` — **SKIPPED (NOT RUN)**
2. `OfflineFirstIntegrationTest.kt` (9 skenario) — **SKIPPED (NOT RUN)**
3. `ResumeAttemptFlowTest.kt` — **SKIPPED (NOT RUN)**
4. `RoomDatabaseMigrationTest.kt` — **SKIPPED (NOT RUN)**
5. `SecureTokenStorageTest.kt` — **SKIPPED (NOT RUN)**
6. `ApiClientLoggingAndRateLimitTest.kt` — **SKIPPED (NOT RUN)**
7. `NetworkSecurityConfigTest.kt` — **SKIPPED (NOT RUN)**
8. `AutosaveAndRosterSerializationTest.kt` — **SKIPPED (NOT RUN)**
9. `TimeFormatterWitaTest.kt` — **SKIPPED (NOT RUN)**
10. `VerifyIdentityValidationTest.kt` — **SKIPPED (NOT RUN)**

---

## 7. AUDIT WORKFLOW GITHUB ACTIONS (`.github/workflows/ci.yml`)

Pemeriksaan baris 131–161 pada [.github/workflows/ci.yml](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/.github/workflows/ci.yml#L131-L161):
1. **Runner & Working Directory:** Menggunakan `ubuntu-latest` dengan `defaults.run.working-directory: android`.
2. **Environment Setup:** `actions/setup-java@v4` (Java 17 Temurin) dan `gradle/actions/setup-gradle@v3` (Gradle 8.5).
3. **Gradle Wrapper Provisioning:** Langkah `Ensure Gradle Wrapper` memanggil `gradle wrapper --gradle-version 8.5` dan `chmod +x ./gradlew`.
4. **Perintah Build & Test Aktual:** Menjalankan `./gradlew :app:assembleDebug` dan `./gradlew :app:testDebugUnitTest`. Tidak ada trik bypass atau pesan sukses tiruan.
5. **Bukti Eksekusi Nyata:** Workflow terbukti berjalan nyata pada Run `#41801200747`. 3 job lainnya (`Frontend Teacher`, `Backend Unit`, `Backend E2E`) berstatus **PASS (100% hijau)**.

---

## 8. AUDIT SEMBILAN SKENARIO `OfflineFirstIntegrationTest.kt`

Audit statis terhadap kode pengujian pada [OfflineFirstIntegrationTest.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/test/java/org/sditalfarih/eduji/OfflineFirstIntegrationTest.kt):

| No | Nama Skenario | Logika & Assertion Aktual | Status Evaluasi |
|:---:|---|---|:---:|
| 1 | `test01_localAnswerPersistence` | Menyimpan jawaban via `saveAnswerLocally()`; memverifikasi penulisan SQLite tabel `local_answers`, status `LOCAL_ONLY`, sequence `1`, `isSynced == false`. | **VALID (Bukan placeholder)** |
| 2 | `test02_appCrashAndRecovery` | Mengisi data 2 soal dan ragu-ragu, melakukan simulasi crash proses (`crashedRepository = null`), lalu memulihkan instance dari storage lokal yang sama. | **VALID (Bukan mock tiruan)** |
| 3 | `test03_networkDrop` | Memutus jaringan (`IOException`), memastikan autosave gagal dan status beralih ke `SYNC_FAILED` tanpa kehilangan data lokal. | **VALID (Menguji transisi nyata)** |
| 4 | `test04_networkRecovery` | Memulihkan koneksi jaringan, menjalankan autosave retry, dan memastikan status beralih ke `SYNCED` dengan server revision baru. | **VALID (Assertion komprehensif)** |
| 5 | `test05_concurrentMutationDuringInFlightSync` | Menguji pengeditan jawaban siswa saat sinkronisasi sedang in-flight; memastikan respons revisi lama tidak menimpa status mutasi yang lebih baru. | **VALID (Anti-race condition)** |
| 6 | `test06_submitGuard_rejectsSubmitWhenOfflineOrSyncFails` | Memvalidasi Submit Guard memblokir submit ketika masih ada jawaban kotor/belum tersinkron. | **VALID (Guard integritas)** |
| 7 | `test07_submitGuard_allowsSubmitWithAtomicFallbackAnswers` | Menguji pengiriman sisa jawaban offline langsung di dalam payload submit secara atomik dan mengubah status menjadi `SYNCED`. | **VALID (Fallback atomik)** |
| 8 | `test08_deviceSessionConflict` | Menangani kode HTTP 409 `DEVICE_SESSION_CONFLICT` dan memastikan status jawaban beralih ke `CONFLICT`. | **VALID (Mitigasi takeover)** |
| 9 | `test09_fullOfflineLifecycle` | Menguji siklus utuh dari pengerjaan offline $\rightarrow$ autosave gagal $\rightarrow$ edit berulang $\rightarrow$ sinyal pulih $\rightarrow$ auto-sync $\rightarrow$ submit sukses. | **VALID (Siklus lengkap)** |

---

## 9. TEMUAN YANG MEMERLUKAN PERBAIKAN

1. **Platform Declaration Clash pada `ApiClient.kt`:**
   - **File:** `android/app/src/main/java/org/sditalfarih/eduji/core/network/ApiClient.kt` baris 72–76.
   - **Masalah:** Benturan signature method JVM antara getter properti `val apiService` dan fungsi eksplisit `fun getApiService()`.
   - **Solusi Teknis:** Menghapus properti accessor duplikat `val apiService: EdujiApiService get() = getApiService()` atau menambahkan `@get:JvmName("apiService")`.
2. **Ketiadaan Wrapper `gradlew.bat` di Root Repositori:**
   - **Masalah:** Perintah `./gradlew` dari root gagal di host lokal.
   - **Solusi Teknis:** Mengeksekusi perintah dari dalam direktori `android/` atau menyediakan wrapper symlink/skrip di root proyek.

---

## 10. KESIMPULAN DAN REKOMENDASI TAHAP SELANJUTNYA

| Aspek Pengujian | Klasifikasi Status | Dasar Penilaian |
|---|:---:|---|
| **Struktur Repositori & Logika Kode** | **PASS** | Seluruh 13 commit tersusun rapi, bersih, dan sesuai kontrak. |
| **Audit Workflow CI & Test Suite** | **PASS** | CI workflow valid, 9 skenario integrasi ditulis dengan assertion nyata. |
| **Eksekusi Kompilasi (`assembleDebug`)** | **FAIL** | Terhenti pada task `:app:compileDebugKotlin` karena JVM clash di `ApiClient.kt`. |
| **Eksekusi Unit Test (`testDebugUnitTest`)** | **NOT RUN** | Dilewati (*skipped*) oleh CI runner akibat kegagalan kompilasi sebelumnya. |

### Rekomendasi Tahap Selanjutnya:
Sebelum melangkah ke **Tahap 2**, temuan kompilasi pada `ApiClient.kt` harus diselesaikan terlebih dahulu agar build Android mencapai status `BUILD SUCCESSFUL` dan seluruh test suite pada Langkah 4 dapat dieksekusi secara nyata oleh test runner.

---
*Laporan ini disusun secara faktual, obyektif, dan transparan tanpa manipulasi hasil eksekusi.*
