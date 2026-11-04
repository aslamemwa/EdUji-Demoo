# DATA MODEL — EdUji

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)).

> Dokumen konseptual. Bukan skema SQL dan bukan migration. Field di sini adalah **kandidat** kebutuhan; tipe kolom final ditentukan saat tahap migration.

## 1. Aturan umum
- ID stabil dan unik; UUID kandidat (OQ-23). Jangan memakai nama siswa, indeks array, nomor urut tampilan, atau posisi soal sebagai primary key. ID tidak berubah ketika label berubah **[DITETAPKAN]**.
- Tabel `snake_case`, FK `<entitas>_id` **[DITETAPKAN]**.
- Status domain didefinisikan sekali sebagai enum dan dipetakan eksplisit.
- Setiap entitas mendokumentasikan: tujuan, field, PK, FK, validasi, status sah, relasi, aturan hapus, kebijakan audit **[DITETAPKAN]**.
- Timestamp teknis disimpan sebagai waktu server dalam **UTC**; zona waktu sekolah disimpan di `SchoolProfile` untuk tampilan dan evaluasi jam penguncian **[DITETAPKAN, OQ-02]**.

## 2. Entitas inti dari baseline **[DITETAPKAN]** + tambahan yang disetujui

Baseline: `User`, `ClassGroup`, `Student`, `Subject`, `Question`, `QuestionOption`, `Exam`, `ExamQuestion`, `ExamAttempt`, `Answer`, `RemedialGrant`, `Notification`, `SecurityEvent`, `OperationalSession`, `AuditLog`.
Tambahan yang disetujui: `SchoolProfile` dan `ExamClassAccess` (`R-09`). `FileAsset` **ditunda untuk MVP** (`R-09`, `D-72`); referensi berkas gambar soal disimpan pada `Question.attachment_ref` (maksimum 5 MB, MIME JPEG/PNG/WebP per `D-72`) dan kontrol akses didokumentasikan. (Catatan: `AnswerExceptionRequest` / `R-12` telah superseded oleh penanda teknis `arrival_status = 'LATE'` dan penilaian langsung oleh Guru sesuai `D-63` dan `D-50`).

### 2.1 `SchoolProfile` **[DITETAPKAN, disetujui R-09, OQ-02, OQ-29, D-55, D-61]**
Tujuan: menyimpan profil sekolah terpisah dari identitas aplikasi `appName` (**EdUji**, `D-61`).
Field kandidat: `id`, `school_name` (nama sekolah dikelola Admin, nilai bawaan awal **`SDIT Al-Farih`**, dapat diubah oleh Admin melalui Pengaturan Profil Sekolah di web Admin, `D-61` memperbarui `D-55`), `timezone` (zona waktu IANA dikelola Admin; bawaan **`Asia/Makassar`** untuk lokasi Bima), `logo_path` (slot logo sekolah), `updated_by`, `updated_at`. Satu record aktif.
Audit: perubahan dicatat di `AuditLog`.

### 2.2 `User` (admin dan guru) **[DITETAPKAN]**
Tujuan: akun individual admin/guru. Siswa **bukan** `User` pada MVP.
Field kandidat: `id`, `name`, `login_identifier` (unik; bentuk OQ-07), `password_hash`, `role` (`ADMIN`|`TEACHER`), `is_active`, `must_change_password`, `last_login_at`, timestamp.
Aturan: kata sandi di-hash aman; nonaktif/reset mencabut sesi (REKOMENDASI). Hapus: nonaktifkan, jangan hapus fisik bila ada referensi (OQ-24).

### 2.3 `ClassGroup` **[DITETAPKAN, D-51]**
Daftar kelas dikelola fleksibel oleh Admin melalui web Admin (contoh bawaan: 3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B; admin dapat menambah kelas baru atau mengubahnya). Field kandidat: `id`, `name` (unik, misal `3A`), `grade_level` (1â€“6), timestamp. Admin juga dapat menyalin daftar siswa antar-kelas (misal 5A ke 6A) untuk kenaikan kelas mudah (`D-51`).

