# LAPORAN VERIFIKASI ANDROID BUILD & TEST — ST4-13
## Tahap Lanjutan 1: Hasil Aktual Eksekusi Android CI, Build & Unit Tests

- **Repositori:** `aslamemwa/EduExamm`
- **Cabang Git:** `stage4/st4-13-student-android`
- **HEAD Commit:** `5fd48e3` (`5fd48e345cd8656a081b3e5e4be8bcb308ef7c28`) — *fix(remediation): align identity verification rate limit to 5 attempts per 60 seconds per SECURITY.md*
- **Baseline Commit:** `7503eb0`
- **Status Komit Remote:** Up to date dengan `origin/stage4/st4-13-student-android` (12 commit remediasi telah di-push secara eksklusif ke remote branch pengujian).
- **GitHub Actions Run ID:** `41799960153`
- **Tautan CI Run:** [https://github.com/aslamemwa/EduExamm/actions/runs/41799960153](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153)
- **Tanggal Eksekusi:** 04 November 2026
- **Status Verifikasi Keseluruhan:** **FAIL (Build Android Gagal pada Tahap Kompilasi Kotlin)**

---

## 1. IDENTITAS REPOSITORY, BRANCH, DAN COMMIT

| Properti | Nilai Aktual |
|---|---|
| **Repositori URL** | `https://github.com/aslamemwa/EduExamm` |
| **Branch Aktif** | `stage4/st4-13-student-android` |
| **Target Merge / Base** | Tidak ada merge (branch pengujian terisolasi) |
| **HEAD Commit SHA** | `5fd48e345cd8656a081b3e5e4be8bcb308ef7c28` (`5fd48e3`) |
| **Commit Remediasi Ter-push** | 12 commit berurutan:<br>1. `ab6dda6` (Tahap 1 - Kontrak Autosave & Redaksi student_id)<br>2. `602c1a9` (Tahap 2 - Crash Recovery A15 & Pemisahan examId vs attemptId)<br>3. `a01c850` (Tahap 3 - Composite PK Room & Mutasi Urutan)<br>4. `0708fb4` (Tahap 4 - Submit Guard & Fallback Answers Atomik)<br>5. `b34b355` (Tahap 4B - Token AES-256 Keystore & Status SYNC_FAILED)<br>6. `39ca5ae` (Tahap 5 - Redaksi Header Log & Baseline Rate Limit)<br>7. `e8bf9d5` (Tahap 6 - Migrasi Room MIGRATION_1_2 Table Swap)<br>8. `934d62d` (Tahap 7 - Network Security Config Cleartext Debug vs TLS Release)<br>9. `78dac89` (Tahap 8 - GitHub Actions CI Workflow Setup)<br>10. `da35ba3` (Tahap 9 - 9 Skenario OfflineFirstIntegrationTest)<br>11. `31d356e` (Tahap 10 - Batas Kiosk & Matriks A01–A16)<br>12. `5fd48e3` (Tahap Lanjutan - Penyelarasan Rate Limit 5/60s per SECURITY.md) |

---

## 2. KONDISI WORKING TREE

- **Status `git status`:**
  ```text
  On branch stage4/st4-13-student-android
  Your branch is up to date with 'origin/stage4/st4-13-student-android'.
  nothing to commit, working tree clean
  ```
- **Integritas:** Working tree 100% bersih, tidak ada file uncommitted, tidak ada un-staged changes.

---

## 3. LINGKUNGAN BUILD (HOST WORKSTATION VS CI RUNNER)

### 3.1 Lingkungan Host Lokal (Windows Workstation)
| Komponen | Status Faktual | Keterangan |
|---|:---:|---|
| **Java / JDK** | **BLOCKED** | `where java` tidak menemukan binary (JDK tidak terpasang di host). |
| **Gradle Host CLI** | **BLOCKED** | `where gradle` tidak menemukan binary. |
| **Android SDK** | **BLOCKED** | Variabel `ANDROID_HOME` tidak terpasang di lingkungan sistem. |

### 3.2 Lingkungan CI Runner (GitHub Actions `ubuntu-latest`)
| Komponen | Versi / Spesifikasi Aktual | Status |
|---|---|:---:|
| **OS Runner** | Ubuntu 22.04 LTS x64 (GitHub-hosted runner) | **PASS** |
| **Java Distribution** | Temurin Hotspot JDK `17.0.21-9` (`JAVA_HOME` terkonfigurasi) | **PASS** |
| **Gradle Distribution** | Gradle `8.5-bin` (diunduh dan diverifikasi resmi oleh `gradle/actions/setup-gradle@v3`) | **PASS** |
| **Android SDK Tools** | Android SDK pre-installed pada runner runner `ubuntu-latest` (Platform 34, Build-Tools 34) | **PASS** |
| **Gradle Wrapper Script** | `./gradlew` dieksekusi dengan izin eksekusi (`chmod +x`) | **PASS** |

---

## 4. HASIL EKSEKUSI ANDROID BUILD (`assembleDebug`)

- **Eksekusi:** GitHub Actions Job `android-unit` ([Job 126473035406](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153/job/126473035406))
- **Perintah Aktual:** `./gradlew :app:assembleDebug`
- **Exit Code:** `1`
- **Status:** **FAIL**
- **Durasi Eksekusi:** 2 menit 50 detik
- **Rincian Task:** 29 actionable tasks dieksekusi, termasuk pembuatan resource, manifest merge, KSP processor (`:app:kspDebugKotlin`), DEX merger (`:app:mergeExtDexDebug`, `:app:mergeLibDexDebug`).
- **Penyebab Kegagalan:** Task `:app:compileDebugKotlin` gagal dikompilasi dengan error sintaks Kotlin.
- **Log Error Aktual (Baris 258-268 log CI):**
  ```text
  e: file:///home/runner/work/EduExamm/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/ui/screens/splash/SplashScreen.kt:84:45 Unresolved reference: name

  > Task :app:compileDebugKotlin FAILED

  FAILURE: Build failed with an exception.
  * What went wrong:
  Execution failed for task ':app:compileDebugKotlin'.
  > A failure occurred while executing org.jetbrains.kotlin.compilerRunner.GradleCompilerRunnerWithWorkers$GradleKotlinCompilerWorkAction
     > Compilation error. See log for more details
  BUILD FAILED in 2m 50s
  ```
- **Akar Masalah Kode:**
  - File: [SplashScreen.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/ui/screens/splash/SplashScreen.kt#L84)
  - Baris 84:
    ```kotlin
    text = state.schoolProfile?.name ?: "SDIT Al-Farih",
    ```
  - Definisi DTO pada [ApiModels.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/main/java/org/sditalfarih/eduji/core/model/ApiModels.kt#L15-L21):
    ```kotlin
    data class SchoolProfileDto(
        @SerialName("app_name") val appName: String = "EdUji",
        @SerialName("school_name") val schoolName: String = "SDIT Al-Farih",
        val timezone: String = "Asia/Makassar",
        @SerialName("logo_url") val logoUrl: String? = null,
        val address: String? = null
    )
    ```
  - Properti `name` tidak ada pada `SchoolProfileDto`, melainkan `schoolName`. Typo pre-existing ini menyebabkan kompilator Kotlin membatalkan build.

---

## 5. HASIL EKSEKUSI ANDROID UNIT TEST (`testDebugUnitTest`)

- **Eksekusi:** GitHub Actions Job `android-unit` ([Job 126473035406](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153/job/126473035406))
- **Perintah Terjadwal:** `./gradlew :app:testDebugUnitTest`
- **Status:** **SKIPPED (NOT RUN)**
- **Penyebab:** Langkah pengujian unit test dilewati otomatis oleh GitHub Actions runner karena langkah sebelumnya (`Assemble Debug APK`) mengalami exit code 1 (gagal kompilasi).
- **Jumlah Test PASS:** `0`
- **Jumlah Test FAIL:** `0`
- **Jumlah Test SKIPPED:** Seluruh test suite (~35+ test)
- **Kesimpulan Status Test:** **UNVERIFIED / SKIPPED** (belum sempat dieksekusi oleh JVM test runner).

---

## 6. RINCIAN STATUS TEST SUITE ANDROID

| Nama Test Suite | Lokasi Berkas | Status Eksekusi Aktual | Keterangan |
|---|---|:---:|---|
| `OfflineFirstIntegrationTest` | [OfflineFirstIntegrationTest.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/test/java/org/sditalfarih/eduji/OfflineFirstIntegrationTest.kt) | **SKIPPED** | 9 skenario integrasi belum dieksekusi karena build gagal di tahap kompilasi. |
| `AnswerSyncRepositoryTest` | `android/app/src/test/java/.../AnswerSyncRepositoryTest.kt` | **SKIPPED** | 10 unit test belum dieksekusi. |
| `ResumeAttemptFlowTest` | `android/app/src/test/java/.../ResumeAttemptFlowTest.kt` | **SKIPPED** | 3 unit test belum dieksekusi. |
| `RoomDatabaseMigrationTest` | `android/app/src/test/java/.../RoomDatabaseMigrationTest.kt` | **SKIPPED** | Uji migrasi Room belum dieksekusi. |
| `SecureTokenStorageTest` | `android/app/src/test/java/.../SecureTokenStorageTest.kt` | **SKIPPED** | Uji enkripsi token belum dieksekusi. |
| `ApiClientLoggingAndRateLimitTest` | `android/app/src/test/java/.../ApiClientLoggingAndRateLimitTest.kt` | **SKIPPED** | Uji interceptor OkHttp belum dieksekusi. |
| `NetworkSecurityConfigTest` | `android/app/src/test/java/.../NetworkSecurityConfigTest.kt` | **SKIPPED** | Uji konfigurasi TLS/Cleartext belum dieksekusi. |
| `AutosaveAndRosterSerializationTest` | `android/app/src/test/java/.../AutosaveAndRosterSerializationTest.kt` | **SKIPPED** | Uji serialisasi DTO belum dieksekusi. |
| `TimeFormatterWitaTest` | `android/app/src/test/java/.../TimeFormatterWitaTest.kt` | **SKIPPED** | Uji parser zona waktu belum dieksekusi. |
| `VerifyIdentityValidationTest` | `android/app/src/test/java/.../VerifyIdentityValidationTest.kt` | **SKIPPED** | Uji validasi identitas siswa belum dieksekusi. |

---

## 7. AUDIT STATUS JOB LAIN PADA CI WORKFLOW RUN `#41799960153`

| Job CI | Tautan Job | Status | Hasil Aktual |
|---|---|:---:|---|
| **Frontend Teacher** | [Job 126473035147](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153/job/126473035147) | **PASS** | Typecheck lulus, Unit Tests lulus, Next.js Production Build sukses. |
| **Backend Unit Tests & Typecheck** | [Job 126473035398](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153/job/126473035398) | **PASS** | Typecheck lulus, 20 test suite (167 test) lulus 100%. |
| **Backend E2E Media Upload** | [Job 126473035552](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153/job/126473035552) | **PASS** | PostgreSQL container, migrasi, dan uji E2E lulus 100%. |
| **Android Build & Unit Tests** | [Job 126473035406](https://github.com/aslamemwa/EduExamm/actions/runs/41799960153/job/126473035406) | **FAIL** | Gagal pada task `:app:compileDebugKotlin` (`SplashScreen.kt:84`). |

---

## 8. AUDIT SEMBILAN SKENARIO `OfflineFirstIntegrationTest.kt`

Audit statis terhadap kode pengujian membuktikan:
1. `test01_localAnswerPersistence`: Menyimpan jawaban via `saveAnswerLocally()`, memeriksa penulisan tabel SQLite, status `LOCAL_ONLY`, sequence `1`, `isSynced == false`. (**VALID**)
2. `test02_appCrashAndRecovery`: Mensimulasikan crash proses (`crashedRepository = null`) dan instansiasi ulang `recoveredRepository` dari SQLite lokal yang sama, membuktikan seluruh jawaban dan status ragu-ragu utuh. (**VALID**)
3. `test03_networkDrop`: Mensimulasikan pemutusan jaringan HTTP, membuktikan kegagalan autosave memicu transisi status `SYNC_FAILED` tanpa menghapus jawaban siswa dari database lokal. (**VALID**)
4. `test04_networkRecovery`: Menguji transisi saat koneksi pulih, menyinkronkan data kotor, dan memeriksa status beralih menjadi `SYNCED` dengan server revision baru. (**VALID**)
5. `test05_concurrentMutationDuringInFlightSync`: Menguji mutasi baru siswa saat sync sedang berjalan (in-flight); membuktikan respons dari revisi lama tidak menimpa status mutasi yang lebih baru. (**VALID**)
6. `test06_submitGuard_rejectsSubmitWhenOfflineOrSyncFails`: Memvalidasi bahwa Submit Guard memblokir submit ketika masih ada data kotor yang belum tersinkronisasi. (**VALID**)
7. `test07_submitGuard_allowsSubmitWithAtomicFallbackAnswers`: Memverifikasi payload fallback atomik yang menyertakan sisa jawaban offline langsung pada transaksi final submit. (**VALID**)
8. `test08_deviceSessionConflict`: Menguji penanganan kode konflik HTTP 409 `DEVICE_SESSION_CONFLICT` dan transisi ke status `CONFLICT`. (**VALID**)
9. `test09_fullOfflineLifecycle`: Menguji siklus komprehensif end-to-end dari menjawab offline, kegagalan sinkronisasi, pemulihan sinyal, sinkronisasi otomatis, hingga submit sukses. (**VALID**)

*Catatan:* Pengujian ini telah terstruktur secara valid, tetapi eksekusi biner resminya tertunda hingga kesalahan kompilasi pada `SplashScreen.kt` diperbaiki.

---

## 9. TEMUAN YANG MEMERLUKAN PERBAIKAN

1. **Bug Kompilasi Android (`SplashScreen.kt:84`):**
   - **File:** `android/app/src/main/java/org/sditalfarih/eduji/ui/screens/splash/SplashScreen.kt` baris 84.
   - **Teks Kode Saat Ini:**
     ```kotlin
     text = state.schoolProfile?.name ?: "SDIT Al-Farih",
     ```
   - **Koreksi yang Diperlukan:**
     ```kotlin
     text = state.schoolProfile?.schoolName ?: "SDIT Al-Farih",
     ```
   - **Kategori:** Pre-existing compilation defect yang menghalangi build dan unit test.

---

## 10. KESIMPULAN & REKOMENDASI TAHAP SELANJUTNYA

| Aspek | Klasifikasi | Keterangan Faktual |
|---|:---:|---|
| **Struktur & Konfigurasi CI** | **PASS** | Runner GitHub Actions berhasil mengunduh Java 17, Gradle 8.5, dan mengeksekusi pipeline Android secara nyata. |
| **Frontend & Backend CI Jobs** | **PASS** | 3 dari 4 job pada workflow CI berhasil 100% tanpa regresi. |
| **Android Build (`assembleDebug`)** | **FAIL** | Terhenti pada task `:app:compileDebugKotlin` karena `SplashScreen.kt:84:45 Unresolved reference: name`. |
| **Android Unit Tests (`testDebugUnitTest`)**| **NOT RUN (SKIPPED)**| Dilewati otomatis oleh runner akibat kegagalan build pada tahap sebelumnya. |

### Rekomendasi Tahap Lanjutan:
1. Mendapatkan persetujuan pengguna untuk melakukan perbaikan satu baris kode pada `SplashScreen.kt:84` (`name` $\rightarrow$ `schoolName`).
2. Melakukan commit perbaikan dan push ke branch `stage4/st4-13-student-android`.
3. Memantau kembali GitHub Actions CI hingga `:app:assembleDebug` dan `:app:testDebugUnitTest` selesai dieksekusi secara nyata.
4. Melaporkan hasil PASS/FAIL aktual dari seluruh test suite Android.

---
*Laporan ini disusun secara faktual berdasarkan bukti eksekusi langsung dari GitHub Actions CI Run #41799960153.*
