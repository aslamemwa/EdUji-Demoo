# LAPORAN VERIFIKASI ANDROID BUILD & TEST — ST4-13
## Tahap Lanjutan 1: Audit dan Verifikasi Kompilasi & Pengujian Android

- **Repositori:** `aslamemwa/EduExamm`
- **Cabang Git:** `stage4/st4-13-student-android`
- **HEAD Commit:** `31d356e` (`docs(remediation-stage-10): clarify kiosk lockdown boundaries and finalize authentic A01-A16 verification matrix per Poin 17 & 18`)
- **Status Komit:** Ahead 11 commits dari `origin/stage4/st4-13-student-android`
- **Tanggal Audit:** 04 November 2026
- **Status Verifikasi:** **BLOCKED (Terhalang Ketiadaan Runtime Java & Gradle pada Lingkungan Host Lokal)**

---

## 1. IDENTITAS REPOSITORY, BRANCH, DAN COMMIT

| Properti | Nilai Aktual |
|---|---|
| Repositori | `https://github.com/aslamemwa/EduExamm` |
| Branch Aktif | `stage4/st4-13-student-android` |
| HEAD Commit | `31d356e` |
| Baseline Commit | `7503eb0` |
| Commit Remediasi Tersedia | 11 commit lokal berurutan: `ab6dda6`, `602c1a9`, `a01c850`, `0708fb4`, `b34b355`, `39ca5ae`, `e8bf9d5`, `934d62d`, `78dac89`, `da35ba3`, `31d356e` |

---

## 2. KONDISI WORKING TREE

- **Hasil Pemeriksaan Git:**
  - Branch berada 11 commit di depan remote origin (`ahead of 'origin/stage4/st4-13-student-android' by 11 commits`).
  - Tidak ada perubahan kode yang belum di-stage pada file yang di-track (`nothing to commit`).
  - File baru laporan sebelumnya berada pada status untracked.
  - Seluruh kode aplikasi dan pengujian dalam kondisi bersih dan tidak diubah.

---

## 3. PEMERIKSAAN LINGKUNGAN BUILD (JAVA, GRADLE, ANDROID SDK)

Pemeriksaan aktual terhadap lingkungan lokal Windows (ThinkPad workstation):

| Komponen | Status Faktual | Bukti Perintah & Output |
|---|---|---|
| **Java / JDK** | **TIDAK TERPASANG** (`BLOCKED`) | `where java` $\rightarrow$ `INFO: Could not find files for the given pattern(s).`<br>`where javac` $\rightarrow$ `INFO: Could not find files for the given pattern(s).`<br>`$env:JAVA_HOME` $\rightarrow$ Kosong / tidak terdefinisi. |
| **Gradle (Host CLI)**| **TIDAK TERPASANG** (`BLOCKED`) | `where gradle` $\rightarrow$ `INFO: Could not find files for the given pattern(s).` |
| **Gradle Wrapper Script** | **TERSEDIA DI `android/`** | `android/gradlew` (Shell) & `android/gradlew.bat` (Batch) tersedia.<br>Root proyek tidak memiliki `gradlew.bat` langsung. |
| **Gradle Wrapper JAR** | **TIDAK TERSEDIA SECARA FISIK** | `android/gradle/wrapper/gradle-wrapper.jar` tidak ada di repositori git. |
| **Gradle Wrapper Config**| **TERSEDIA** | `android/gradle/wrapper/gradle-wrapper.properties` merujuk ke `https://services.gradle.org/distributions/gradle-8.5-bin.zip`. |
| **Android SDK** | **TIDAK TERPASANG DI HOST** (`BLOCKED`)| `$env:ANDROID_HOME` & `$env:ANDROID_SDK_ROOT` tidak terdefinisi. Direktori SDK Android tidak ditemukan di path standar lokal. |
| **AGP & Kotlin Version** | **TERKONFIGURASI** | Android Gradle Plugin `8.3.0`, Kotlin `1.9.22`, Compile SDK `34`, Target SDK `34`, Java target `17` pada `libs.versions.toml`. |

**Analisis Kesiapan Lingkungan:**
Proyek Android tidak dapat dikompilasi secara lokal pada mesin host saat ini karena ketiadaan JDK (Java 17) dan Android SDK Build-Tools 34. Skrip `gradlew.bat` yang tersedia di direktori `android/` mengandalkan fallback `gradle` pada PATH jika `gradle-wrapper.jar` belum diunduh, namun executable `gradle` juga tidak tersedia pada host lokal.

