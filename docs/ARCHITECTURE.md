# ARCHITECTURE — EduExam

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)).

## 1. Komponen **[DITETAPKAN]**

```mermaid
flowchart LR
    W[Website admin/guru] -->|API v1| B[Backend/API]
    A[Android siswa<br/>lokal + antrean sinkronisasi] -->|API v1| B
    B --> D[(Database pusat)]
    B --> F[(Penyimpanan berkas<br/>gambar soal)]
```

- Website admin/guru, aplikasi Android siswa, backend/API bersama, database pusat, penyimpanan berkas.
- Backend adalah satu-satunya penentu aturan bisnis dan status resmi. Web dan Android adalah klien dengan kontrak yang sama.

## 2. Prinsip **[DITETAPKAN]**
1. **Satu sumber kebenaran:** satu definisi kanonis tiap entitas dan aturan (`Exam`, `Student`, `Answer`, dst.).
2. Aliran: Frontend → API client → service/backend → domain rules → repository/database. Di Android: lapisan lokal dan antrean sinkronisasi → backend lewat kontrak yang sama.
3. UI tidak menggantikan validasi server dan tidak punya aturan bisnis sendiri.
4. Waktu otoritatif = **waktu server**; timestamp teknis disimpan dalam UTC dan ditampilkan menurut zona waktu sekolah dari profil sekolah **[DITETAPKAN, OQ-02]**; jam perangkat siswa tidak dipercaya.
5. Status ujian dan status sinkronisasi adalah dua variabel berbeda.
6. Penguncian operasional dan izin remedial dievaluasi di backend pada setiap permintaan akses/mulai/kirim.
7. Jawaban tidak pernah dihapus karena penutupan akses.
8. `appName` dan `schoolName` terpisah; `schoolName` bersumber dari profil sekolah di server.

## 3. Stack **[REKOMENDASI, diajukan pemilik, belum final]**
Baseline tidak mengunci stack. Stack di bawah adalah rekomendasi yang diajukan pemilik dan belum disetujui final (OQ-19). Hosting tetap terbuka sampai kebutuhan dan hasil uji beban dievaluasi. Struktur repo baseline (Next.js, Node.js/Express, Android native) tetap rekomendasi.

| Aspek | Status |
|---|---|
| Web admin/guru | **[REKOMENDASI]** Next.js |
| Backend | **[REKOMENDASI]** Node.js/Express |
| Android siswa | **[REKOMENDASI]** Kotlin + Jetpack Compose; penyimpanan lokal Room/SQLite |
| Database | **[REKOMENDASI]** PostgreSQL |
| Hosting dan penyimpanan berkas | **[TERBUKA]** sampai kebutuhan dan hasil uji beban dievaluasi |
| Target biaya Rp0 | sasaran yang divalidasi, bukan jaminan |
| ID | [REKOMENDASI] UUID; final di keputusan arsitektur (OQ-23) |
| Dokumentasi API | [REKOMENDASI] OpenAPI |

## 4. Struktur repositori **[REKOMENDASI]**

```text
school-exam/            # nama final repo: terbuka
├── apps/web/           # admin/guru
├── apps/android/       # siswa
├── services/api/
├── packages/contracts/ # skema dan kontrak bersama
├── database/migrations, seeds/
├── docs/
└── README.md
```
Baseline juga mencantumkan `docs/DEPLOYMENT.md`; belum dibuat pada tahap ini karena stack hosting belum diputuskan (OQ-26).

## 5. Lapisan backend **[REKOMENDASI]** (sesuai baseline 12 dan 18)
- **Routes/controller** (validasi input, auth) → **service** (use case) → **domain rules** (status ujian, penguncian, izin remedial, penilaian) → **repository** → database.
- `packages/contracts` sebagai sumber skema request/response agar web, Android, dan backend sinkron.
- Modul domain: auth, users, school profile, classes/students, subjects, questions, exams, operational sessions, attempts/answers, grading, remedial, notifications, security events, audit, export.
- Frontend: halaman, komponen, API client, service, types, validasi terpisah; mock data di lapisan yang mudah diganti API nyata; pola loading/error/empty/permission denied/offline konsisten.

## 6. Evaluasi akses (keputusan pusat server atas 4 variabel) **[DITETAPKAN, OQ-01..05, OQ-11, OQ-31, OQ-32]**

