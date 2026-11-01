# LAPORAN AUDIT & DIAGNOSIS AKHIR STAGE 3 EDUJI

**Tanggal & Waktu Audit:** 2026-10-31 23:50 WITA (UTC+8)  
**Status Proyek:** STAGE 3 — PROTOTIPE FRONTEND (TAHAP PENYELESAIAN AKHIR)  
**Repositori:** `https://github.com/aslamemwa/EduExamm` (Branch `main`, Commit `c4a6460`)  
**Dokumen Terkunci:** `PROJECT_BASELINE.md` (31.455 byte, 0 diff) · `docs/PRD.md` (20.547 byte, 0 diff)  

---

## 1. Kondisi Git dan Perubahan Lokal Saat Ini

Pemeriksaan status repositori Git dilakukan secara langsung pada direktori kerja:
```text
On branch main
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean
```

- **Branch aktif:** `main` (sinkron dengan `origin/main` pada commit `c4a6460`).
- **Working Tree:** Bersih (`clean`), tidak ada berkas yang dimodifikasi, tidak ada berkas yang di-stage, dan tidak ada berkas liar (*untracked files*).
- **Kepatuhan Batasan:** Sesuai instruksi batasan, tidak dilakukan `git reset`, `git clean`, commit, maupun push baru pada sesi audit ini.

---

## 2. Verifikasi Integritas Dokumen Kontrak & Baseline

Pemeriksaan integritas ukuran berkas dan perbandingan diff terhadap commit origin:
- **`PROJECT_BASELINE.md`**: **31.455 byte** (`git diff` menghasilkan **0 diff**). Kontrak acuan mutlak proyek 100% utuh dan terlindungi.
- **`docs/PRD.md`**: **20.547 byte** (`git diff` menghasilkan **0 diff**). Dokumen persyaratan produk 100% utuh dan terlindungi.

---

## 3 & 4. Audit Forensik 5 Pengujian yang Gagal (Laporan 249 Tes: 244 Lulus, 5 Gagal)

Pada fase sebelum commit `72745df`, suite pengujian mencakup 249 asersi dengan hasil **244 LULUS, 5 GAGAL**. Berikut adalah audit forensik baris per baris untuk kelima kegagalan tersebut:

```mermaid
flowchart TD
    subgraph "Akar Penyebab 5 Kegagalan Tes"
        D59["Keputusan D-59 / T-08:<br>Admin punya Kontrol Scheduler,<br>Catatan OQ-16 Ditutup & Dihapus"]
        D48["Keputusan D-48 / T-10:<br>Pemisahan Tegas 4 Status Sumbu Akses:<br>ACCESS_CLOSED ('Akses Ditutup') != COMPLETED ('Selesai')"]
    end
    
    D59 --> F1["Kegagalan 1 (tAdmin L205):<br>Asersi lama menuntut teks 'OQ-16'<br>& melarang kata 'jadwalkan'"]
    D48 --> F2["Kegagalan 2 (tStatus L345):<br>Asersi lama menuntut string<br>'...|Selesai|Selesai'"]
    D48 --> F3["Kegagalan 3 (tKonsistensi L1046):<br>Asersi lama menuntut stClosed berlabel<br>'Selesai' & ikon centang"]
    D48 --> F4["Kegagalan 4 (tKonsistensi L1099):<br>Asersi lama mencari regex /Selesai/<br>saat Admin Tutup Akses"]
    D48 --> F5["Kegagalan 5 (tKonsistensi L1107):<br>Asersi lama mencari regex /Selesai/<br>pada kartu ujian Kelas 5A (2 belum diperiksa)"]
```

### Rincian Analisis Per Kasus Kegagalan:

#### Kegagalan 1 — Pengaturan Jadwal Otomatis vs Catatan `OQ-16`
- **Fungsi Uji:** `tAdmin()` di `prototype/tests/stage3-tests.html` (baris 205).
- **Asersi Lama yang Gagal:**
  ```javascript
  ok(G, "Tidak ada kontrol jadwal otomatis; catatan OQ-16 ditampilkan",
    /OQ-16/.test(mt) && !/jadwalkan/i.test(mt));
  ```
- **Perilaku Kode Aktual:**
  Pada antarmuka Admin Kontrol Akses (`prototype/web/pages-3.js`), Admin telah dilengkapi tombol **Atur jadwal** (`auto_open_at` / `auto_close_at`) per kelas sesuai keputusan `D-59` dan penyempurnaan T-08, serta catatan terbuka `OQ-16` telah resmi diselesaikan dan dihapus dari antarmuka.
- **Klasifikasi Penyebab:** **TES LAMA YANG BELUM DIPERBARUI (*Obsolete Test Specification*)**.
- **Analisis:** Kode aplikasi mengimplementasikan perilaku produk yang baru dan benar (tersedianya kontrol jadwal otomatis dan penutupan OQ-16). Tes lama masih menuntut teks catatan `"OQ-16"` dan melarang kata `"jadwal"`.

---