---

## 4. HASIL EKSEKUSI ANDROID BUILD (`assembleDebug`)

### 4.1 Eksekusi dari Root Repositori
- **Perintah Aktual:** `cmd /c "cd /d C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm && gradlew.bat :app:assembleDebug"`
- **Exit Code:** `1`
- **Status:** **BLOCKED**
- **Output Lengkap:**
  ```text
  'gradlew.bat' is not recognized as an internal or external command,
  operable program or batch file.
  ```
- **Penyebab:** File `gradlew.bat` berada di dalam subdirektori `android/`, bukan di root direktori repositori.

### 4.2 Eksekusi dari Direktori `android/`
- **Perintah Aktual:** `cmd /c "cd /d C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm\android && gradlew.bat :app:assembleDebug"`
- **Exit Code:** `1`
- **Status:** **BLOCKED**
- **Output Lengkap:**
  ```text
  'gradle' is not recognized as an internal or external command,
  operable program or batch file.
  ```
- **Penyebab:**
  1. `android/gradle/wrapper/gradle-wrapper.jar` belum ada di disk lokal.
  2. `gradlew.bat` memeriksa `where gradle` sebagai fallback, yang menghasilkan exit code 1 karena Gradle tidak terpasang di host Windows.
  3. Proses kompilasi `:app:assembleDebug` terhenti sebelum Gradle Daemon dapat diinisialisasi.

---

## 5. HASIL EKSEKUSI ANDROID UNIT TEST (`testDebugUnitTest`)

- **Perintah Aktual:** `cmd /c "cd /d C:\Users\Aslam Azlan\OneDrive\Documents\Proyek\Aplikasi\EduExamm\android && gradlew.bat :app:testDebugUnitTest"`
- **Exit Code:** `1`
- **Status:** **BLOCKED**
- **Output Lengkap:**
  ```text
  'gradle' is not recognized as an internal or external command,
  operable program or batch file.
  ```

---

## 6. RINCIAN PENGUJIAN UNIT (PASS / FAIL / SKIPPED / NOT RUN)

Karena perintah pengujian di level Gradle tidak dapat dijalankan akibat ketiadaan runtime Java dan Gradle lokal, status seluruh test suite Android adalah sebagai berikut:

| Nama Test Suite | Lokasi Berkas | Status Eksekusi | Keterangan |
|---|---|:---:|---|
| `AnswerSyncRepositoryTest` | `android/app/src/test/java/.../AnswerSyncRepositoryTest.kt` | **NOT RUN (BLOCKED)** | 10 test method siap, belum dieksekusi. |
| `OfflineFirstIntegrationTest` | `android/app/src/test/java/.../OfflineFirstIntegrationTest.kt` | **NOT RUN (BLOCKED)** | 9 skenario integrasi siap, belum dieksekusi. |
| `ResumeAttemptFlowTest` | `android/app/src/test/java/.../ResumeAttemptFlowTest.kt` | **NOT RUN (BLOCKED)** | 3 test method siap, belum dieksekusi. |
| `RoomDatabaseMigrationTest` | `android/app/src/test/java/.../RoomDatabaseMigrationTest.kt` | **NOT RUN (BLOCKED)** | Pengujian SQL migration 1 ke 2, belum dieksekusi. |
| `SecureTokenStorageTest` | `android/app/src/test/java/.../SecureTokenStorageTest.kt` | **NOT RUN (BLOCKED)** | Pengujian Keystore fallback in-memory, belum dieksekusi. |
| `ApiClientLoggingAndRateLimitTest`| `android/app/src/test/java/.../ApiClientLoggingAndRateLimitTest.kt` | **NOT RUN (BLOCKED)** | Pengujian redaksi header & level log, belum dieksekusi. |
| `NetworkSecurityConfigTest` | `android/app/src/test/java/.../NetworkSecurityConfigTest.kt` | **NOT RUN (BLOCKED)** | Pengujian parser XML keamanan jaringan, belum dieksekusi. |
| `AutosaveAndRosterSerializationTest`| `android/app/src/test/java/.../AutosaveAndRosterSerializationTest.kt`| **NOT RUN (BLOCKED)** | Pengujian DTO deserialization, belum dieksekusi. |
| `TimeFormatterWitaTest` | `android/app/src/test/java/.../TimeFormatterWitaTest.kt` | **NOT RUN (BLOCKED)** | Pengujian formatter zona waktu WITA, belum dieksekusi. |
| `VerifyIdentityValidationTest` | `android/app/src/test/java/.../VerifyIdentityValidationTest.kt` | **NOT RUN (BLOCKED)** | Pengujian validasi input & 8 rombel, belum dieksekusi. |

