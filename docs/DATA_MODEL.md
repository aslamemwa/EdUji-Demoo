# DATA MODEL — EduExam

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
Tambahan yang disetujui: `SchoolProfile` dan `ExamClassAccess` (`R-09`), serta `AnswerExceptionRequest` (`R-12`, pengajuan pengecualian per `ExamAttempt`). `FileAsset` **ditunda untuk MVP** (`R-09`); referensi berkas tetap disimpan pada `Question` dan kontrol akses didokumentasikan.

### 2.1 `SchoolProfile` **[DITETAPKAN, disetujui R-09, OQ-02, OQ-29]**
Tujuan: menyimpan `schoolName` dan zona waktu sekolah terpisah dari `appName`.
Field kandidat: `id`, `school_name` (wajib, dapat diubah; **nilai awal SDIT Al-Farih**; jangan hardcode ke UI), `timezone` (zona waktu IANA; **nilai awal `Asia/Makassar`** untuk lokasi Bima), `updated_by`, `updated_at`. Satu record aktif. `appName` (**EduExam** sebagai nama produk sementara untuk eksplorasi visual; bersyarat pemeriksaan merek DJKI, fallback **EdUji**) adalah konfigurasi produk, bukan data sekolah.
Audit: perubahan dicatat di `AuditLog`.

### 2.2 `User` (admin dan guru) **[DITETAPKAN]**
Tujuan: akun individual admin/guru. Siswa **bukan** `User` pada MVP.
Field kandidat: `id`, `name`, `login_identifier` (unik; bentuk OQ-07), `password_hash`, `role` (`ADMIN`|`TEACHER`), `is_active`, `must_change_password`, `last_login_at`, timestamp.
Aturan: kata sandi di-hash aman; nonaktif/reset mencabut sesi (REKOMENDASI). Hapus: nonaktifkan, jangan hapus fisik bila ada referensi (OQ-24).

### 2.3 `ClassGroup` **[DITETAPKAN]**
Delapan nilai: 3A,3B,4A,4B,5A,5B,6A,6B. Field kandidat: `id`, `grade_level` (3–6), `group_code` (A|B), `label`. Unik (`grade_level`,`group_code`).

### 2.4 `Student` **[DITETAPKAN, OQ-14, OQ-31; mekanisme penyelesaian nama ganda TERBUKA pada OQ-31]**
Tujuan: roster identitas siswa untuk kelas, percobaan, dan remedial yang dikelola admin. Tanpa akun, kata sandi, PIN, QR code, maupun nomor absensi (Baseline §7).
Field kandidat: `id`, `class_group_id`, `full_name`, `normalized_name` (untuk pencocokan ketikan), `is_active` (serta opsi field pembeda bila diperlukan, **[TERBUKA]** `OQ-31`).
Aturan **[DITETAPKAN, OQ-31]**:
- Siswa mengetik nama di Android dan backend **mencocokkannya dengan roster `Student` yang dikelola admin**.
- **Jangan membuat record `Student` otomatis dari ketikan bebas.**
- **Jangan memilih identitas secara diam-diam** ketika ketikan siswa cocok dengan lebih dari satu `Student` pada kelas yang sama; tampilkan kondisi nama ganda, salah ketik, dan nama tidak ditemukan secara eksplisit. Nama bukan primary key dan **bukan autentikasi yang kuat**.
- **Catatan Keputusan Terbuka (`[TERBUKA, OQ-31]`):** Sistem tidak langsung mewajibkan `full_name` unik sebagai keputusan final; mekanisme spesifik penyelesaian nama ganda pada roster kelas (tanpa nomor absensi, QR code, PIN, atau metode autentikasi lain di luar baseline) masih berstatus **[TERBUKA]**.

### 2.5 `Subject` **[DITETAPKAN]**
`id`, `name`, `is_active`. Satu sistem mata pelajaran saja (tidak ada duplikat).

### 2.6 `Question` dan `QuestionOption` **[DITETAPKAN]**
`Question`: `id`, `subject_id`?, `type` (`MULTIPLE_CHOICE`|`TRUE_FALSE`|`SHORT_ANSWER`|`ESSAY`), `text`, `weight`, `answer_key` sesuai tipe (jangan terkirim ke siswa), `attachment_ref` opsional (referensi berkas, bukan biner; `FileAsset` ditunda), `created_by`, metadata. Aturan normalisasi jawaban singkat: OQ-15.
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