Empat variabel dievaluasi secara bersama di backend pada setiap permintaan daftar/mulai/kirim ujian (`ExamClassAccess`, `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`). **Status `ExamClassAccess = OPEN` saja tidak pernah dianggap cukup untuk mengizinkan siswa memulai ujian:**
1. **Validasi ketersediaan server & pencocokan siswa tanpa pilih diam-diam:** server harus berhasil memvalidasi; jika tidak, akses ujian baru ditolak sedangkan jawaban lokal siswa yang sedang mengerjakan dipertahankan (`OQ-04`). Saat memulai percobaan, nama yang diketik siswa dicocokkan dengan roster `Student` yang dikelola admin pada kelas tersebut; sistem **dilarang membuat record `Student` otomatis dari ketikan bebas** dan **dilarang memilih identitas secara diam-diam** ketika terdapat nama ganda pada kelas yang sama (`OQ-31`).
2. **Status akses kelas (`ExamClassAccess`):** status operasional utama berada pada `ExamClassAccess` (`NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED`), sedangkan `Exam` menyimpan metadata dan konfigurasi ujian (`OQ-32`).
   - `COMPLETED` → percobaan baru ditolak.
   - `NOT_OPEN` → percobaan baru ditolak (wadah ujian buatan guru berada pada status ini sampai dibuka admin).
   - `ACCESS_CLOSED` → percobaan biasa baru ditolak (percobaan remedial baru hanya diizinkan bila siswa memiliki `RemedialGrant` `ACTIVE` yang memenuhi syarat).
   - `OPEN` → wajib lanjut ke evaluasi `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`.
3. **Sesi operasional global (`OperationalSession`) & Remedial (`RemedialGrant`):**
   - Dievaluasi terhadap waktu server (UTC) dan zona waktu sekolah di `SchoolProfile` (`Asia/Makassar` untuk lokasi Bima; pukul `16.00 WITA` hanya contoh visual sementara dan nilai default jam sekolah tetap ditandai `[TERBUKA]` pada `OQ-01`).
   - Ketika jam penguncian telah lewat: **mulai ujian biasa baru ditolak**, tetapi **percobaan yang sedang berlangsung (`IN_PROGRESS`) tidak otomatis diputus** (`OQ-05/R-14`). Admin tetap dapat menutup akses kelas secara manual (`ACCESS_CLOSED` / `COMPLETED`).
   - Pengecualian remedial (`RemedialGrant`): membuka akses hanya untuk **1 siswa (roster `Student`), 1 ujian (`Exam`), dan 1 percobaan tambahan (`allowed_attempt_number`)** yang belum digunakan dan belum dicabut/kedaluwarsa (`OQ-11/R-15`). Jika di luar jam operasional, izin hanya berlaku apabila flag izin luar jam diaktifkan secara eksplisit (default nonaktif).
4. **Status percobaan (`ExamAttempt`) & batas percobaan:** default 1 percobaan per `Student` (roster) per `Exam`; jika percobaan ke-1 sudah `SUBMITTED`, mulai baru ditolak kecuali terdapat `RemedialGrant` `ACTIVE` untuk `allowed_attempt_number` berikutnya (dibuat sebagai record `ExamAttempt` baru tanpa menimpa percobaan lama).

## 7. Sinkronisasi offline dan kebijakan jawaban lokal

### 7.1 Yang sudah ditetapkan **[DITETAPKAN]**
- Jawaban disimpan lokal dahulu; pemulihan setelah restart.
- Jawaban lokal bukan pengiriman resmi sampai server mengonfirmasi.
- Retry aman dan idempoten; tidak ada jawaban ganda.
- Jawaban lokal tidak otomatis dihapus saat akses ditutup atau saat jam penguncian tiba.
- Jawaban terkonfirmasi server tidak hilang.
- Kedatangan setelah penutupan/`COMPLETED` dicatat untuk audit/pemeriksaan.
- Waktu dari perangkat tidak dipercaya sebagai waktu pembuatan jawaban.