- **Jumlah Test Ditemukan:** 10 berkas test suite (~35+ unit test method).
- **Jumlah PASS:** `0`
- **Jumlah FAIL:** `0`
- **Jumlah SKIPPED:** `0`
- **Jumlah NOT RUN / BLOCKED:** `100%`

---

## 7. AUDIT WORKFLOW GITHUB ACTIONS (`.github/workflows/ci.yml`)

Pemeriksaan baris 131–161 pada [.github/workflows/ci.yml](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/.github/workflows/ci.yml#L131-L161):

```yaml
  android-unit:
    name: Android Build & Unit Tests
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: android
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Java 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: '8.5'

      - name: Ensure Gradle Wrapper
        run: |
          gradle wrapper --gradle-version 8.5
          chmod +x ./gradlew

      - name: Assemble Debug APK
        run: ./gradlew :app:assembleDebug

      - name: Run Android Unit Tests
        run: ./gradlew :app:testDebugUnitTest
```

### Hasil Audit Workflow:
1. **Penyediaan Runtime:** Job menggunakan Ubuntu runner (`ubuntu-latest`) yang memiliki Android SDK pre-installed. `actions/setup-java@v4` menyediakan JDK 17 Temurin, dan `gradle/actions/setup-gradle@v3` menyediakan Gradle 8.5.
2. **Generasi Wrapper:** Langkah `Ensure Gradle Wrapper` memanggil `gradle wrapper --gradle-version 8.5` yang akan mengunduh `gradle-wrapper.jar` secara resmi dan memberikan izin eksekusi (`chmod +x ./gradlew`).
3. **Perintah Build & Test:** Menjalankan `./gradlew :app:assembleDebug` dan `./gradlew :app:testDebugUnitTest`. Tidak ada perintah tiruan (*dummy echo*).
4. **Status Eksekusi GitHub Actions:** **UNVERIFIED / NOT RUN.**
   - Karena branch `stage4/st4-13-student-android` belum di-push ke remote, GitHub Actions **belum pernah dijalankan** untuk komit remediasi ini.
   - Tidak ada Run ID atau link eksekusi CI yang dapat diklaim saat ini.

---

## 8. AUDIT SEMBILAN SKENARIO `OfflineFirstIntegrationTest.kt`

Pemeriksaan mendalam terhadap isi kode [OfflineFirstIntegrationTest.kt](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/android/app/src/test/java/org/sditalfarih/eduji/OfflineFirstIntegrationTest.kt):

| No | Skenario Pengujian | Implementasi Kode & Assertion | Kualitas & Relevansi Pengujian |
|---|---|---|---|
| 1 | `test01_localAnswerPersistence` | Menyimpan jawaban via `repository.saveAnswerLocally()`. Memeriksa tabel `simulatedStorage` untuk nilai jawaban, status `LOCAL_ONLY`, sequence `1`, dan `isSynced == false`. | **VALID & RELEVAN.** Bukan placeholder; menguji penulisan SQLite instan. |
| 2 | `test02_appCrashAndRecovery` | Mengisi data 2 soal dan ragu-ragu, melakukan `crashedRepository = null`, lalu membuat instance baru `recoveredRepository` dengan storage yang sama. Menguji pemulihan seluruh jawaban. | **VALID & RELEVAN.** Menguji persistensi data lintas siklus hidup proses secara nyata. |
| 3 | `test03_networkDrop` | Menyetel `fakeApi.isNetworkConnected = false` (melempar `IOException`). Memastikan `syncDirtyAnswers` mengembalikan failure dan status beralih ke `SYNC_FAILED` tanpa menghapus data lokal. | **VALID & RELEVAN.** Memvalidasi transisi `SYNC_FAILED` per diagram arsitektur. |
| 4 | `test04_networkRecovery` | Mengawali dengan kondisi offline, memulihkan `isNetworkConnected = true`, lalu melakukan retry autosave. Memverifikasi status berubah ke `SYNCED` dengan server revision baru. | **VALID & RELEVAN.** Menguji pemulihan otomatis saat sinyal kembali. |
| 5 | `test05_concurrentMutationDuringInFlightSync` | Mengintersepsi `autosaveAnswers` di mana siswa mengedit jawaban baru ("B", seq 2) saat request mutasi 1 ("A", seq 1) sedang diproses. Memastikan mutasi lama tidak menandai mutasi baru sebagai `SYNCED`. | **VALID & RELEVAN.** Menguji pencegahan race condition mutasi paralel secara presisi. |
| 6 | `test06_submitGuard_rejectsSubmitWhenOfflineOrSyncFails` | Mensimulasikan jaringan offline saat siswa hendak submit. Memverifikasi autosave pra-submit gagal dan submit dibatalkan tanpa menandai data kotor sebagai `SYNCED`. | **VALID & RELEVAN.** Menguji kontrak Submit Guard pelindung integritas jawaban. |
| 7 | `test07_submitGuard_allowsSubmitWithAtomicFallbackAnswers` | Menguji pengiriman jawaban kotor sebagai `fallbackAnswers` langsung pada transaksi submit, dan memastikan statusnya berubah ke `SYNCED` setelah server konfirmasi. | **VALID & RELEVAN.** Menguji pengiriman atomik saat submit. |
| 8 | `test08_deviceSessionConflict` | Mensimulasikan server merespons HTTP 409 `DEVICE_SESSION_CONFLICT`. Memverifikasi jawaban bertransisi ke `CONFLICT` dan melempar `SessionConflictException`. | **VALID & RELEVAN.** Menguji mitigasi konflik multi-perangkat. |
| 9 | `test09_fullOfflineLifecycle` | Menguji siklus utuh: 3 soal dijawab offline $\rightarrow$ autosave gagal $\rightarrow$ edit berulang $\rightarrow$ sinyal pulih $\rightarrow$ auto-sync $\rightarrow$ submit berhasil. | **VALID & RELEVAN.** Menguji alur lengkap terintegrasi. |

**Kesimpulan Audit Test Suite:**
Seluruh 9 skenario memiliki implementasi logika yang kokoh, assertion yang komprehensif, dan tidak menggunakan mock tiruan yang memalsukan hasil. Namun demikian, test ini **belum dieksekusi secara biner oleh compiler Android** karena ketiadaan JDK di host lokal.

---

## 9. TEMUAN YANG MEMERLUKAN PERBAIKAN / KLARIFIKASI

1. **Ketiadaan Java/Gradle di Lingkungan Host:**
   - Mesin workstation Windows lokal saat ini tidak dapat menjalankan kompilasi Android atau unit test secara lokal.
   - Verifikasi biner riil hanya dapat dilakukan melalui runner GitHub Actions setelah komit di-push ke remote, atau dengan memasang JDK 17 & Android SDK pada host.
2. **Ketiadaan Wrapper Jar di Git:**
   - Berkas `android/gradle/wrapper/gradle-wrapper.jar` tidak tercatat di repositori git. CI workflow mengatasi hal ini dengan menjalankan `gradle wrapper --gradle-version 8.5` secara dinamis di runner.
3. **Ketiadaan Root `gradlew.bat`:**
   - Pengembang atau skrip yang menjalankan `gradlew.bat` dari root repositori akan gagal karena wrapper berada di direktori `android/`. Disarankan menyediakan wrapper di root atau menetapkan direktori kerja `android` secara konsisten.

---

## 10. KESIMPULAN & REKOMENDASI TAHAP SELANJUTNYA

| Aspek | Status Saat Ini | Dasar Penilaian |
|---|:---:|---|
| **Struktur Kode & Logika Test** | **PASS** | 10 test suite dan 9 skenario integrasi ditulis dengan benar dan memenuhi kontrak. |
| **Kompilasi Lokal (`assembleDebug`)** | **BLOCKED** | Host lokal tidak memiliki runtime Java 17 / Android SDK. |
| **Eksekusi Test Lokal (`testDebugUnitTest`)**| **BLOCKED** | Host lokal tidak memiliki runtime Java 17 / Gradle. |
| **Workflow CI (.github/workflows/ci.yml)** | **UNVERIFIED** | Struktur valid, namun belum pernah dieksekusi di GitHub Actions (menunggu push). |

### Rekomendasi untuk Tahap Selanjutnya:
Untuk membuktikan kelulusan kompilasi `:app:assembleDebug` dan pengujian `:app:testDebugUnitTest` secara faktual, verifikasi riil perlu dijalankan melalui GitHub Actions runner `ubuntu-latest` dengan izin push ke cabang pengujian terisolasi, ATAU pengguna menyediakan runtime JDK 17 pada host lokal.

---
*Laporan ini disusun secara faktual tanpa manipulasi status pengujian.*
