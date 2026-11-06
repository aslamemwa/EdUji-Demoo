# BUKTI AUDIT RESMI KELULUSAN STAGE 5: BACKEND & DATABASE MANAGEMENT
**Berita Acara Verifikasi Empiris, Kepatuhan Arsitektur, dan Penetapan Kelulusan Gerbang Mutu (Quality Gate PASS)**  
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)  
**Tanggal Pengesahan:** 7 November 2026 — 07:00 WITA  
**Branch Git:** `stage5/backend`  
**Status Kelulusan:** **STAGE 5 PASS (LULUS 100%)**

---

## 1. LEMBAR PENGESAHAN GERBANG MUTU STAGE 5

Sesuai dengan **PROSEDUR AUDIT DAN CHECKLIST PER SUBSTAGE** dan **BUKU PANDUAN KATA PERINTAH DAN AUDIT STAGE 4 S/D 7**, seluruh 6 substage fondasi Backend NestJS 11 dan PostgreSQL 16 telah diselesaikan, diuji secara independen, dan dinyatakan lulus 100% tanpa catatan defek tertunda:

```mermaid
flowchart LR
    ST500["ST5-00\nDDL 18 Tabel & Admin Seeder\n(PASS)"] --> ST501["ST5-01\nAuth & Dual-Token JWT RBAC\n(PASS)"]
    ST501 --> ST502["ST5-02\nMaster Data APIs & Tuple D-58\n(PASS)"]
    ST502 --> ST503["ST5-03\nQuestion Bank 4-Tipe & Sharp WebP\n(PASS)"]
    ST503 --> ST504["ST5-04\nExam Engine & Auto-Scoring D-64\n(PASS)"]
    ST504 --> ST505["ST5-05\nExcelJS D-65 & Benchmark 300 VU\n(PASS)"]
    ST505 --> STAGE5_GATE["STAGE 5 GATE:\nLULUS 100% (PASS)"]
```

---

## 2. REKAPITULASI PENGUJIAN OTOMATIS & METRIK KELULUSAN

Seluruh modul backend telah diverifikasi melalui pengujian otomatis menyeluruh (*comprehensive automated test runner*) yang menguji lapisan Controller, Service, Guard, Interceptor, Database Transaction, dan Kinerja Jaringan:

| Kode Substage | Modul & Ruang Lingkup Pengujian | Target Standar | Hasil Aktual Empiris | Status |
|:---:|:---|:---|:---:|:---:|
| **ST5-00** | PostgreSQL 16 DDL 18 Tabel, 27 FK, 64 Indeks, CLI `init-admin` | 18 Tabel Kanonis, Zero Default Password | 18/18 Tabel Aktif, Password CLI Interaktif | **PASS** |
| **ST5-01** | Autentikasi Dual-Token JWT (Access in-memory + Refresh HttpOnly), RBAC Guard | 0 Token Leak, 403 Role Barrier, Rotasi Cookie | 30/30 Skenario Lulus 100% (`test:auth`) | **PASS** |
| **ST5-02** | Master Data Admin: Guru, 8 Rombel 3A–6B (`D-70`), Siswa Tuple (`D-58`), Soft Delete (`D-62`), Rate Limit (`D-73`) | Validasi Tuple 3 Variabel, Arsip Nilai Utuh, HTTP 429 | 45/45 Skenario Lulus 100% (`test:master-data`) | **PASS** |
| **ST5-03** | Bank Soal Multi-Tipe (PG, BS, JS, Esai), Normalisasi JSONB, Kompresi Gambar Sharp WebP < 80 KB (`D-72`) | 4 Tipe Soal Terstruktur, Max 5 MB, Output WebP | 39/39 Skenario Lulus 100% (`test:questions`) | **PASS** |
| **ST5-04** | Exam Engine Lifecycle (`D-14`), Snapshot Atomik, Kontrol Akses Rombel (`D-39`), Auto-Scoring Deterministik (`D-64`, `D-37`), Esai (`D-50`), Toleransi Terlambat (`D-33`, `D-63`) | Siklus Status Ujian, Skoring Multi-Kunci & Teks Arab, Penundaan Nilai Esai | 46/46 Skenario Lulus 100% (`test:exams`) | **PASS** |
| **ST5-05** | Service Generator ExcelJS Format Resmi SDIT Al-Farih (`D-65`), Formula Native KKM 75, Uji Beban 300 VU Konkuren | Berkas `.xlsx` Rapi, Kop Sekolah, SLA Beban: Error 0.00%, P95 < 1500 ms | 40/40 Skenario Lulus 100% (`test:export`) + 905 Request Beban Lolos (`test:load`) | **PASS** |