### 7.2 Rancangan mekanisme **[REKOMENDASI]**
- Setiap jawaban lokal punya **ID stabil/kunci idempotensi** yang dibuat klien (mis. UUID per jawaban atau per pasangan attempt+soal + versi), sehingga retry menghasilkan satu record.
- Server mencatat waktu **terima** (waktu server) pada setiap jawaban; waktu perangkat boleh disimpan hanya sebagai informasi pendukung, tidak otoritatif.
- Antrean sinkronisasi persisten di Android; backoff retry; status per jawaban/percobaan: `LOCAL_ONLY` → `SYNCING` → `SYNCED` | `SYNC_FAILED`.
- Server membalas dengan hasil eksplisit per jawaban (diterima / ditolak dengan alasan / diterima-ditandai-terlambat); klien hanya menampilkan "berhasil dikirim" setelah respons itu.
- Jawaban yang tidak diterima tetap disimpan lokal (tidak dihapus) dan ditampilkan sebagai belum tersinkron; tindak lanjut lewat prosedur pengecualian.

### 7.3 Kebijakan jawaban tertunda dan pengecualian **[DITETAPKAN, OQ-05/R-14, OQ-08, OQ-09, OQ-10/R-12]**

| ID | Topik | Keputusan yang ditetapkan |
|---|---|---|
| OQ-05 / R-14 | Percobaan berjalan saat jam penguncian tiba | **DITETAPKAN:** jam penguncian mencegah ujian baru dimulai tetapi **tidak otomatis memutus** percobaan yang sedang berlangsung. Admin tetap dapat menutup ujian secara manual. Jawaban lokal tidak dihapus |
| OQ-08 | Jawaban tertunda setelah akses ditutup (`ACCESS_CLOSED`) | **DITETAPKAN:** tidak dibuang; disimpan dan ditandai terlambat. Kelayakan masuk penilaian mengikuti keputusan persetujuan pengecualian |
| OQ-09 | Jawaban setelah `COMPLETED` | **DITETAPKAN:** disimpan untuk ditinjau; perubahan status `COMPLETED` hanya lewat tindakan khusus admin yang diaudit |
| OQ-10 / R-12 | Pengecualian jawaban terlambat | **DITETAPKAN:** diajukan **per `ExamAttempt`** oleh guru dan diputuskan admin dengan alasan serta audit log (`AnswerExceptionRequest`). Jawaban terlambat tetap disimpan; keputusan menentukan apakah percobaan dapat diproses lebih lanjut sesuai kebijakan yang disetujui |

### 7.4 Server tidak dapat memvalidasi **[DITETAPKAN, OQ-04]**
Akses ujian baru ditolak bila server tidak dapat memvalidasi (termasuk konfigurasi tidak tersedia). Jawaban lokal siswa yang sedang mengerjakan dipertahankan di antrean dan disinkronkan nanti. Jam perangkat bukan otoritas; klien tidak mengklaim berhasil tanpa konfirmasi server.

## 8. Notifikasi
- Disimpan di server, ID stabil, pembuatan idempoten (retry tidak menduplikasi) **[DITETAPKAN]/[REKOMENDASI untuk polling]**.
- Web: polling ±20 detik saat terbuka **[REKOMENDASI]**. Siswa: dalam aplikasi saja, tanpa push **[DITETAPKAN]**.

## 9. Penyimpanan berkas
Gambar soal di penyimpanan berkas; database hanya menyimpan referensi berkas **[DITETAPKAN]**. Entitas `FileAsset` **ditunda untuk MVP** (R-09); referensi disimpan pada `Question`. **Kontrol akses berkas tetap wajib:** berkas hanya dilayani sesuai hak akses dan status ujian (soal tidak boleh bocor sebelum waktunya); mekanisme mengikuti hosting **[TERBUKA]** (OQ-19).

## 10. Migrasi dan lingkungan
Semua perubahan skema lewat migration berurutan; seed pengembangan terpisah dari produksi; tidak ada ubahan manual produksi **[DITETAPKAN]**. Strategi backup **[TERBUKA]** (OQ-20).

## 11. Konvensi **[DITETAPKAN]**
DB `snake_case`; TS variabel/fungsi `camelCase`; komponen React `PascalCase`; konstanta `UPPER_SNAKE_CASE`; API konsisten (`/api/v1/...`); FK `<entitas>_id`; status domain didefinisikan sekali sebagai enum dan dipetakan eksplisit; hindari nama generik (`data`, `temp`, `item2`, `status2`).