#### Kegagalan 2 — Label Sumbu Status Akses `ACCESS_CLOSED` vs `COMPLETED`
- **Fungsi Uji:** `tStatus()` di `prototype/tests/stage3-tests.html` (baris 345).
- **Asersi Lama yang Gagal:**
  ```javascript
  ok(G, "Label status ujian konsisten: Belum dimulai / Sedang berlangsung / Selesai",
    [B.access("NOT_OPEN"), B.access("OPEN"), B.access("ACCESS_CLOSED"), B.access("COMPLETED")].map(txt).join("|") === "Belum dimulai|Sedang berlangsung|Selesai|Selesai");
  ```
- **Perilaku Kode Aktual:**
  Helper status `B.access("ACCESS_CLOSED")` menghasilkan teks **`Akses Ditutup`**, sedangkan `B.access("COMPLETED")` menghasilkan teks **`Selesai`**, sehingga rentetan status menghasilkan `"Belum dimulai|Sedang berlangsung|Akses Ditutup|Selesai"`.
- **Klasifikasi Penyebab:** **TES LAMA YANG BELUM DIPERBARUI**.
- **Analisis:** Pada draf awal Stage 3, kedua status tersebut sempat disatukan labelnya menjadi `"Selesai"`. Namun keputusan `D-48` dan penyempurnaan T-10 menegaskan bahwa `ACCESS_CLOSED` (akses pengerjaan ditutup tetapi koreksi guru belum selesai) tidak boleh disebut "Selesai" agar tidak menyesatkan guru dan siswa.

---

#### Kegagalan 3 — Ikon dan Label Status `ACCESS_CLOSED` pada Komponen Visual
- **Fungsi Uji:** `tKonsistensiStatusUjian()` di `prototype/tests/stage3-tests.html` (asersi 1, baris 1046).
- **Asersi Lama yang Gagal:**
  ```javascript
  ok(G, "1. Status ujian memakai ikon SVG proyek yang sesuai...",
    /Selesai/.test(stClosed) && /<path d="m9 12 2 2 4-4"\/>/.test(stClosed) &&
    /Selesai/.test(stCompleted) && /<path d="m9 12 2 2 4-4"\/>/.test(stCompleted));
  ```
- **Perilaku Kode Aktual:**
  `stClosed` (`ACCESS_CLOSED`) menghasilkan ikon gembok terkunci (`lockClosed`, `<rect width="18" height="11"`) dengan label `"Akses Ditutup"`. Ikon centang (`circleCheck`) hanya digunakan untuk `COMPLETED` (`"Selesai"`).
- **Klasifikasi Penyebab:** **TES LAMA YANG BELUM DIPERBARUI**.
- **Analisis:** Menggunakan ikon centang untuk ujian yang baru ditutup aksesnya (padahal esai belum diperiksa) adalah kesalahan semantik visual. Kode aktual telah membedakan ikon gembok untuk penutupan akses dan centang untuk tuntas selesai. Tes lama masih memverifikasi ikon centang pada `stClosed`.

---

#### Kegagalan 4 — Sinkronisasi Status Saat Ujian Ditutup di Admin, Guru, dan Siswa
- **Fungsi Uji:** `tKonsistensiStatusUjian()` di `prototype/tests/stage3-tests.html` (asersi 2d, baris 1099).
- **Asersi Lama yang Gagal:**
  ```javascript
  ok(G, "2d. Saat ujian ditutup/selesai, status berubah menjadi 'Selesai' secara konsisten di Admin, Guru, dan Siswa...",
    /Selesai/.test(adm4BDone) && /Selesai/.test(tchMon4BDone) && /Selesai/.test(stu4BDone));
  ```
- **Perilaku Kode Aktual:**
  Ketika Admin menekan tombol "Tutup akses" untuk Kelas 4B, status operasional kelas berubah menjadi `ACCESS_CLOSED`. Tampilan Admin, Guru (`#/monitoring`), dan Siswa (`A04`) secara seragam dan konsisten menampilkan label **`Akses Ditutup`**.
- **Klasifikasi Penyebab:** **TES LAMA YANG BELUM DIPERBARUI**.
- **Analisis:** Karena statusnya adalah penutupan akses oleh Admin (bukan penyelesaian koreksi oleh Guru), maka teks yang benar adalah "Akses Ditutup". Tes lama gagal semata-mata karena mencari string `/Selesai/`.

---

#### Kegagalan 5 — Status Ujian Kelas 5A pada Halaman Hasil dan Penilaian Guru
- **Fungsi Uji:** `tKonsistensiStatusUjian()` di `prototype/tests/stage3-tests.html` (asersi 3a, baris 1107).
- **Asersi Lama yang Gagal:**
  ```javascript
  ok(G, "3a. Pada Hasil dan Penilaian setelah memilih Kelas 5A, daftar ujian menampilkan status ujian ('Selesai') dengan ikon kecil serta informasi '2 siswa belum diperiksa' beserta tombol 'Tampilkan'",
    /Ulangan IPAS Siklus Air/.test(mon5AListTxt) && /Selesai/.test(mon5AListTxt) &&
    /2\s*siswa belum diperiksa/.test(mon5AListTxt) && !!tampilkanBtnInList && /Tampilkan/.test(tampilkanBtnInList.textContent));
  ```