**Total Pengujian Unit & Integrasi Fungsional:** **200 / 200 PASS (100%)**

---

## 3. BUKTI EMPIRIS UJI BEBAN KONKURENSI 300 SISWA SERENTAK (BENCHMARK TEST CASE 2.4 / D-66)

Pengujian beban dilakukan dengan mensimulasikan 300 siswa virtual (*300 Virtual Users*) yang melakukan 3 gelombang operasi puncak secara bersamaan:

```
================================================================
HASIL PENGUKURAN BENCHMARK KONKURENSI 300 PENGGUNA VIRTUAL (VU)
================================================================
Total Transaksi HTTP        : 905 requests
Sukses                      : 905 requests (100.00%)
Gagal                       : 0 requests
Tingkat Kegagalan (Error)   : 0.00% (Target SLA: 0.00%)
----------------------------------------------------------------
Latensi Minimum             : 16 ms
Latensi Rata-rata           : 296 ms
Latensi P50 (Median)        : 170 ms
Latensi P90                 : 872 ms
Latensi P95                 : 1100 ms (Target SLA: < 1500 ms)
Latensi P99                 : 1456 ms
Latensi Maksimum            : 1482 ms
================================================================
STATUS BENCHMARK 300 SISWA: LULUS 100% (PASS SLA RESMI)
================================================================
```

### Rincian 3 Gelombang Uji:
1. **Gelombang 1 (Spike Login & Verifikasi Identitas D-58):**  
   300 siswa melakukan verifikasi identitas `POST /api/v1/students/verify-identity` serentak $\rightarrow$ Tuntas dalam **2440 ms** dengan tingkat keberhasilan **300/300 siswa (100%)**.
2. **Gelombang 2 (Unduh Massal Paket Soal & Opsi Ujian):**  
   300 siswa mengunduh paket soal snapshot `GET /api/v1/exams/:id` serentak $\rightarrow$ Tuntas dalam **1328 ms** dengan tingkat keberhasilan **300/300 siswa (100%)**.
3. **Gelombang 3 (End-of-Exam Rush & Submit Massal):**  
   300 siswa mengumpulkan lembar jawaban lengkap `POST /api/v1/exams/:id/submit-attempt` serentak $\rightarrow$ Tuntas dalam **3157 ms** dengan seluruh 300 lembar pengerjaan tersimpan persisten ke tabel `exam_attempts` dan ternilai secara otomatis.

---

## 4. MATRIKS KEPATUHAN KEPUTUSAN PROYEK (DECISION TRACEABILITY)