### 2.4 `Student` **[DITETAPKAN, D-51, D-58]**
Tujuan: roster identitas siswa untuk kelas, pengerjaan ujian, dan remedial yang dikelola 100% oleh Admin via website Admin. Siswa tidak memiliki akun mandiri (tanpa username dan kata sandi).
Field kandidat: `id` (UUID, primary key teknis internal database), `student_id` (VARCHAR(50), **SATU ID permanen siswa**, unik global, dikelola Admin dan dimasukkan siswa saat verifikasi), `class_group_id`, `full_name`, `normalized_name` (huruf kecil, spasi tunggal untuk pencarian), `is_active` (BOOLEAN NOT NULL DEFAULT TRUE), `deactivated_at` (TIMESTAMP NULL), `created_at`.
Aturan **[DITETAPKAN, D-51, D-58]**:
- Siswa **memiliki SATU ID permanen** (`student_id`). Siswa tidak membuat ID sendiri, dan tidak ada pembagian ID ganda (`student_code` vs ID lain).
- Alur verifikasi Android: Siswa memilih Kelas $\rightarrow$ Siswa memilih Nama dari daftar $\rightarrow$ Siswa memasukkan SATU ID permanen miliknya untuk verifikasi. Backend mencocokkan tuple `(class_group_id, student_id, full_name)`.
- Dua siswa bernama sama di kelas yang sama dibedakan semata-mata oleh `student_id`. **Tidak ada constraint UNIQUE(class_id, normalized_name)**.
- Jika siswa dihapus oleh Admin, sistem menerapkan kebijakan penghapusan bersyarat `D-62` (merevisi `D-51`): jika siswa belum memiliki riwayat ujian, nilai, maupun relasi `RemedialGrant` (0 riwayat), data dihapus permanen (*hard delete*); jika siswa sudah memiliki riwayat ujian, nilai, atau relasi `RemedialGrant` (aktif, kedaluwarsa, atau riwayat), tindakan penghapusan dari daftar siswa aktif wajib menggunakan *soft delete* / penonaktifan (`is_active = FALSE`, `deactivated_at`) demi menjaga integritas data riwayat ujian, rekap nilai guru, dan jejak pemberian remedial.

### 2.5 `Subject` **[DITETAPKAN]**
`id`, `name`, `is_active`. Satu sistem mata pelajaran saja (tidak ada duplikat).

### 2.6 `Question` dan `QuestionOption` **[DITETAPKAN, D-72]**
`Question`: `id`, `subject_id`?, `type` (`MULTIPLE_CHOICE`|`TRUE_FALSE`|`SHORT_ANSWER`|`ESSAY`), `text`, `weight`, `answer_key` sesuai tipe (jangan terkirim ke siswa), `attachment_ref` opsional (referensi berkas gambar soal pada disk lokal, bukan biner; ukuran berkas maksimum 5 MB dan format MIME yang diizinkan JPEG/PNG/WebP per `D-72`; entitas `FileAsset` ditunda), `created_by`, metadata. Aturan normalisasi jawaban singkat: OQ-15.
`QuestionOption`: `id`, `question_id`, `text`, `is_correct`/posisi, `order`. Urutan tampilan bukan identitas.
Satu model untuk dua alur pembuatan (bank soal dan pembuatan wadah ujian).
Pertanyaan: apakah soal yang sudah dipakai ujian boleh diedit (versi/snapshot)? **OQ-25**.

### 2.7 `Exam` dan `ExamQuestion` **[DITETAPKAN, OQ-06, OQ-30, OQ-32]**
`Exam`: `id`, `title`, `subject_id`, `created_by` (guru atau admin), timestamp (UTC).
Aturan **[DITETAPKAN, OQ-30, OQ-32]**:
- `Exam` menyimpan **metadata dan konfigurasi ujian**, sedangkan **status operasional utama berada pada `ExamClassAccess`** (2.8).
- Guru dapat membuat wadah ujian berisi judul, mata pelajaran, kelas target (`ExamClassAccess`), dan soal (`ExamQuestion`). Membuat wadah **tidak otomatis membuka akses** kepada siswa (`ExamClassAccess.access_status` diawali `NOT_OPEN`). Admin mengendalikan pembukaan akses operasional.
- Tidak ada kolom durasi pengerjaan per siswa (di luar cakupan MVP).
`ExamQuestion`: `id`, `exam_id`, `question_id`, `position` (urutan; bukan PK), `weight_override`?.

