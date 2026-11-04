# LAPORAN VERIFIKASI ANDROID BUILD & TEST — ST4-13
## Dokumen Resmi Audit Tahap Lanjutan 1: Hasil Aktual Eksekusi Android Build & Unit Tests (Iterasi 3)

- **Repositori:** `aslamemwa/EduExamm`
- **Cabang Git:** `stage4/st4-13-student-android`
- **HEAD Commit:** `b7e1d5c` (`b7e1d5cb0daae88adc79830c3dd37b7ffa1391d3`) — *fix(android): resolve JVM platform declaration clash in ApiClient*
- **Baseline Commit:** `7503eb0`
- **Status Komit Remote:** Up to date dengan `origin/stage4/st4-13-student-android` (14 commit remediasi telah di-push secara eksklusif ke remote branch pengujian).
- **GitHub Actions Run ID:** `41803122387`
- **Tautan CI Run:** [https://github.com/aslamemwa/EduExamm/actions/runs/41803122387](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387)
- **Tanggal Eksekusi:** 04 November 2026
- **Status Verifikasi:**
  - **Android Build (`:app:assembleDebug`):** **PASS (BUILD SUCCESSFUL in 4m 16s)**
  - **Android Unit Tests (`:app:testDebugUnitTest`):** **FAIL (Gagal pada Kompilasi Test Suite `compileDebugUnitTestKotlin`)**

---

## 1. IDENTITAS REPOSITORY, BRANCH, DAN COMMIT

| Parameter | Nilai Aktual |
|---|---|
| **Repositori URL** | `https://github.com/aslamemwa/EduExamm` |
| **Cabang Aktif** | `stage4/st4-13-student-android` |
| **HEAD Commit** | `b7e1d5c` (*fix(android): resolve JVM platform declaration clash in ApiClient*) |
| **Commit Baseline** | `7503eb0` |
| **Daftar Commit Terverifikasi** | 14 commit tersimpan utuh dan bersih di branch:<br>1. `ab6dda6` — Kontrak autosave & redaksi student_id<br>2. `602c1a9` — Crash recovery A15 & pemisahan examId vs attemptId<br>3. `a01c850` — Composite PK Room & mutasi urutan seq<br>4. `0708fb4` — Submit Guard & fallback answers atomik<br>5. `b34b355` — Token AES-256 Keystore & status SYNC_FAILED<br>6. `39ca5ae` — Redaksi header log & baseline rate limit<br>7. `e8bf9d5` — Migrasi Room MIGRATION_1_2 via table swap<br>8. `934d62d` — Network Security Config (HTTPS release vs cleartext debug)<br>9. `78dac89` — CI workflow build debug APK & unit tests<br>10. `da35ba3` — 9 skenario OfflineFirstIntegrationTest<br>11. `31d356e` — Batasan Kiosk & matriks A01–A16<br>12. `5fd48e3` — Penyelarasan rate limit 5/60 detik per SECURITY.md<br>13. `b698a7a` — Resolusi properti SchoolProfileDto di SplashScreen<br>14. `b7e1d5c` — Resolusi JVM platform declaration clash di ApiClient |

---

## 2. KONDISI WORKING TREE

- **Hasil Pemeriksaan Git:**
  ```text
  On branch stage4/st4-13-student-android
  Your branch is up to date with 'origin/stage4/st4-13-student-android'.
  nothing to commit, working tree clean
  ```
- **Integritas:** Working tree 100% bersih, tidak ada un-staged changes, dan tidak ada merge ke branch utama (`main`).

---

## 3. LINGKUNGAN BUILD (JAVA, GRADLE, ANDROID SDK)

### 3.1 Lingkungan Host Lokal (Workstation Windows)
- **Java / JDK:** `BLOCKED` (tidak terpasang pada PATH lokal).
- **Gradle:** `BLOCKED` (tidak terpasang pada PATH lokal).
- **Android SDK:** `BLOCKED` (`ANDROID_HOME` tidak terkonfigurasi).

### 3.2 Lingkungan CI Runner (GitHub Actions `ubuntu-latest`)
- **OS Runner:** Ubuntu 22.04 LTS x64
- **Java / JDK:** Temurin Hotspot JDK `17.0.21-9` (`JAVA_HOME` valid) — **PASS**
- **Gradle:** Gradle `8.5-bin` resmi via `gradle/actions/setup-gradle@v3` — **PASS**
- **Android SDK:** Platforms 34, Build-Tools 34 — **PASS**

---

## 4. HASIL EKSEKUSI ANDROID BUILD (`assembleDebug`) — PASS (BERHASIL)

- **Job CI:** `Android Build & Unit Tests` ([Job 126483488614](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488614))
- **Perintah Aktual:** `./gradlew :app:assembleDebug`
- **Exit Code:** `0`
- **Hasil:** **BUILD SUCCESSFUL in 4m 16s**
- **Jumlah Actionable Tasks:** 37 executed
- **Rincian Task Berhasil:**
  - `:app:checkKotlinGradlePluginConfigurationErrors` — SUCCESS
  - `:app:generateDebugBuildConfig` — SUCCESS
  - `:app:mergeDebugResources` & `:app:packageDebugResources` — SUCCESS
  - `:app:processDebugMainManifest` & `:app:processDebugManifest` — SUCCESS
  - `:app:kspDebugKotlin` (Room SQLite KSP Code Generator) — SUCCESS
  - `:app:compileDebugKotlin` — SUCCESS (Bebas error kompilasi)
  - `:app:compileDebugJavaWithJavac` — SUCCESS
  - `:app:dexBuilderDebug` & `:app:mergeProjectDexDebug` — SUCCESS
  - `:app:validateSigningDebug` — SUCCESS
  - `:app:packageDebug` — SUCCESS
  - `:app:assembleDebug` — SUCCESS (APK Debug berhasil dirakit utuh)

---

## 5. HASIL EKSEKUSI ANDROID UNIT TEST (`testDebugUnitTest`) — FAIL (KOMPILASI TEST GAGAL)

- **Job CI:** `Android Build & Unit Tests` ([Job 126483488614](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488614))
- **Perintah Aktual:** `./gradlew :app:testDebugUnitTest`
- **Exit Code:** `1`
- **Status:** **FAIL**
- **Task Gagal:** `:app:compileDebugUnitTestKotlin`
- **Penyebab:** Berkas-berkas test di `src/test/java/` mengalami error tipe kompilasi pada saat meng-override mock `EdujiApiService` serta dependensi pengujian coroutine.

### Rincian Error Kompilasi Unit Test (Baris 320–398 log CI):

1. **`AnswerSyncRepositoryTest.kt`:**
   - Baris 112–118: Method-method pada `FakeEdujiApiService` mengembalikan tipe generic yang tidak cocok dengan kontrak `EdujiApiService` (contoh: `getSchoolProfile()` mengembalikan `String?` alih-alih `Response<ApiResponse<SchoolProfileDto>>`).
   - Baris 286, 328, 372, 394, 445: `This type is final, so it cannot be inherited from` (`FakeEdujiApiService` berupa kelas final yang di-inherit secara inline).

2. **`ApiClientLoggingAndRateLimitTest.kt`:**
   - Baris 5–9, 28, 32, 56: `Unresolved reference: test`, `StandardTestDispatcher`, `runTest`, `advanceTimeBy` (Dependensi library `kotlinx-coroutines-test` belum didefinisikan pada `build.gradle.kts` atau version catalog).
   - Baris 57, 89: `StudentRepository is final, so it cannot be inherited from`.

3. **`OfflineFirstIntegrationTest.kt`:**
   - Baris 140–146, 204: Return type `ConfigurableFakeEdujiApiService` tidak cocok dengan method interface `EdujiApiService`.
   - Baris 353: `This type is final, so it cannot be inherited from`.
   - Baris 429, 501: `Unresolved reference: status` pada objek hasil resume attempt.

4. **`SecureTokenStorageTest.kt`:**
   - Baris 46, 134: `This type is final, so it cannot be inherited from`.

---

## 6. RINCIAN TEST YANG LULUS DAN GAGAL

| Metrik | Nilai | Keterangan |
|---|:---:|---|
| **Jumlah Test Suite** | 10 berkas | Berada di `android/app/src/test/java/org/sditalfarih/eduji/` |
| **Jumlah PASS** | **0** | Belum ada test yang dijalankan karena task kompilasi test gagal di awal. |
| **Jumlah FAIL** | **0** | Belum ada assertion logika yang gagal. |
| **Jumlah Gagal Kompilasi** | **4 berkas** | `AnswerSyncRepositoryTest.kt`, `ApiClientLoggingAndRateLimitTest.kt`, `OfflineFirstIntegrationTest.kt`, `SecureTokenStorageTest.kt`. |
| **Jumlah SKIPPED** | **100%** | Seluruh test method dilewati karena kompilasi test gagal. |

---

## 7. AUDIT STATUS JOB CI LAINNYA PADA RUN `#41803122387`

| Job CI | Tautan Job | Status | Hasil Aktual |
|---|---|:---:|---|
| **Frontend Teacher** | [Job 126483488213](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488213) | **PASS** | Typecheck lulus, Unit Tests lulus, Next.js Production Build sukses. |
| **Backend Unit Tests** | [Job 126483488641](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488641) | **PASS** | 20 test suites (167 test) lulus 100%. |
| **Backend E2E Media** | [Job 126483488976](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488976) | **PASS** | PostgreSQL container, migrasi, dan pengujian E2E lulus 100%. |
| **Android Build & Unit Tests** | [Job 126483488614](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488614) | **PARTIAL** | `:app:assembleDebug` **PASS**; `:app:testDebugUnitTest` **FAIL** di kompilasi test. |

---

## 8. TEMUAN YANG MEMERLUKAN PERBAIKAN

1. **Sinkronisasi Signature Mock Service pada Test Files:**
   - Menyelaraskan implementasi `FakeEdujiApiService` di berkas-berkas test agar cocok persis dengan return type Retrofit `Response<ApiResponse<T>>` pada `EdujiApiService.kt`.
   - Menambahkan modifier `open class` pada `FakeEdujiApiService` dan `ConfigurableFakeEdujiApiService` agar dapat di-extend oleh sub-class test.
2. **Dependensi Coroutines Test:**
   - Menambahkan dependensi `testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.8.0")` pada `android/app/build.gradle.kts`.

---

## 9. KESIMPULAN & REKOMENDASI TAHAP SELANJUTNYA

| Aspek Pengujian | Klasifikasi Status | Bukti Faktual |
|---|:---:|---|
| **Android App Code Kompilasi (`:app:assembleDebug`)** | **PASS** | Berhasil 100% (`BUILD SUCCESSFUL in 4m 16s`). Kode aplikasi utama valid dan APK terakit. |
| **Android Test Code Kompilasi (`:app:compileDebugUnitTestKotlin`)** | **FAIL** | Terhenti karena ketidaksesuaian tipe return pada class mock pengujian dan ketiadaan dependensi coroutines test. |
| **Eksekusi Logika Unit Test (`:app:testDebugUnitTest`)** | **NOT RUN** | Belum sempat dieksekusi JVM runner. |

### Rekomendasi:
Perbaiki tipe mock dan dependensi test pada berkas-berkas pengujian Android agar task `:app:compileDebugUnitTestKotlin` lulus dan `:app:testDebugUnitTest` dapat mengeksekusi seluruh 35+ test case secara biner.

---
*Laporan ini disusun secara faktual berdasarkan log biner langsung dari GitHub Actions CI Run #41803122387.*