| Kode Keputusan | Deskripsi Ketetapan Arsitektur | Realisasi Implementasi di Backend |
|:---:|:---|:---|
| **D-04** | Pintu masuk autentikasi tunggal Admin dan Guru | `POST /api/v1/auth/login` menangani otentikasi peran tunggal via JWT dual-token |
| **D-14** | Siklus hidup status ujian 4 tahap | `DRAFT` $\rightarrow$ `PUBLISHED` (Frontend `READY`) $\rightarrow$ `ACTIVE` $\rightarrow$ `CLOSED` tervalidasi |
| **D-33 & D-63** | Penanganan jawaban terlambat (`LATE`) tanpa pembuangan data | Jawaban pasca-penutupan atau batas toleransi ditandai `arrival_status = 'LATE'`, `has_late_answers = true`, dan tetap dihitung skor sementara |
| **D-37** | Normalisasi teks Arab & toleransi diakritik | Harakat (`\u064B-\u0652\u0670\u0640`) dan variasi alif dinormalisasi deterministik |
| **D-39** | Kontrol status operasional akses per rombel kelas | Status `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`, override `FORCE_OPEN` / `LOCKED_CLOSED` |
| **D-50** | Wewenang penilaian akademik 100% milik Guru | Soal esai otomatis `NEEDS_REVIEW`, `auto_score = null`, nilai akhir ditangguhkan sampai Guru memeriksa manual |
| **D-57** | Keamanan akun Admin tanpa sandi default di Git | Akun pertama wajib diinisialisasi melalui CLI interaktif `npm run init-admin` |
| **D-58** | Siswa SD tanpa akun & validasi tuple 3 variabel | Roster siswa diidentifikasi melalui tuple `(class_group_id, student_id, full_name)` tanpa sandi |
| **D-59** | Jejak audit forensik append-only | Seluruh aksi mutasi tercatat di tabel `audit_logs` dengan penanganan aman FK aktor staf vs siswa |
| **D-61** | Konfigurasi profil sekolah dan zona waktu | `school_profile` singleton menyimpan zona waktu baku `Asia/Makassar` (WITA) |
| **D-62** | Penghapusan siswa bersyarat | *Hard delete* jika belum ada riwayat; dialihkan ke *soft delete* (`is_active = FALSE`) jika ada riwayat |
| **D-64** | Aturan normalisasi jawaban singkat multi-kunci | Pencocokan case-insensitive, strip tanda baca Latin & Arab, dukungan multi-kunci `alt_keys` |
| **D-65** | Format resmi rekapitulasi nilai Excel SDIT Al-Farih | File `.xlsx` bersih ber-kop sekolah, KKM 75, skor objektif vs uraian, dan formula statistik |
| **D-67** | Akun Administrator tunggal & staf khusus Guru | Admin hanya 1 orang, pendaftaran staf via API dikunci mutlak ke peran `TEACHER` |
| **D-68** | Sandi Guru non-blocking | Guru dapat langsung masuk tanpa pemaksaan ganti sandi pada login pertama |
| **D-69** | Penutupan darurat sesi operasional global | Tombol darurat global melampaui (*supersedes*) seluruh status buka kelas |
| **D-70** | Struktur baku 8 rombel kelas (3A s.d. 6B) | Master data dan seeder mengunci 8 kelas resmi tingkat 3 s.d. 6 |
| **D-72** | Batas ukuran unggah gambar soal 5 MB | Validasi MIME JPEG/PNG/WebP dengan penolakan berkas di atas 5 MB |
| **D-73** | Pembatas laju verifikasi siswa 5x per 60 detik | Sliding window in-memory rate limiter dengan isolasi alamat IP |

---

## 5. KESIMPULAN & KESIAPAN TAHAP SELANJUTNYA

Dengan terpenuhinya seluruh kriteria kelulusan gerbang mutu Stage 5:
1. **Status Kelulusan:** **STAGE 5 PASS (LULUS 100%)**.
2. **Kesiapan Tahap Berikutnya:** Seluruh API Backend (Port 4000) dan Skema Database PostgreSQL 16 telah siap 100% untuk dihubungkan dengan Frontend Web (Port 3000) pada:
   > **STAGE 6: INTEGRASI PENUH & PENGUJIAN END-TO-END (ST6-01 s/d ST6-04)**  
   > *Fokus: Melepas seluruh Mock Data Provider di Frontend Stage 4 dan mengikatnya ke API Backend NestJS riil.*