### 2.8 `ExamClassAccess` **[DITETAPKAN, disetujui R-09, OQ-03, OQ-32, D-52, D-59]**
Tujuan: pemegang **status operasional utama ujian per kelas** (satu record per pasangan `exam_id` + `class_group_id`).
Field kandidat: `id`, `exam_id`, `class_group_id`, `access_status` (`NOT_OPEN`|`OPEN`|`ACCESS_CLOSED`|`COMPLETED`), `auto_open_at` (jadwal buka otomatis opsional oleh Admin), `auto_close_at` (jadwal tutup otomatis opsional oleh Admin), `is_manual_override` (BOOLEAN NOT NULL DEFAULT FALSE; menandakan status dikunci secara manual oleh Admin), `manual_override_status` (VARCHAR(20) nullable; `LOCKED_CLOSED`|`FORCE_OPEN`), `opened_at`/`closed_at`/`completed_at` (UTC), `updated_by`. Unik (`exam_id`,`class_group_id`).
Aturan & Mekanisme Prioritas:
- **Prioritas Override Manual Admin:** Tindakan manual Admin (Buka/Tutup Akses) memiliki preseden lebih tinggi daripada jadwal otomatis. Saat Admin menutup akses secara manual, sistem menetapkan `is_manual_override = TRUE` dan `manual_override_status = 'LOCKED_CLOSED'`. Saat Admin membuka secara manual di luar jadwal, sistem menetapkan `is_manual_override = TRUE` dan `manual_override_status = 'FORCE_OPEN'`.
- **Perilaku Scheduler:** Kueri background job / scheduler untuk `auto_open_at` dan `auto_close_at` **secara ketat mengecualikan** record dengan `is_manual_override = TRUE` (`WHERE is_manual_override = FALSE AND access_status != 'COMPLETED'`). Dengan demikian, scheduler **tidak dapat membuka kembali ujian yang sengaja ditutup Admin** atau membatalkan keputusan manual lainnya.
- **Aksi Reset Override oleh Admin:** Admin dapat membatalkan status override manual kapan saja melalui opsi *"Reset Override / Ikuti Jadwal Otomatis"*. Aksi ini mengembalikan `is_manual_override = FALSE` dan `manual_override_status = NULL`, lalu sistem mengevaluasi ulang `access_status` berdasarkan waktu saat ini terhadap rentang `auto_open_at` dan `auto_close_at`.
- **Perlindungan Mutlak Status `COMPLETED`:** Status `COMPLETED` adalah status terminal operasional. Scheduler **dilarang keras** mengubah atau membuka kembali record berstatus `COMPLETED`. Perubahan atau pembukaan kembali dari `COMPLETED` hanya melalui tindakan khusus darurat Admin yang diaudit forensik (`OQ-09`).

### 2.9 `OperationalSession` **[DITETAPKAN, OQ-01, OQ-02, OQ-05/R-14, OQ-32]**
Tujuan: konfigurasi penguncian operasional global setelah jam sekolah.
Field kandidat: `id`, `lock_time` (jam penguncian dalam zona waktu sekolah `SchoolProfile.timezone`; pukul `16.00 WITA` dipakai hanya sebagai contoh visual sementara dan **nilai default jam sekolah yang belum dikonfirmasi tetap ditandai `[TERBUKA]` pada OQ-01**; jangan hardcode ke UI), `is_manually_closed` (admin menutup sesi operasional untuk seluruh kelas), `updated_by`, timestamp (UTC).
Aturan **[DITETAPKAN]**:
- Bukan timer durasi per siswa.
- Tidak mengubah `ExamClassAccess.access_status` menjadi `COMPLETED`.
- Dievaluasi dengan waktu server dan zona waktu sekolah (`Asia/Makassar`).
- Mencegah ujian baru dimulai setelah jam penguncian, tetapi **tidak otomatis memutus percobaan yang sedang berlangsung (`IN_PROGRESS`)** (`OQ-05/R-14`); admin tetap dapat menutup ujian secara manual.