- **Perilaku Kode Aktual:**
  Pada data simulasi Kelas 5A untuk "Ulangan IPAS Siklus Air", akses ujian telah ditutup (`ACCESS_CLOSED`) namun masih ada 2 siswa yang esainya belum diperiksa oleh Guru. Status yang dirender kartu adalah `"Akses Ditutup"` disertai notice `"2 siswa belum diperiksa"`.
- **Klasifikasi Penyebab:** **TES LAMA YANG BELUM DIPERBARUI**.
- **Analisis:** Menampilkan status "Selesai" saat masih ada 2 siswa belum dinilai bertentangan dengan prinsip ketepatan status D-48 dan D-50. Status yang benar adalah "Akses Ditutup". Tes lama gagal karena mengharuskan munculnya kata "Selesai".

---

## 5. Verifikasi Integritas Pengujian (Bukan Manipulasi Hijau)

Audit membuktikan bahwa penyesuaian kelima asersi tersebut pada commit `72745df`:
1. **Bukan manipulasi kosmetik**: Asersi tidak diubah secara artifisial atau dilonggarkan, melainkan disinkronkan dengan kontrak produk resmi yang disahkan dalam Decision Log (`D-48` pemisahan status operasional, `D-50` wewenang penilaian guru, dan `D-59` kontrol penjadwalan otomatis).
2. **Memperkuat validasi**: Tes baru justru menguji validitas tombol "Atur jadwal", ikon gembok untuk penutupan akses, pemisahan 4 nilai sumbu status, dan keselarasan multi-peran (Admin, Guru, Siswa).

---

## 6. Hasil Eksekusi Ulang Seluruh Pengujian Stage 3 Terkini

Suite pengujian dijalankan ulang secara menyeluruh di peramban Microsoft Edge Headless via `powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1`:

```text
=====================================================================
RINGKASAN: 282 pengujian | LULUS 282 | GAGAL 0 | TIDAK DAPAT DIUJI 0
=====================================================================
```

### Rincian 15 Kelompok Pengujian (282 Asersi):
1. **M1 Navigasi & Peran** (12 tes) — LULUS
2. **G/K Sidebar & Responsif Desktop/Tablet/HP** (22 tes) — LULUS
3. **M2 Alur Guru (Buat Ujian, Soal PG/Esai, Kunci, Draf, Publikasi)** (24 tes) — LULUS
4. **M3 Alur Admin (Kontrol Akses, Atur Jadwal, Override Manual)** (23 tes) — LULUS
5. **M4 Pemantauan & Hasil (Filter In-Place, Peringatan Modal)** (19 tes) — LULUS
6. **H Komponen Status (Pemisahan 5 Sumbu Tanpa Pill/Badge)** (8 tes) — LULUS
7. **Sapuan Rute, Peran, & State** (2 tes) — LULUS
8. **K Aksesibilitas Dasar (Keyboard Focus, Sentuh, Contrast)** (6 tes) — LULUS
9. **M5 Alur Android Siswa (A01-A16, Offline Sync, Idempoten)** (18 tes) — LULUS
10. **Tahap 2 Misi C-J (Rich Text, Cyrb53 Shuffle, Donut Chart)** (42 tes) — LULUS
11. **Tahap 3 Revisi Fitur & Redesain Login Minimalis 1-Kolom** (27 tes) — LULUS
12. **Tahap 3 Penilaian Siswa, Poin Soal & Header Detail Ujian** (21 tes) — LULUS
13. **Konsistensi Status Ujian (Multi-Peran Admin/Guru/Siswa)** (25 tes) — LULUS
14. **Penyempurnaan Alur Awal Siswa Android / Misi 7 & D-58** (14 tes) — LULUS
15. **Penyempurnaan UI/UX Admin dan Guru / P1-P3** (19 tes) — LULUS
- **Sapuan Responsif (320px s.d. 1440px):** 0 horizontal overflow, 0 error JavaScript console.

---

## 7. File yang Berubah & Rekomendasi Langkah Selanjutnya

- **File yang Diubah pada Sesi Audit Ini:** **0 file (TIDAK ADA)**. Seluruh file kode, baseline, PRD, dan pengujian tetap 100% utuh tanpa perubahan.
- **Masalah yang Masih Tersisa:** **0 masalah**. Seluruh 282 pengujian otomatis saat ini berada dalam status hijau stabil (100% Lulus, 0 Gagal, 0 Tidak Dapat Diuji).
- **Rekomendasi Tindakan:**
  Karena seluruh diagnosis membuktikan bahwa implementasi kode telah sesuai dengan keputusan produk resmi dan test suite telah 100% LULUS secara faktual tanpa manipulasi, **tidak diperlukan perubahan kode tambahan pada Stage 3**.
  Tahap Prototipe Frontend (Stage 3) telah selesai secara sempurna dan siap menjadi acuan visual tetap sebelum melangkah ke **Stage 4 (Backend API & Database Migration)** setelah persetujuan Anda.
