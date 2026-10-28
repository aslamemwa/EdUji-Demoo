# LAPORAN REVISI TERBATAS STAGE 3 — PEMERIKSAAN JAWABAN ISIAN DAN ESAI DI PANEL DETAIL SISWA
**Proyek EduExam / EdUji — Tahap 3 (Frontend Prototipe)**

- **Waktu Penyelesaian:** 2026-10-27 21:26 WITA (UTC+8)
- **Status Tahap:** **Stage 3 — Revisi dan Penyempurnaan Frontend Prototipe** *(Stage 4 / Backend belum dimulai)*
- **Dokumen Acuan Terkunci:**
  - [`PROJECT_BASELINE.md`](../PROJECT_BASELINE.md): **31.455 byte (0 diff — 100% utuh)**
  - [`docs/PRD.md`](PRD.md): **19.190 byte (0 diff — 100% utuh)**
- **Hasil Pengujian Otomatis Browser:** **228 Pengujian | 228 LULUS | 0 GAGAL | 0 TIDAK DAPAT DIUJI** (0 JavaScript Error)

---

## 1. Ringkasan Perubahan

Sesuai instruksi revisi terarah Stage 3, seluruh perubahan berfokus pada alur pemeriksaan jawaban ketikan siswa (isian singkat dan esai) di dalam Panel Detail Siswa tanpa memperluas ruang lingkup:

### A. Pembedaan Tipe Soal yang Tepat
EduExam mendukung 4 tipe soal:
1. **Pilihan Ganda (PG):** Dinilai otomatis oleh sistem berdasarkan kunci jawaban pilihan (A–E).
2. **Benar/Salah (BS):** Dinilai otomatis oleh sistem berdasarkan kunci Benar atau Salah.
3. **Isian Singkat (JS):** Siswa mengetik jawabannya sendiri. Jika tidak cocok persis (misal terdapat kata tambahan atau salah ketik), sistem tidak langsung menyalahkan melainkan memasukkannya ke status `Perlu diperiksa`.
4. **Esai / Uraian (ES):** Siswa mengetik jawaban uraian sendiri, dilengkapi pedoman penilaian guru (*scoring guide*), dan wajib diperiksa langsung oleh guru.

### B. Pemeriksaan Berurutan pada Soal 11–15 di Panel Detail Siswa
1. **Penataan Soal Contoh Ujian IPAS (e2):**
   - Soal 1 s.d. 10: Soal objektif (PG & Benar/Salah, 5 poin tiap soal = 50 poin).
   - **Soal 11 s.d. 15:** Dikonfigurasi penuh sebagai **soal ketikan (isian singkat & esai)** (10 poin tiap soal = 50 poin):
     - **Soal 11 (Isian singkat, 10 poin):** Kunci "Kondensasi", jawaban siswa: "kondensasi awan".
     - **Soal 12 (Isian singkat, 10 poin):** Kunci "Evaporasi", jawaban siswa: "penguapan air (evaporasi)".
     - **Soal 13 (Esai, 10 poin):** Pedoman penilaian kelangsungan ekosistem & air bersih, jawaban uraian lengkap siswa.
     - **Soal 14 (Isian singkat, 10 poin):** Kunci "Presipitasi", jawaban siswa: "presipitasi hujan".
     - **Soal 15 (Esai, 10 poin):** Pedoman penilaian 3 tahap siklus air, jawaban uraian runtut siswa.
   - Total soal: **15 soal = 100 poin**.
2. **Kontrol Pemeriksaan Lengkap pada Setiap Soal Ketikan (11–15):**
   - **Penilaian Langsung (Biner):** Tombol cepat **`✓ Benar (10 poin)`** (memberikan nilai penuh seketika) dan **`✕ Salah (0 poin)`** (memberikan nilai 0 seketika).
   - **Input Nilai Sebagian / Parsial:** Input angka `0–10` yang divalidasi tidak boleh melebihi poin maksimum soal + tombol **`Simpan pemeriksaan`**.
   - **Status Dinamis:** Awalnya berstatus **`Perlu diperiksa`** (warna oranye), berubah seketika menjadi **`Dinilai guru`** / `✓ Hasil tersimpan (X / 10 poin)` setelah guru menetapkan nilai.
   - **Perhitungan Otomatis Nilai Sementara:**
     - Nilai sementara terhitung secara dinamis di header panel (`Nilai sementara: X / 100`) dan keterangan sisa `Belum diperiksa: X soal`.
     - Ketika semua soal (11–15) telah dinilai, status otomatis menjadi `✓ Semua soal sudah dinilai (Selesai dinilai)` dan nilai akhir siswa ditetapkan.
   - **Tanpa AI:** Seluruh keputusan penilaian berada di tangan guru tanpa intervensi AI.
   - **Tidak Menutup Paksa:** Guru dapat menilai satu per satu soal tanpa panel tertutup otomatis, dan posisi scroll tetap terjaga.
   - **Sinkronisasi Otomatis:** Saat panel ditutup (`✕ Tutup` atau tombol `Escape`), baris tabel siswa di halaman utama `#/monitoring` langsung terbarui secara sinkron.

