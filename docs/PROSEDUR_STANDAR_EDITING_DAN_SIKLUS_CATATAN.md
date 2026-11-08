# PROSEDUR STANDAR OPERASIONAL (SOP) EDITING & SIKLUS PENANGANAN CATATAN PENGGUNA
## Tata Kelola Perubahan Antarmuka, Penelaahan Wajib Dokumen Baseline, dan Pengesahan Koding Berkelanjutan
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal Pengesahan:** 8 November 2026  
**Status:** Dokumen Tata Kelola Resmi (Permanent Standard Operating Procedure)  
**Dokumen Baseline Wajib:**
1. `PROJECT_BASELINE.md`
2. `docs/PRD.md`
3. `docs/APP_FLOW.md`
4. `Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP)
5. `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md`
6. `Persiapan Pengulangan/BUKU_PANDUAN_KATA_PERINTAH_DAN_AUDIT_STAGE_4_SD_7.md`
7. `docs/DECISION_LOG.md` (D-01 s.d. D-71)
8. `docs/DATA_MODEL.md`
9. `docs/SECURITY.md`
10. `docs/UI_UX_GUIDELINES.md`
11. `docs/TESTING.md`

---

## 1. TUJUAN & PRINSIP DASAR TATA KELOLA

Tujuan dari SOP ini adalah memastikan bahwa setiap iterasi masukan, kritik desain, keluhan responsivitas, dan penambahan catatan dari pengguna dapat ditangani secara:
1. **Terstruktur & Terarah:** Setiap catatan dicatat apa adanya secara literal dan diklasifikasikan ke dalam klaster kerja teknis.
2. **Kepatuhan Mutlak Baseline (Zero Drift):** Tidak boleh ada perubahan antarmuka atau alur yang bertentangan dengan kebutuhan produk (PRD), alur aplikasi (APP_FLOW), maupun keputusan arsitektur (DECISION_LOG).
3. **Kesinambungan Antar-Stage (Zero Regression):** Seluruh modul dan fungsionalitas yang telah dibangun dari awal (Stage 1 s.d. Stage 6), termasuk integritas 18 tabel PostgreSQL dan 200 backend automated test assertions, harus tetap 100% utuh dan lulus pengujian.
4. **Disiplin Stage-Gate & Larangan Koding Prematur:** AI asisten dilarang keras memodifikasi berkas kode sebelum mendapatkan pengesahan pengguna via kata perintah resmi: **`fase c`**.
5. **Disiplin Komit Resmi:** AI asisten dilarang keras melakukan `git commit` sebelum mendapatkan perintah eksplisit: **`commit`**.

---

## 2. BAGAN ALUR KERJA 6 LANGKAH EDITING

```mermaid
flowchart TD
    S1["Langkah 1: Perekaman Catatan Literal Pengguna\n• Catat keluhan/arahan pengguna secara literal\n• Simpan & tautkan seluruh screenshot bukti\n• DILARANG MENGEDIT KODE PADA TAHAP INI"]
    S2["Langkah 2: Penelaahan Wajib Dokumen Acuan (Mandatory Reading)\n• Baca & cross-check: PROJECT_BASELINE.md, PRD.md, APP_FLOW.md\n• Baca MTADP & seluruh berkas folder 'Persiapan Pengulangan/'\n• Baca DECISION_LOG, DATA_MODEL, SECURITY, UI_UX_GUIDELINES"]
    S3["Langkah 3: Investigasi Akar Masalah & Rekomendasi Desain UI/UX\n• Telusuri baris kode sumber penyebab kegagalan\n• Buat analisis komparasi opsi desain berstandar industri (Dribbble/Apple)\n• Susun solusi teknis presisi tanpa deviasi"]
    S4["Langkah 4: Audit Kepatuhan Baseline & Kesinambungan Stage\n• Lakukan Discrepancy Check (0 Ketidaksesuaian)\n• Validasi 200 backend tests & 18 tabel database zero impact\n• Pastikan stage terdahulu tetap stabil dan berkesinambungan"]
    S5["Langkah 5: Konfirmasi Terstruktur & Pengesahan Pengguna\n• Sajikan catatan, analisis, komparasi, dan hasil audit kepada pengguna\n• Menunggu kata sandi perintah resmi 'fase c' dari pengguna"]
    S6["Langkah 6: Eksekusi Kode Terukur, Quality Gate, & Standby Commit\n• Terapkan kode secara presisi setelah fase c\n• Jalankan Next.js build (wajib 43/43 halaman OK 0 error)\n• Verifikasi fungsionalitas & standby menunggu perintah 'commit'"]

    S1 --> S2 --> S3 --> S4 --> S5 --> S6