### 2.10 `ExamAttempt` **[DITETAPKAN, OQ-10/R-12, D-50, D-54]**
Satu percobaan siswa pada suatu ujian.
Field kandidat: `id`, `exam_id`, `class_group_id`, `student_id`, `attempt_number`, `remedial_grant_id` (nullable; terisi jika percobaan dibuat via izin remedial), `started_at` (server), `submitted_at` (server, setelah konfirmasi), `state` (mis. `IN_PROGRESS`|`SUBMITTED`; nama final R-06), `has_late_answers` (boolean), `provisional_score` (skor otomatis sementara), `grading_state` (membedakan apakah masih ada jawaban `NEEDS_REVIEW`/Esai yang perlu diperiksa vs sudah selesai diperiksa), `final_score` (nilai akhir setelah pemeriksaan yang diperlukan selesai).
Aturan: record terpisah per percobaan; tidak ditimpa. Unik (`exam_id`,`student_id`,`attempt_number`). Batas default 1 percobaan. State percobaan terpisah dari status akses kelas ujian dan status sinkronisasi. Nilai sementara otomatis (`provisional_score`) dan nilai akhir (`final_score`) adalah dua konsep berbeda dan tidak boleh disamakan. Sesuai `D-50` (menutup `OQ-18`), Guru berwenang penuh memeriksa jawaban manual, menetapkan nilai akhir, dan memublikasikan hasil ujian, sedangkan Admin tidak memeriksa atau menentukan nilai akademik. Sesuai `D-54` (menutup `OQ-12`), siswa dapat langsung melihat nilai sementara otomatis setelah mengumpulkan lembar ujian dengan catatan bahwa nilai belum final jika masih ada soal esai yang menunggu penilaian Guru. Sesuai `D-63` dan `D-50`, jawaban terlambat (`has_late_answers = true`) langsung diproses ke penilaian dengan skor sementara objektif, dan perlakuan akademik ditentukan sepenuhnya oleh Guru tanpa alur permohonan atau persetujuan Admin.

### 2.11 `Answer` **[DITETAPKAN, OQ-08, OQ-09, OQ-10]**
Field kandidat: `id` (atau kunci idempotensi dari klien), `exam_attempt_id`, `question_id`, `answer_value`/`selected_option_id`, `received_at` (waktu server), `client_created_at` (informasi saja, tidak tepercaya), `arrival_status` (tepat waktu / terlambat setelah `ACCESS_CLOSED` / setelah `COMPLETED`; nama final R-06, 'LATE' sesuai D-63), `auto_score`, `review_state` (`NEEDS_REVIEW`|`AUTO_GRADED`|`REVIEWED`; R-06), `final_score`, `graded_by`.
Aturan:
- Unik (`exam_attempt_id`,`question_id`) atau memakai kunci idempotensi sehingga retry tidak menggandakan; **tidak pernah dihapus karena penutupan akses atau jam penguncian**.
- Jawaban terlambat dan jawaban setelah `COMPLETED` tetap disimpan dan ditandai (`arrival_status = 'LATE'`); percobaan diproses langsung ke penilaian, dan perlakuan akademik ditentukan sepenuhnya oleh Guru sesuai `D-63` dan `D-50` tanpa alur persetujuan Admin.
- Perubahan jawaban oleh siswa sebelum kirim (versi terakhir menang vs riwayat): **OQ-25**.
- Status sinkronisasi (`LOCAL_ONLY` dst.) adalah status klien; **tidak** menjadi kolom status ujian.