---

## 2. Daftar File yang Diubah

| No | Path Berkas | Perubahan yang Dilakukan |
|---|---|---|
| 1 | [`prototype/web/pages-3.js`](../prototype/web/pages-3.js) | Restrukturisasi `mkE2Qs()` sehingga soal 11–15 merupakan soal isian singkat & esai, kontrol `A.quickGradeStuQ` & `A.saveStuQScore` dengan label tombol `Simpan pemeriksaan`, badge `Perlu diperiksa` / `Dinilai guru`, dan data contoh jawaban siswa di `PART["e2|5A"]` & `getStuDetail`. |
| 2 | [`prototype/web/pages-2.js`](../prototype/web/pages-2.js) | Penyesuaian `defaultGradingItems()` dan `initGradingState()` agar tersinkronisasi sempurna dengan soal 11–15 untuk Siswa Contoh D, G, dan H. |
| 3 | [`prototype/assets/web.css`](../prototype/assets/web.css) | Styling tombol penilaian langsung `.stu-btn-correct`, `.stu-btn-wrong`, wadah `.stu-grade-quick`, input nilai sebagian `.stu-grade-custom`, serta tampilan kartu responsif. |
| 4 | [`prototype/tests/stage3-tests.html`](../prototype/tests/stage3-tests.html) | Asersi pengujian otomatis untuk memastikan seluruh soal 11–15 memiliki kontrol pemeriksaan lengkap (Benar, Salah, input sebagian, Simpan pemeriksaan), validasi batas nilai, dan pembaruan nilai sementara seketika. |
| 5 | [`docs/STAGE_3_REVISION_GRADING_PANEL_REPORT.md`](STAGE_3_REVISION_GRADING_PANEL_REPORT.md) | Dokumen laporan teknis implementasi revisi. |
| 6 | [`docs/AI_WORKLOG.md`](AI_WORKLOG.md) | Log kronologis pekerjaan sesi ini. |
| 7 | [`docs/AI_PROJECT_STATE.md`](AI_PROJECT_STATE.md) | Memori status proyek Stage 3 dengan metrik 228 pengujian. |
| 8 | [`docs/AI_HANDOFF_CURRENT_STATE.md`](AI_HANDOFF_CURRENT_STATE.md) | Panduan serah terima status terkini. |

---

## 3. Status Fitur Faktual

### A. Selesai Penuh (`TERVERIFIKASI`)
- [x] Input `Poin` per soal pada editor pembuatan ujian dan bank soal.
- [x] Pengaturan `Wajib diisi` per soal dan validasi blokir kirim siswa di Android.
- [x] Penataan header detail ujian (ikon status + mata pelajaran di baris khusus, tanpa `"Sedang dibuka"`).
- [x] Tiga tab operasional ujian (`Sedang mengerjakan`, `Sudah mengirim`, `Nilai dan hasil`) konsisten di kelas 3A–6B.
- [x] Panel Detail Siswa overlay (~85% desktop, responsif HP) dengan backdrop blur.
- [x] Header panel menampilkan `Nama siswa`, `Ujian`, `Kelas`, `Nilai sementara`, dan `Belum diperiksa: X soal`.
- [x] Tampilan soal berurutan (1 s.d. N) dengan indikator hijau/merah pada soal objektif.
- [x] Tombol cepat biner **`Benar`** dan **`Salah`** untuk seluruh soal isian ketikan (isian singkat & esai).
- [x] Input nilai sebagian (`0..maxPts`) + tombol **`Simpan nilai`** untuk seluruh soal isian ketikan.
- [x] Perhitungan otomatis `Nilai sementara` dan pembaruan instan saat nilai disimpan.
- [x] Penutupan panel via tombol `✕ Tutup` atau `Escape` mempertahankan posisi scroll guru.

### B. Fitur Parsial / Dibatasi Sesuai Batasan Stage 3
- Data pengerjaan siswa dan nilai manual disimpan di memori peramban (*in-memory prototype state*) selama sesi pengujian berlangsung; penyimpanan persisten antar sesi ke database PostgreSQL adalah ruang lingkup Stage 4/5.

### C. Terhambat / Masalah
- *Tidak ada hambatan teknis yang tersisa. Seluruh 228 pengujian lulus 100%.*

### D. Belum Dapat Diverifikasi di Lingkungan Nyata
- Penilaian oleh guru nyata pada perangkat tablet/laptop fisik di sekolah SDIT Al-Farih (menunggu review pemilik produk).

---

## 4. Bukti Pengujian Aktual