### 2.8 `ExamClassAccess` **[DITETAPKAN, disetujui R-09, OQ-03, OQ-32]**
Tujuan: pemegang **status operasional utama ujian per kelas** (satu record per pasangan `exam_id` + `class_group_id`).
Field kandidat: `id`, `exam_id`, `class_group_id`, `access_status` (`NOT_OPEN`|`OPEN`|`ACCESS_CLOSED`|`COMPLETED`, R-04; label UI awal Tahap 3: *Belum Dibuka*, *Sedang Dibuka*, *Akses Ditutup*, *Selesai*, `D-48`), `opened_at`/`closed_at`/`completed_at` (UTC), `updated_by`. Unik (`exam_id`,`class_group_id`).
Aturan: dievaluasi bersama aturan penguncian operasional global (`OperationalSession`), izin remedial (`RemedialGrant`), dan status percobaan (`ExamAttempt`). Status `OPEN` saja tidak cukup untuk mengizinkan mulai ujian baru. Perubahan dari `COMPLETED` hanya melalui tindakan khusus admin yang diaudit (`OQ-09`).

### 2.9 `OperationalSession` **[DITETAPKAN, OQ-01, OQ-02, OQ-05/R-14, OQ-32]**
Tujuan: konfigurasi penguncian operasional global setelah jam sekolah.
Field kandidat: `id`, `lock_time` (jam penguncian dalam zona waktu sekolah `SchoolProfile.timezone`; pukul `16.00 WITA` dipakai hanya sebagai contoh visual sementara dan **nilai default jam sekolah yang belum dikonfirmasi tetap ditandai `[TERBUKA]` pada OQ-01**; jangan hardcode ke UI), `is_manually_closed` (admin menutup sesi operasional untuk seluruh kelas), `updated_by`, timestamp (UTC).
Aturan **[DITETAPKAN]**:
- Bukan timer durasi per siswa.
- Tidak mengubah `ExamClassAccess.access_status` menjadi `COMPLETED`.
- Dievaluasi dengan waktu server dan zona waktu sekolah (`Asia/Makassar`).
- Mencegah ujian baru dimulai setelah jam penguncian, tetapi **tidak otomatis memutus percobaan yang sedang berlangsung (`IN_PROGRESS`)** (`OQ-05/R-14`); admin tetap dapat menutup ujian secara manual.

### 2.10 `ExamAttempt` **[DITETAPKAN, OQ-10/R-12; detail kewenangan/mekanisme publikasi TERBUKA pada OQ-18 & OQ-12]**
Satu percobaan siswa pada suatu ujian.
Field kandidat: `id`, `exam_id`, `class_group_id`, `student_id`, `attempt_number`, `remedial_grant_id` (nullable; terisi jika percobaan dibuat via izin remedial), `started_at` (server), `submitted_at` (server, setelah konfirmasi), `state` (mis. `IN_PROGRESS`|`SUBMITTED`; nama final R-06), `has_late_answers` (boolean), `late_processing_status` (mis. `NORMAL`|`LATE_NEEDS_EXCEPTION`|`EXCEPTION_PENDING`|`EXCEPTION_APPROVED`|`EXCEPTION_REJECTED`; nama final R-06), `provisional_score` (skor otomatis sementara), `grading_state` (membedakan apakah masih ada jawaban `NEEDS_REVIEW`/Esai yang perlu diperiksa vs sudah selesai diperiksa), `final_score` (nilai akhir setelah pemeriksaan yang diperlukan selesai).
Aturan: record terpisah per percobaan; tidak ditimpa. Unik (`exam_id`,`student_id`,`attempt_number`). Batas default 1 percobaan. State percobaan terpisah dari status akses kelas ujian dan status sinkronisasi. Nilai sementara otomatis (`provisional_score`) dan nilai akhir (`final_score`) adalah dua konsep berbeda dan tidak boleh disamakan. Siapa yang berwenang memublikasikan hasil serta apakah nilai sementara otomatis boleh dipublikasikan berstatus **[TERBUKA]** (`OQ-18`, `OQ-12`). Pengecualian jawaban terlambat diajukan dan diputuskan pada tingkat `ExamAttempt` (`OQ-10/R-12`).

### 2.11 `Answer` **[DITETAPKAN, OQ-08, OQ-09, OQ-10]**
Field kandidat: `id` (atau kunci idempotensi dari klien), `exam_attempt_id`, `question_id`, `answer_value`/`selected_option_id`, `received_at` (waktu server), `client_created_at` (informasi saja, tidak tepercaya), `arrival_flag` (tepat waktu / terlambat setelah `ACCESS_CLOSED` / setelah `COMPLETED`; nama final R-06), `auto_score`, `review_state` (`NEEDS_REVIEW`|`AUTO_GRADED`|`REVIEWED`; R-06), `final_score`, `graded_by`.
Aturan:
- Unik (`exam_attempt_id`,`question_id`) atau memakai kunci idempotensi sehingga retry tidak menggandakan; **tidak pernah dihapus karena penutupan akses atau jam penguncian**.
- Jawaban terlambat dan jawaban setelah `COMPLETED` tetap disimpan dan ditandai; apakah percobaan dapat diproses lebih lanjut ke penilaian ditentukan oleh keputusan `AnswerExceptionRequest` pada `ExamAttempt` (`OQ-10/R-12`).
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
Field kandidat: `id`, `recipient_user_id` (atau peran), `type`, `title`/`summary`, `detail`, `related_class_group_id`, `related_exam_id`, `link_target`, `event_key` (kunci idempotensi pembuatan), `created_at`, `read_at`. Status baca di server. Tipe: pengiriman ujian, jawaban perlu diperiksa, pengajuan/keputusan pengecualian jawaban terlambat, remedial, peristiwa keamanan, perubahan akses ujian. Notifikasi siswa hanya dalam aplikasi.