### 2.12 `RemedialGrant` **[DITETAPKAN, OQ-11/R-15]**
Tujuan: izin khusus guru untuk satu siswa, satu ujian, dan satu percobaan tambahan.
Field kandidat: `id`, `student_id` (merujuk ke roster `Student`), `exam_id`, `allowed_attempt_number` (1 percobaan tambahan di atas percobaan sebelumnya), `granted_by` (guru), `granted_at` (UTC), `status` (mis. `ACTIVE`|`USED`|`REVOKED`|`EXPIRED`; nama final R-06), `allows_outside_operational_hours` (boolean, **default `false`/nonaktif**), `expiry_mode` (`END_OF_SCHOOL_DAY`|`CUSTOM_DATETIME`), `valid_until` (UTC; dihitung dari akhir hari sekolah atau tanggal/jam kedaluwarsa yang dipilih pada form), `revoked_at`/`revoked_by`, `note`.
Aturan **[DITETAPKAN, OQ-11/R-15]**:
- Satu izin = satu siswa + satu ujian + satu percobaan tambahan.
- Tidak membuka ujian bagi siswa lain; guru melihat status dan riwayat izin untuk mencegah duplikat.
- Dapat dicabut oleh guru sebelum digunakan (`status = REVOKED`).
- Percobaan baru dibuat sebagai record `ExamAttempt` terpisah tanpa menimpa percobaan lama.

### 2.13 `Notification` **[DITETAPKAN]**
Field kandidat: `id`, `recipient_user_id` (atau peran), `type`, `title`/`summary`, `detail`, `related_class_group_id`, `related_exam_id`, `link_target`, `event_key` (kunci idempotensi pembuatan), `created_at`, `read_at`. Status baca di server. Tipe: pengiriman ujian, jawaban perlu diperiksa (termasuk jawaban terlambat), remedial, peristiwa keamanan, perubahan akses ujian. Notifikasi siswa hanya dalam aplikasi.

### 2.14 `SecurityEvent` **[DITETAPKAN]**
Field kandidat: `id`, `exam_attempt_id`, `student_id`, `event_type` (mis. perpindahan aplikasi terdeteksi; mekanisme OQ-17), `occurred_at` (server terima), `client_reported_at` (tidak tepercaya), `detail`. Bukan bukti pasti kecurangan.