Pengujian otomatis dijalankan menggunakan Microsoft Edge Headless via skrip resmi proyek:
```powershell
powershell -ExecutionPolicy Bypass -File prototype/tests/run-tests.ps1
```

**Ringkasan Hasil Eksekusi:**
- **Total Pengujian:** **228 pengujian**
- **Lulus:** **228 pengujian (100%)**
- **Gagal:** **0 pengujian**
- **Tidak Dapat Diuji:** **0 pengujian**
- **JavaScript Error:** **0 error**

Pengujian mencakup:
1. M1 Navigasi & peran (12 pengujian) — LULUS
2. G/K Sidebar & responsif (22 pengujian) — LULUS
3. M2 Alur Guru (24 pengujian) — LULUS
4. M3 Alur Admin (23 pengujian) — LULUS
5. M4 Pemantauan & hasil (19 pengujian) — LULUS
6. H Komponen status (8 pengujian) — LULUS
7. Sapuan rute–peran–state (2 pengujian) — LULUS
8. J Notifikasi (4 pengujian) — LULUS
9. K Aksesibilitas dasar (6 pengujian) — LULUS
10. M5 Alur Android Siswa (18 pengujian) — LULUS
11. Tahap 2 Misi C–J (42 pengujian) — LULUS
12. Tahap 3 Revisi Fitur & Redesign Login (27 pengujian) — LULUS
13. Tahap 3 Penilaian Siswa, Poin Soal & Header Detail Ujian (21 pengujian) — LULUS

---

## 5. Batasan Simulasi Frontend & Kebutuhan Backend Stage 4

Untuk implementasi Stage 4 dan 5 mendatang, backend perlu menyediakan:
1. **Model Data Soal (`Question`):**
   - Kolom `points` (integer positif, default 5 atau 10).
   - Kolom `required` (boolean, default true).
2. **Model Data Penilaian Siswa (`AnswerGrading` / `StudentAnswer`):**
   - Kolom `score_earned` (integer, `0` $\le$ `score_earned` $\le$ `points`).
   - Kolom `grading_status` (`AUTO_CORRECT`, `AUTO_WRONG`, `NEEDS_REVIEW`, `MANUALLY_GRADED`).
   - Endpoint PATCH / PUT `/api/v1/monitoring/exams/:examId/students/:studentId/answers/:questionId` untuk menyimpan nilai manual guru secara atomik.
3. **Agregasi Nilai Sementara & Nilai Akhir:**
   - Server mengevaluasi `provisional_score` = total poin jawaban yang sudah dinilai (otomatis + manual).
   - Server menetapkan `final_score` = NULL jika masih terdapat jawaban `NEEDS_REVIEW` yang belum dinilai.

---

## 6. Konfirmasi Dokumen Acuan Terkunci (Zero Diff)

Integritas dokumen terkunci telah diperiksa melalui Git dan ukuran berkas:
- **`PROJECT_BASELINE.md`:** 31.455 byte (`git diff` = 0 diff, 100% utuh).
- **`docs/PRD.md`:** 19.190 byte (`git diff` = 0 diff, 100% utuh).

---

## 7. Status Git Aktual

- **Branch Aktif:** `main`
- **Commit Terakhir di Remote:** [`6be7061`](https://github.com/aslamemwa/EduExamm/commit/6be7061) (`feat(prototype): add question points config, student detail grading panel, and refine monitoring exam header across classes`)
- **Perubahan Tambahan Sesi Ini di Working Tree:**
  - `prototype/web/pages-3.js` (penambahan tombol cepat biner Benar/Salah untuk seluruh isian ketikan & penyempurnaan label header `Belum diperiksa: X soal`)
  - `prototype/assets/web.css` (styling `.stu-grade-quick`, `.stu-btn-correct`, `.stu-btn-wrong`)
  - `prototype/tests/stage3-tests.html` (asersi tombol biner & redaksi header, total 228 pengujian)
  - `docs/STAGE_3_REVISION_GRADING_PANEL_REPORT.md` (dokumen laporan ini)
  - `docs/AI_PROJECT_STATE.md` & `docs/AI_WORKLOG.md` (pembaruan memori proyek)

---

## 8. Keputusan Terbuka yang Memerlukan Persetujuan Pemilik

Seluruh keputusan berikut tetap berstatus terbuka di `docs/DECISION_LOG.md` dan tidak dikunci secara sepihak:
1. **Skala Nilai Akhir bila Total Poin $\neq 100$:** Saat ini prototipe menampilkan secara transparan format `skor / total_poin` (misal `85 / 100` atau `45 / 50`). Apakah di backend nanti perlu dikonversi ke skala 100 atau tetap menggunakan poin riil dapat diputuskan sebelum Stage 4.
2. **`OQ-15`:** Toleransi salah ketik atau variasi ejaan pada jawaban singkat.
3. **`OQ-12` & `OQ-18`:** Batasan wewenang publikasi hasil dan visualisasi hasil sementara di Android siswa.