### 2.14 `SecurityEvent` **[DITETAPKAN]**
Field kandidat: `id`, `exam_attempt_id`, `student_id`, `event_type` (mis. perpindahan aplikasi terdeteksi; mekanisme OQ-17), `occurred_at` (server terima), `client_reported_at` (tidak tepercaya), `detail`. Bukan bukti pasti kecurangan.

### 2.15 `AuditLog` **[DITETAPKAN]**
Mencatat perubahan penting: status akses kelas ujian (`ExamClassAccess`), tindakan khusus pada `COMPLETED`, konfigurasi sesi operasional, pemberian/pencabutan remedial, koreksi nilai, akun, profil sekolah, serta pengajuan dan keputusan pengecualian jawaban terlambat (`AnswerExceptionRequest`). Field kandidat: `id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `reason`?, `before`/`after`, `occurred_at`. Append-only.

### 2.16 `FileAsset` **[DITUNDA untuk MVP, R-09]**
Ditunda. Untuk MVP referensi berkas gambar soal disimpan pada `Question.attachment_ref`; database tidak menyimpan biner **[DITETAPKAN]**. Kontrol akses berkas tetap didokumentasikan (ARCHITECTURE bagian 9, SECURITY bagian 10). Entitas terpisah dapat ditambahkan nanti melalui keputusan baru dan migration.

### 2.17 `AnswerExceptionRequest` **[DITETAPKAN, OQ-10/R-12]**
Tujuan: mencatat pengajuan pengecualian jawaban terlambat **per `ExamAttempt`** oleh guru dan keputusan persetujuan/penolakan oleh admin disertai alasan serta jejak `AuditLog`.
Field kandidat: `id`, `exam_attempt_id` (FK ke `ExamAttempt`), `proposed_by` (guru), `proposed_reason` (wajib), `proposed_at` (UTC), `decision` (`PENDING`|`APPROVED`|`REJECTED`), `decided_by` (admin, nullable sampai diputuskan), `decided_at` (UTC, nullable), `decision_reason` (wajib saat diputuskan).
Aturan **[DITETAPKAN, OQ-10/R-12]**:
- Diajukan per `ExamAttempt` oleh guru dan diputuskan oleh admin.
- Jawaban terlambat pada `Answer` tetap disimpan apa pun hasil keputusannya.
- Keputusan (`APPROVED` vs `REJECTED`) menentukan apakah `ExamAttempt` tersebut dapat diproses lebih lanjut ke penilaian sesuai kebijakan yang disetujui.
- Setiap pengajuan dan keputusan wajib mencatat entri di `AuditLog`.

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
    ExamAttempt ||--o{ AnswerExceptionRequest : diajukan_pengecualian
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
| Status keputusan pengecualian (`AnswerExceptionRequest`) | `PENDING`, `APPROVED`, `REJECTED` | ditetapkan konsepnya (OQ-10/R-12); kode enum di kontrak (R-06) |
| Opsi kedaluwarsa remedial (`RemedialGrant`) | sampai akhir hari sekolah / tanggal-jam dipilih | ditetapkan konsepnya (OQ-11/R-15); kode enum di kontrak (R-06) |
| Tipe soal | pilihan ganda, benar/salah, jawaban singkat, esai | ditetapkan (kode enum rekomendasi) |
| Peran | admin, guru (siswa bukan akun) | ditetapkan |

## 5. Aturan penghapusan **[REKOMENDASI; OQ-24]**
- Jawaban, percobaan, audit, security event: tidak dihapus oleh operasi biasa; penutupan akses tidak menghapus apa pun.
- Entitas master (guru, siswa, mata pelajaran, soal) cenderung dinonaktifkan/diarsipkan jika sudah punya referensi.
- Retensi data dan log sesuai kebijakan retensi (OQ-22).

## 6. Perubahan skema
Hanya lewat migration berurutan; data lama tetap konsisten; seed dev terpisah dari produksi **[DITETAPKAN]**. Tidak ada migration pada tahap dokumentasi ini.
