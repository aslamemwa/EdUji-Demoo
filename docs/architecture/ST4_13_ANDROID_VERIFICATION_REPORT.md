# LAPORAN VERIFIKASI ANDROID BUILD & TEST — ST4-13
## Dokumen Resmi Audit Hasil Aktual Eksekusi Android Build & Status Unit Tests (Iterasi 4)

- **Repositori:** `aslamemwa/EduExamm`
- **Cabang Git:** `stage4/st4-13-student-android`
- **HEAD Commit:** `46a9347` (`46a93479a9572db0f6144ec3c224213fcce885c3`) — *test(android): add real Room SQLite disk persistence and crash recovery tests for AC-ST4-13-05*
- **Baseline Commit:** `7503eb0`
- **Status Komit Remote:** Up to date dengan `origin/stage4/st4-13-student-android` (16 commit tersimpan dan di-push ke remote branch pengujian).
- **GitHub Actions Run ID Terakhir Tercatat:** `41803122387` (commit `b7e1d5c`)
- **Tautan CI Run:** [https://github.com/aslamemwa/EduExamm/actions/runs/41803122387](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387)
- **Tanggal Audit:** 04 November 2026
- **Status Verifikasi Faktual:**
  - **Android Build (`:app:assembleDebug`):** **PASS (BUILD SUCCESSFUL in 4m 16s)** terverifikasi pada CI Run #41803122387.
  - **Android Unit Tests (`:app:testDebugUnitTest`):** **PENDING VERIFIKASI CI RUNNER (NOT RUN YET ON CI)**.
    - Pada CI Run #41803122387, eksekusi unit test gagal di fase kompilasi (`compileDebugUnitTestKotlin`).
    - Seluruh blocker kompilasi test telah diperbaiki pada commit `7a0f5ee`.
    - Pengujian Room SQLite disk persistence dan crash recovery yang sebenarnya (`RoomDatabaseCrashRecoveryTest.kt`) telah ditambahkan pada commit `46a9347`.
    - Eksekusi biner unit test pada commit `46a9347` belum dijalankan oleh CI runner.

---

## 1. IDENTITAS REPOSITORY, BRANCH, DAN COMMIT

| Parameter | Nilai Aktual |
|---|---|
| **Repositori URL** | `https://github.com/aslamemwa/EduExamm` |
| **Cabang Aktif** | `stage4/st4-13-student-android` |
| **HEAD Commit** | `46a9347` (*test(android): add real Room SQLite disk persistence and crash recovery tests for AC-ST4-13-05*) |
| **Commit Baseline** | `7503eb0` |
| **Daftar 16 Commit Terverifikasi** | 1. `ab6dda6` — Kontrak autosave & redaksi student_id (Tahap 1)<br>2. `602c1a9` — Crash recovery A15 & pemisahan examId vs attemptId (Tahap 2)<br>3. `a01c850` — Composite PK Room & mutasi urutan seq (Tahap 3)<br>4. `0708fb4` — Submit Guard & fallback answers atomik (Tahap 4)<br>5. `b34b355` — Token AES-256 Keystore & status SYNC_FAILED (Tahap 4B)<br>6. `39ca5ae` — Redaksi header log & baseline rate limit (Tahap 5)<br>7. `e8bf9d5` — Migrasi Room MIGRATION_1_2 via table swap (Tahap 6)<br>8. `934d62d` — Network Security Config (HTTPS release vs cleartext debug) (Tahap 7)<br>9. `78dac89` — CI workflow build debug APK & unit tests (Tahap 8)<br>10. `da35ba3` — 9 skenario OfflineFirstIntegrationTest (Tahap 9)<br>11. `31d356e` — Batasan Kiosk & matriks A01–A16 (Tahap 10)<br>12. `5fd48e3` — Penyelarasan rate limit identitas 5/60 detik per SECURITY.md<br>13. `b698a7a` — Resolusi properti SchoolProfileDto di SplashScreen<br>14. `b7e1d5c` — Resolusi JVM platform declaration clash di ApiClient<br>15. `7a0f5ee` — Resolusi 4 error kompilasi unit test Android (typing & coroutines test)<br>16. `46a9347` — Penambahan pengujian Room SQLite disk persistence & crash recovery nyata |

---

## 2. KONDISI WORKING TREE

```text
On branch stage4/st4-13-student-android
Your branch is up to date with 'origin/stage4/st4-13-student-android'.
nothing to commit, working tree clean
```
- **Integritas:** Working tree bersih, seluruh perubahan tersimpan di branch pengujian `stage4/st4-13-student-android`, dan tidak ada penggabungan (*merge*) ke branch utama `main`.

---

## 3. LINGKUNGAN BUILD (JAVA, GRADLE, ANDROID SDK)

### 3.1 Lingkungan Host Lokal (Workstation Windows)
- **Java / JDK:** `BLOCKED` (tidak terpasang pada PATH lingkungan pengguna).
- **Gradle:** `BLOCKED` (tidak terpasang pada PATH lingkungan pengguna).
- **Android SDK:** `BLOCKED` (`ANDROID_HOME` / Android SDK command-line tools tidak terkonfigurasi pada PATH).
- **Konsekuensi:** Kompilasi dan eksekusi lokal `./gradlew` tidak dapat dilakukan di host Windows pengembang; verifikasi eksekusi build dan unit test Android bergantung pada remote GitHub Actions CI runner.

### 3.2 Lingkungan CI Runner (GitHub Actions `ubuntu-latest`)
- **OS Runner:** Ubuntu 22.04 LTS x64
- **Java / JDK:** Temurin Hotspot JDK `17.0.21-9` (`JAVA_HOME` valid) — **PASS**
- **Gradle:** Gradle `8.5-bin` resmi via `gradle/actions/setup-gradle@v3` — **PASS**
- **Android SDK:** Platforms 34, Build-Tools 34 — **PASS**

---

## 4. KRONOLOGI ITERASI EKSEKUSI CI ANDROID (ITERASI 1 HINGGA 4)

### 4.1 Iterasi 1 — Komit `b698a7a`
- **Kendala:** Build APK gagal pada task `:app:compileDebugKotlin`.
- **Penyebab:** Kesalahan pemanggilan properti `SchoolProfileDto.logoUrl` pada `SplashScreen.kt` (properti sebenarnya bernama `logo`).

### 4.2 Iterasi 2 — Komit `b7e1d5c`
- **Kendala:** Build APK sempat tertahan benturan deklarasi JVM (`Platform declaration clash`) antara properti `val apiService` dan fungsi `fun getApiService()` pada `ApiClient.kt`.
- **Penyelesaian:** Properti accessor duplikat dihapus, menyisakan fungsi kanonikal `getApiService()`.

### 4.3 Iterasi 3 — CI Run `#41803122387` (Komit `b7e1d5c`)
- **Android Build (`:app:assembleDebug`):** **PASS (BUILD SUCCESSFUL in 4m 16s)**. Seluruh 37 actionable tasks build APK selesai dengan exit code `0`. Berkas biner APK debug berhasil dibuat.
- **Android Unit Tests (`:app:testDebugUnitTest`):** **FAIL** pada task `:app:compileDebugUnitTestKotlin` (exit code `1`).
  - Terjadi ketidaksesuaian return type Retrofit pada implementasi `FakeEdujiApiService`.
  - Modifier kelas mock adalah `final`, menyebabkan error `This type is final, so it cannot be inherited from`.
  - Library `kotlinx-coroutines-test` belum dideklarasikan di `build.gradle.kts`.

### 4.4 Iterasi 4 — Komit `7a0f5ee` & `46a9347` (Tahap Terkini)
- **Komit `7a0f5ee`:**
  - Mengubah modifier `FakeEdujiApiService` dan `ConfigurableFakeEdujiApiService` menjadi `open class`.
  - Menyelaraskan seluruh generic return type ke `Response<ApiResponse<T>>`.
  - Menambahkan dependensi `org.jetbrains.kotlinx:kotlinx-coroutines-test:1.8.0` pada `libs.versions.toml` dan `android/app/build.gradle.kts`.
- **Komit `46a9347` (Koreksi Pengujian Room SQLite AC-ST4-13-05):**
  - Membuat test suite baru `RoomDatabaseCrashRecoveryTest.kt` menggunakan Robolectric SQLite engine.
  - Menguji penulisan biner SQLite disk fisik, penutupan database (`db.close()`), pembukaan kembali database dengan `Room.databaseBuilder`, dan pemulihan data sesi/attempt/jawaban atomik.
  - Mempertahankan 9 skenario pada `OfflineFirstIntegrationTest.kt`.
- **Status Eksekusi:** **PENDING VERIFIKASI CI RUNNER**. Komit telah di-push ke remote repository, namun eksekusi biner unit test belum dijalankan/dikonfirmasi oleh CI runner.

---

## 5. HASIL EKSEKUSI ANDROID BUILD (`assembleDebug`) — TERVERIFIKASI PASS

- **Job CI:** `Android Build & Unit Tests` ([Job 126483488614](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488614))
- **Perintah Aktual:** `./gradlew :app:assembleDebug`
- **Exit Code:** `0`
- **Hasil:** **BUILD SUCCESSFUL in 4m 16s**
- **Actionable Tasks:** 37 executed (termasuk KSP Room generator, Jetpack Compose compilation, dan packaging APK).

---

## 6. STATUS AKTUAL ANDROID UNIT TESTS (`testDebugUnitTest`)

| Metrik Pengujian | Status Faktual | Catatan Auditor |
|---|:---:|---|
| **Daftar Berkas Test Suite** | 11 berkas di `android/app/src/test/java/org/sditalfarih/eduji/` | Termasuk `RoomDatabaseCrashRecoveryTest.kt` dan `OfflineFirstIntegrationTest.kt`. |
| **Kompilasi Test Suite (`compileDebugUnitTestKotlin`)** | **KODE DIPERBAIKI** | Seluruh 4 blocker kompilasi diperbaiki di commit `7a0f5ee`. Menunggu kompilasi ulang di CI runner. |
| **Jumlah Test Case Terverifikasi PASS di CI** | **0 (NOT RUN YET ON CI)** | Belum dieksekusi oleh JVM runner pada CI run terbaru. |
| **Jumlah Test Case Gagal (Assertion FAIL)** | **0** | Belum ada kegagalan logika assertion. |
| **Klaim Pengujian Room Crash Recovery (`AC-ST4-13-05`)** | **KODE SELESAI, EKSEKUSI PENDING** | Kode pengujian Room disk persistence nyata telah dibuat di `RoomDatabaseCrashRecoveryTest.kt`. Klaim lulus 100% ditahan sampai ada log eksekusi CI. |

---

## 7. AUDIT STATUS SELURUH JOB CI PADA RUN `#41803122387`

| Job CI | Tautan Job | Status | Bukti Faktual |
|---|---|:---:|---|
| **Frontend Teacher** | [Job 126483488213](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488213) | **PASS** | Typecheck lulus, Unit Tests (29/29) lulus, Next.js Production Build sukses. |
| **Backend Unit Tests** | [Job 126483488641](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488641) | **PASS** | 20 test suites (170 test) lulus 100%. |
| **Backend E2E Media** | [Job 126483488976](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488976) | **PASS** | PostgreSQL container, migrasi, dan pengujian E2E (11/11) lulus 100%. |
| **Android Build & Unit Tests** | [Job 126483488614](https://github.com/aslamemwa/EduExamm/actions/runs/41803122387/job/126483488614) | **PARTIAL** | `:app:assembleDebug` **PASS**; `:app:testDebugUnitTest` **FAIL** pada kompilasi test (telah diperbaiki di commit `7a0f5ee` & `46a9347`). |

---

## 8. KESIMPULAN FAKTUAL & BATAS SERAH TERIMA

| Aspek Pengujian | Klasifikasi Status | Dasar Penilaian Faktual |
|---|:---:|---|
| **Kompilasi Aplikasi Android (`:app:assembleDebug`)** | **PASS** | Berhasil 100% (`BUILD SUCCESSFUL in 4m 16s`). APK debug terakit. |
| **Kompilasi Test Suite (`:app:compileDebugUnitTestKotlin`)** | **REMEDIASI KODE SELESAI** | Blocker diperbaiki di commit `7a0f5ee`. Menunggu konfirmasi CI. |
| **Pengujian Persistensi Room SQLite Nyata (`AC-ST4-13-05`)** | **KODE SELESAI, EKSEKUSI PENDING** | Telah diimplementasikan dengan Room & Robolectric SQLite fisik. Menunggu konfirmasi CI. |
| **Eksekusi Logika Unit Test (`:app:testDebugUnitTest`)** | **PENDING CI RUN** | Belum dieksekusi oleh CI runner untuk commit `46a9347`. |

### Rekomendasi Auditor:
Status serah terima tiket **ST4-13** tetap **DITAHAN** dan **TIDAK DIKLAIM 100% SELESAI** sampai GitHub Actions CI runner mengeksekusi job `android-unit` pada commit terbaru dan memvalidasi bahwa seluruh pengujian unit Android lulus dengan exit code `0`.