```

---

## 3. RINCIAN OPERASIONAL SETIAP LANGKAH

### Langkah 1 — Perekaman Catatan Literal & Screenshot Bukti (Note Ingestion & Logging)
1. Setiap kali pengguna mengirimkan pesan revisi, koreksi, feedback visual, atau tangkapan layar (screenshot):
   - Asisten wajib menghentikan dorongan koding secara instan (*strict zero premature coding*).
   - Catat setiap nomor poin dan kalimat pengguna secara apa adanya (literal).
   - Catat dan tautkan seluruh berkas gambar tangkapan layar yang diunggah pengguna ke direktori artefak/dokumen perencanaan.
   - Perbarui atau buat berkas perencanaan resmi di `docs/RENCANA_KERJA_*`.

---

### Langkah 2 — Penelaahan Wajib Dokumen Acuan & Baseline Proyek (Mandatory Baseline Reading)
Sebelum menyusun langkah teknis, asisten **DIWAJIBKAN membaca, menelaah, dan menyandingkan catatan** dengan berkas acuan fondasi proyek:
1. **`PROJECT_BASELINE.md`**: Dokumen acuan primer kebutuhan produk, hierarki fungsional, dan batasan rekayasa.
2. **`docs/PRD.md`**: Product Requirements Document — Batasan peran (Admin vs Guru vs Siswa), wewenang fitur, dan aturan bisnis sekolah.
3. **`docs/APP_FLOW.md`**: Alur navigasi, siklus hidup ujian (Draf, Siap, Berlangsung, Selesai, Terkunci), dan transisi layar.
4. **`Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP)**: Fondasi arsitektur sistem, peta jalan Stage 4 s.d. 7, standar kontrak API, dan target stabilitas sistem.
5. **Seluruh Dokumen Tata Kelola di Folder `Persiapan Pengulangan/`**:
   - `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md` (Tata Kelola Eksekusi, Protokol Substage, Larangan Koding Prematur)
   - `Persiapan Pengulangan/BUKU_PANDUAN_KATA_PERINTAH_DAN_AUDIT_STAGE_4_SD_7.md` & `KATALOG_KATA_PERINTAH_EKSEKUSI_SUBSTAGE.md` (Katalog Kata Perintah: `fase a`, `fase b`, `fase c`, `fase d`, `commit`)
   - `Persiapan Pengulangan/PROSEDUR_AUDIT_DAN_CHECKLIST_PER_SUBSTAGE.md` & `PROSEDUR_PENGETESAN_DAN_VALIDASI_SISTEM.md`
   - Berkas teknis `02_FONDASI_TECH_STACK_DAN_VERSI_TERKUNCI.md` s.d. `13_HAL_TAMBAHAN_KONSULTAN_DAN_STRATEGI_BISNIS.md`
6. **Dokumen Arsitektur & Aturan Terkunci Tambahan di Folder `docs/`**:
   - `docs/DECISION_LOG.md`: Log keputusan arsitektur resmi (D-01 s.d. D-71) agar tidak menganulir keputusan yang telah disepakati.
   - `docs/DATA_MODEL.md`: Struktur 18 tabel PostgreSQL agar skema relasi tidak terganggu.
   - `docs/SECURITY.md`: Standar keamanan, JWT, session, dan RBAC (Role-Based Access Control).
   - `docs/UI_UX_GUIDELINES.md`: Pedoman visual, responsivitas 320px–1920px, kontras warna WCAG AA, dan larangan pemotongan kata.
   - `docs/TESTING.md`: Matriks 200 test cases backend & kriteria penerimaan pengujian integrasi.

---

### Langkah 3 — Investigasi Teknis Akar Masalah (Root Cause Analysis) & Rekomendasi UI/UX
1. Buka dan pelajari baris kode pada komponen atau halaman yang dikeluhkan pengguna.
2. Identifikasi penyebab teknis kegagalan visual/fungsional (misal: CSS styling `overflow-hidden` tanpa flex-wrap, styling `<select>` tanpa batas `max-w-full`, atau pemisahan routing halaman yang memutus konsentrasi alur kerja).
3. Jika pengguna meminta masukan atau terdapat beberapa opsi implementasi:
   - Buat perbandingan komparatif secara objektif (kelebihan, kekurangan, dan implikasi hierarki visual).
   - Berikan rekomendasi profesional terbaik berdasarkan standar industri modern (Tailwind UI, Dribbble, Apple HIG).

---

### Langkah 4 — Audit Kepatuhan Baseline & Kesinambungan Stage (Discrepancy Check)
1. Bandingkan seluruh usulan solusi teknis dengan dokumen acuan pada Langkah 2.
2. **Kriteria Kelulusan Audit:**
   - **0 Konflik Database:** 18 tabel PostgreSQL di backend tidak boleh dimutasi tanpa alasan.
   - **0 Regresi Backend:** Seluruh 200 automated test assertions tetap 100% PASS.
   - **0 Pelanggaran RBAC:** Alur kewenangan Guru vs Admin tetap sesuai dengan `PRD.md` dan `DECISION_LOG.md`.
   - **0 Kerusakan Stage Sebelumnya:** Fungsionalitas yang telah lulus di Stage 1 s.d. Stage 6 tetap bekerja normal.

---

### Langkah 5 — Konfirmasi Terstruktur & Pengesahan Pengguna (Approval Gate)
1. Paparkan hasil pencatatan, investigasi teknis, perbandingan desain, dan hasil audit kepada pengguna dalam format markdown yang rapi, transparan, dan terstruktur.
2. AI asisten berhenti dan menunggu respon pengguna.
3. **Kata Sandi Pengesahan:** Penyuntingan berkas kode HANYA boleh dieksekusi setelah pengguna secara sadar memberikan kata perintah:
   👉 **`fase c`**

---

### Langkah 6 — Eksekusi Kode Terukur, Quality Gate, & Standby Commit
1. Setelah menerima perintah `fase c`, lakukan modifikasi kode secara terukur, presisi, dan bersih pada target berkas yang telah direncanakan.
2. **Quality Gate Mandatori:**
   - Jalankan `npm.cmd run build` pada direktori frontend (wajib menghasilkan 43/43 halaman statis terkompilasi bersih tanpa error atau kegagalan lint/tipe).
   - Verifikasi layanan backend tetap aktif dan merespon HTTP 200 pada health check.
3. **Disiplin Komit Resmi (*Zero Premature Commit*):**
   - AI asisten DILARANG melakukan `git commit` atas inisiatif sendiri.
   - Tampilkan ringkasan status berkas yang telah diperbaiki kepada pengguna dan standby.
   - Komit Git resmi baru dieksekusi HANYA jika pengguna memberikan perintah eksplisit:
     👉 **`commit`**