### 2.15 `AuditLog` **[DITETAPKAN]**
Mencatat perubahan penting: status akses kelas ujian (`ExamClassAccess`), tindakan khusus pada `COMPLETED`, konfigurasi sesi operasional, pemberian/pencabutan remedial, koreksi nilai, akun, dan profil sekolah. Field kandidat: `id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `reason`?, `before`/`after`, `occurred_at`. Append-only.

### 2.16 `FileAsset` **[DITUNDA untuk MVP, R-09, D-37, D-72]**
Ditunda. Untuk MVP referensi berkas gambar soal disimpan pada `Question.attachment_ref`; database tidak menyimpan biner **[DITETAPKAN]**. Sesuai Opsi A D-37 yang disetujui Pemilik Proyek, berkas disimpan pada disk lokal server (`uploads/questions/`) dengan batasan ukuran maksimum 5 MB (5 * 1024 * 1024 byte) dan format MIME yang diizinkan JPEG (`image/jpeg`), PNG (`image/png`), serta WebP (`image/webp`) per `D-72`, serta dilayani via URL statis lokal (`express.static`) dengan mitigasi entropi nama berkas acak, no-directory-listing, dan AP Client Isolation (D-60). Berkas berukuran di bawah dan tepat 5 MB diterima; berkas di atas 5 MB ditolak secara tegas di sisi klien dan server. Kontrol akses dinamis berbasis token/sesi ujian didokumentasikan untuk pengembangan pasca-MVP. Entitas terpisah dapat ditambahkan nanti melalui keputusan baru dan migration.


### 2.17 Penanganan Jawaban Terlambat (LATE) **[DITETAPKAN D-63, D-50, D-33]**
Tujuan: mencatat penanda teknis lembar ujian atau butir jawaban yang sampai di server setelah status akses ditutup (`ACCESS_CLOSED`).
Aturan: Sesuai `D-63` dan `D-50`, entitas terpisah `AnswerExceptionRequest` dengan mekanisme permohonan ke Admin tidak lagi digunakan (*superseded*). Jawaban yang sampai terlambat tetap disimpan di `Answer` dengan `arrival_status = 'LATE'` (dan `ExamAttempt.has_late_answers = true`). Soal objektif dinilai otomatis untuk menghasilkan nilai sementara (`provisional_score`), sedangkan soal esai mengantre untuk diperiksa Guru. Guru menentukan perlakuan akademiknya tanpa memerlukan persetujuan Admin.

## 3. Relasi utama

```mermaid
erDiagram
    ClassGroup ||--o{ Student : memiliki
    Subject ||--o{ Exam : untuk
    Exam ||--o{ ExamQuestion : berisi
    Exam ||--o{ ExamClassAccess : akses_kelas
    ClassGroup ||--o{ ExamClassAccess : untuk_kelas
    Question ||--o{ ExamQuestion : dipakai
    Question ||--o{ QuestionOption : punya
    Exam ||--o{ ExamAttempt : dikerjakan
    Student ||--o{ ExamAttempt : melakukan
    ExamAttempt ||--o{ Answer : berisi

    Question ||--o{ Answer : dijawab
    Student ||--o{ RemedialGrant : menerima
    Exam ||--o{ RemedialGrant : untuk
    User ||--o{ RemedialGrant : memberi
    RemedialGrant |o--o{ ExamAttempt : membuat
    User ||--o{ Notification : menerima
    ExamAttempt ||--o{ SecurityEvent : mencatat
    User ||--o{ AuditLog : pelaku
```

## 4. Enum dan status

| Enum | Nilai | Status |
|---|---|---|
| Status akses kelas ujian (`ExamClassAccess`) | `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED` | ditetapkan pada `ExamClassAccess` (OQ-32); kode final di kontrak (R-04) |
| Status sinkronisasi (klien) | `LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED` | rekomendasi (R-05) |
| Status review jawaban | `NEEDS_REVIEW` (dari baseline) + nilai lain | `NEEDS_REVIEW` ditetapkan; sisanya rekomendasi |
| Status penanganan keterlambatan (`Answer`) | ditandai `arrival_status = 'LATE'`, dinilai murni oleh Guru (`D-63`, `D-50`) | mekanisme pengajuan pengecualian ke Admin disupersede (`D-63`) |
| Opsi kedaluwarsa remedial (`RemedialGrant`) | sampai akhir hari sekolah / tanggal-jam dipilih | ditetapkan konsepnya (OQ-11/R-15); kode enum di kontrak (R-06) |
| Tipe soal | pilihan ganda, benar/salah, jawaban singkat, esai | ditetapkan (kode enum rekomendasi) |
| Peran | admin, guru (siswa bukan akun) | ditetapkan |

## 5. Aturan penghapusan & Siklus Hidup Data **[DITETAPKAN: D-51, D-52, D-53, D-62]**
- **Penghapusan Siswa (Admin):** Mengikuti aturan kondisional `D-62` (merevisi `D-51`): jika siswa belum memiliki riwayat ujian, nilai, maupun relasi `RemedialGrant`, data dihapus permanen (*hard delete*) secara konsisten tanpa menyisakan data yatim; jika siswa sudah memiliki riwayat ujian, nilai, atau relasi `RemedialGrant` (aktif, kedaluwarsa, atau riwayat), dilakukan penonaktifan (*soft delete*, `is_active = FALSE`, `deactivated_at`) demi menjaga integritas riwayat ujian, rekap nilai guru, dan jejak pemberian remedial.
- **Siklus Hidup Ujian (Guru):** Guru memiliki opsi untuk **Mengarsipkan** (disembunyikan dari daftar aktif, nilai tetap tersimpan) atau **Menghapus Permanen** ujian yang sudah digunakan (`D-53`).
- **Penonaktifan Guru (Admin):** Jika akun guru dinonaktifkan, Admin tetap dapat melihat riwayat ujian dan penilaian guru tersebut, serta memiliki opsi mengarsipkan atau menghapusnya (`D-52`).
- **Jawaban & Percobaan:** Tidak pernah dihapus oleh penutupan akses operasional atau jam penguncian; jawaban terlambat tetap disimpan (`D-33`).

## 6. Perubahan skema
Hanya lewat migration berurutan; data lama tetap konsisten; seed dev terpisah dari produksi **[DITETAPKAN]**. Tidak ada migration pada tahap dokumentasi ini.
