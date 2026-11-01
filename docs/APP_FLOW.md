# APP FLOW — EdUji (sebelumnya nama sementara EduExam)

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)). Istilah mengikuti glosarium di [PRD.md](PRD.md).

## 1. Empat variabel status yang tidak boleh dicampur

| Sumbu / Variabel | Pemilik | Nilai |
|---|---|---|
| Status akses kelas ujian (`ExamClassAccess`) | Server (resmi) | `NOT_OPEN`, `OPEN`, `ACCESS_CLOSED`, `COMPLETED` |
| Kondisi sesi operasional (`OperationalSession`) | Server | terbuka / terkunci (menurut satu jam penguncian global dan zona waktu sekolah `Asia/Makassar`) |
| Izin remedial (`RemedialGrant`) | Server | `NONE` / `ACTIVE` (terikat 1 siswa roster, 1 ujian, 1 percobaan tambahan; opsi luar jam default nonaktif) / `USED` / `REVOKED` / `EXPIRED` |
| Status percobaan ujian (`ExamAttempt`) | Server | `NONE` / `IN_PROGRESS` / `SUBMITTED` |
| Status sinkronisasi jawaban | Android (lokal) + konfirmasi server | `LOCAL_ONLY`, `SYNCING`, `SYNCED`, `SYNC_FAILED` |

Akses siswa untuk memulai atau melanjutkan ujian = fungsi dari **kombinasi keempat variabel sisi server** (`ExamClassAccess`, `OperationalSession`, `RemedialGrant`, dan `ExamAttempt`) **[DITETAPKAN, OQ-32]**. Status `ExamClassAccess = OPEN` saja **tidak cukup** untuk mengizinkan mulai ujian baru. Jam perangkat siswa tidak dipakai.

## 2. Mesin status akses kelas ujian (`ExamClassAccess`) **[DITETAPKAN: transisi dari baseline 8.3 & OQ-32]**

```mermaid
stateDiagram-v2
    [*] --> NOT_OPEN
    NOT_OPEN --> OPEN: admin buka akses kelas
    OPEN --> ACCESS_CLOSED: admin tutup sementara kelas
    OPEN --> COMPLETED: admin selesaikan permanen kelas
    ACCESS_CLOSED --> OPEN: admin buka kembali kelas
    ACCESS_CLOSED --> COMPLETED: admin selesaikan permanen kelas
    COMPLETED --> [*]
```

- Status operasional utama berada pada `ExamClassAccess`, sedangkan `Exam` menyimpan metadata dan konfigurasi ujian **[DITETAPKAN, OQ-32]**.
- Saat guru membuat wadah ujian baru beserta kelas target, setiap `ExamClassAccess` kelas target diawali dengan `NOT_OPEN` (tidak otomatis terbuka untuk siswa) **[DITETAPKAN, OQ-30]**.
- `COMPLETED`: hanya lihat riwayat; perubahan status hanya melalui tindakan khusus admin yang diaudit dan disertai alasan **[DITETAPKAN, OQ-09]**.
- Penguncian otomatis operasional global **tidak** memindahkan `ExamClassAccess` ke `COMPLETED` dan dievaluasi sebagai lapisan terpisah bersama izin remedial **[DITETAPKAN, OQ-32]**.
- **Penjadwalan Otomatis & Prioritas Override Manual Admin [DITETAPKAN, D-52, D-59]:**
  - Admin dapat menentukan jadwal buka otomatis (uto_open_at) dan tutup otomatis (uto_close_at) per kelas.
  - **Preseden Override Manual:** Tindakan Buka/Tutup Manual oleh Admin memiliki prioritas tertinggi dan disimpan persisten (is_manual_override = TRUE, manual_override_status = 'LOCKED_CLOSED' | 'FORCE_OPEN'). Scheduler latar belakang otomatis mengecualikan record ini (WHERE is_manual_override = FALSE AND access_status != 'COMPLETED'), sehingga scheduler **tidak dapat membuka kembali ujian yang sengaja ditutup Admin**.
  - **Reset Override:** Admin dapat mengembalikan ujian ke jadwal otomatis kapan saja melalui aksi *Reset Override / Ikuti Jadwal Otomatis*, yang menghapus override (is_manual_override = FALSE) dan mengevaluasi status akses terkini secara instan.
  - **Kekebalan Status COMPLETED:** Status COMPLETED terlindungi mutlak dari perubahan otomatis oleh scheduler.

## 3. Alur admin **[DITETAPKAN]**
1. **Login:** login → validasi server → dashboard admin.
2. **Dashboard & Modul Terpisah:** akun guru; kelas dan siswa (`Student`) beserta salin roster antar-kelas (`D-51`); mata pelajaran; kontrol operasional akses kelas (`ExamClassAccess`) dengan jadwal otomatis opsional (`auto_open_at`/`auto_close_at`); pemantauan pengerjaan ujian (status `ExamAttempt`, **bukan absensi kehadiran**); audit log & peristiwa keamanan; notifikasi; pengaturan profil sekolah (`schoolName` dapat disunting Admin dengan nilai awal bawaan **`SDIT Al-Farih`** sesuai `D-61` yang memperbarui `D-55`; `appName` = **EdUji** dibakukan oleh sistem; zona waktu `Asia/Makassar` dikelola Admin; slot logo). Catatan: Admin **DILARANG menyunting nilai akademik siswa** (`D-50`).
3. **Manajemen dan kontrol akses ujian (ExamClassAccess):** pilih ujian/kelas $\rightarrow$ lihat status akses per kelas $\rightarrow$ tindakan tersedia oleh admin: NOT_OPEN buka; OPEN tutup sementara/selesaikan; ACCESS_CLOSED buka kembali/selesaikan; COMPLETED lihat riwayat (atau tindakan khusus admin yang diaudit). Admin dapat mengaktifkan override manual persisten, mengatur jadwal uto_open_at/uto_close_at, atau melakukan aksi *Reset Override* agar akses kembali mengikuti jadwal otomatis (D-59). Status COMPLETED kebal dari scheduler.
4. **Pengaturan sesi operasional:** buka pengaturan → tentukan satu jam penguncian global → simpan → backend memvalidasi dan menerapkan.
   - Satu jam penguncian global yang dapat dikonfigurasi **[DITETAPKAN, OQ-01]**; zona waktu sekolah di Bima adalah `Asia/Makassar` (WITA) **[DITETAPKAN, OQ-02]**; pukul `16.00 WITA` dipakai hanya sebagai contoh visual sementara dan nilai default jam sekolah yang belum dikonfirmasi tetap ditandai **[TERBUKA]** (OQ-01).
   - Sebelum batas: akses mengikuti kombinasi `ExamClassAccess`, `RemedialGrant`, dan `ExamAttempt`.
   - Setelah batas: mulai ujian biasa baru ditolak; **percobaan yang sedang berlangsung (`IN_PROGRESS`) tidak otomatis diputus**; admin tetap bisa menutup ujian secara manual; jawaban lokal tidak dihapus **[DITETAPKAN, OQ-05/R-14]**.
   - Izin remedial valid yang mengizinkan di luar jam operasional mengikuti aturan pengecualian.
   - Bila server tidak dapat memvalidasi: akses ujian baru ditolak **[DITETAPKAN, OQ-04]**.
5. **Tindakan operasional khusus, Kenaikan Kelas, & Pengelolaan Siswa:** Tindakan khusus mengubah status `COMPLETED` dengan alasan yang diaudit (`OQ-09`). Kenaikan kelas difasilitasi dengan fitur salin roster siswa antar-kelas (`D-51`). Kebijakan penghapusan siswa bersyarat (`D-62`, merevisi `D-51`): hard delete permanen jika siswa belum berriwayat ujian, dan soft delete/deaktivasi (`is_active = FALSE`) jika siswa sudah memiliki riwayat ujian/nilai agar arsip nilai tetap aman. Admin tidak mengoreksi nilai atau memutuskan penerimaan jawaban akademik, karena wewenang penilaian mutlak milik Guru (`D-50`, `D-63`).

## 4. Alur guru **[DITETAPKAN]**
Login → dashboard → fitur.
- **Bank soal:** daftar → cari/filter → buat/edit → validasi → simpan → pratinjau.
- **Wadah ujian (pembuatan & penyusunan soal) **[DITETAPKAN, OQ-30]**:** daftar ujian → buat wadah ujian (judul, mata pelajaran, kelas target) → pilih soal dari bank soal atau buat soal baru (service yang sama) → simpan wadah ujian (status akses kelas tetap `NOT_OPEN` sampai dibuka admin).
- **Pemantauan & Penilaian hasil ujian (`D-50`, `D-54`, `D-64`):** pilih kelas → pilih ujian → daftar percobaan siswa (`ExamAttempt`) dengan pembedaan antara nilai sementara, butir belum diperiksa guru, dan nilai akhir. Soal pilihan ganda, benar/salah, dan jawaban singkat (trim + case-insensitive dengan multi-kunci alternatif, `D-64`) dinilai otomatis. Guru memeriksa esai dan jawaban ragu, mengoreksi nilai, menetapkan nilai akhir, dan memublikasikan hasil ujian (`D-50`).
- **Penanganan jawaban terlambat (`D-33`, `D-50`, `D-63`):** Seluruh jawaban terlambat tetap tersimpan di server dengan waktu terima server dan penanda `arrival_status = 'LATE'` (`D-33`). Butir otomatis tetap dihitung menghasilkan nilai sementara, sedangkan esai menunggu guru. Keputusan penilaian akademik berada 100% di bawah kewenangan guru (`D-50`, `D-63`). Mekanisme lama pengajuan izin ke Admin (`AnswerExceptionRequest`) dinyatakan superseded.
- **Siklus Hidup Ujian (`D-53`):** Guru dapat memilih untuk **Mengarsipkan** (disembunyikan dari daftar aktif, nilai tetap tersimpan) atau **Menghapus Permanen** ujian yang sudah digunakan.
- **Remedial **[DITETAPKAN, OQ-11/R-15]**:** pilih kelas → pilih siswa dari roster `Student` → pilih ujian → konfigurasi izin (1 siswa, 1 ujian, 1 percobaan tambahan; masa berlaku: **sampai akhir hari sekolah** atau **pilih tanggal/jam kedaluwarsa**; opsi izin di luar jam operasional **nonaktif secara default**) → tinjau ringkasan izin & riwayat izin aktif (cegah duplikat) → konfirmasi → server menyimpan izin. Guru dapat **mencabut izin sebelum digunakan**.
- **Notifikasi:** lonceng → pusat notifikasi → detail → halaman terkait → tandai dibaca.
- Guru dapat memilih kelas apa pun (semua kelas terlihat).

## 5. Alur siswa **[DITETAPKAN, D-54, D-58]**
Alur masuk dan pengerjaan ujian siswa Android:
1. Siswa memilih Kelas.
2. Siswa memilih Nama dari daftar kelas.
3. Siswa memasukkan SATU ID permanen miliknya untuk verifikasi identitas (`D-58`).
4. Server memverifikasi kecocokan data tuple identitas `(class_id, student_id, full_name)`. Siswa bernama sama dibedakan semata-mata oleh 1 ID permanen ini.
5. Siswa memilih ujian yang tersedia → mulai pengerjaan → jawab soal (tersimpan instan di Room lokal) → sinkronisasi otomatis ke server → konfirmasi kirim → konfirmasi resmi server → melihat nilai sementara otomatis, jumlah butir yang belum diperiksa guru, dan keterangan edukatif bahwa nilai dapat berubah (`D-54`).

Verifikasi identitas satu ID permanen siswa (`D-58`):
- Siswa memilih Kelas → Memilih Nama dari daftar kelas → Memasukkan SATU ID permanen miliknya.
- Server memvalidasi tuple `(class_id, student_id, full_name)`. Siswa **tidak membuat ID sendiri** dan tidak ada ID ganda (`student_code` vs ID lain).
- **Penyelesaian Nama Kembar / Sama di Kelas yang Sama:** Dua siswa bernama sama dibedakan secara deterministik semata-mata oleh SATU ID permanen ini. Tidak ada constraint unik nama per kelas.
- **Kondisi 1 — ID Tidak Cocok / Salah Input:** Tampilkan pesan ramah anak bahwa ID tidak sesuai dengan nama yang dipilih.
- **Kondisi 2 — Percobaan Sudah Digunakan:** Tampilkan informasi jelas bahwa ujian sudah pernah dikirim dan arahkan untuk meminta izin remedial kepada guru.
- **Tampilan Hasil Siswa (`D-54`):** Menampilkan nilai sementara otomatis, jumlah butir esai/ragu yang masih menunggu pemeriksaan guru, dan keterangan edukatif bahwa nilai dapat berubah setelah guru selesai memeriksa seluruh jawaban.


## 6. Alur gangguan **[DITETAPKAN]**

| Skenario | Alur |
|---|---|
| Internet terputus | simpan lokal → tandai belum tersinkron (`LOCAL_ONLY`/`SYNC_FAILED`) → retry saat jaringan tersedia (`SYNCING`) → validasi server → hasil (`SYNCED`) |
| Jam penguncian tiba saat mengerjakan | percobaan yang sedang berjalan tidak otomatis diputus; siswa dapat menyelesaikan dan mengirim; jawaban lokal tidak dihapus **[DITETAPKAN, OQ-05/R-14]** |
| Akses kelas ditutup (`ACCESS_CLOSED`) saat mengerjakan | pertahankan jawaban lokal → periksa status percobaan dan kebijakan server → tampilkan status → **jangan klaim berhasil sebelum konfirmasi server**. Jawaban yang tiba disimpan dan ditandai terlambat (`arrival_status = 'LATE'`, `D-33`). Butir otomatis menghasilkan nilai sementara, esai menunggu guru, dan wewenang penilaian akademik berada 100% pada Guru tanpa izin Admin (`D-50`, `D-63`) |
| Ujian `COMPLETED` | tolak percobaan baru → pertahankan data lokal → jawaban yang tiba disimpan untuk ditinjau dan dicatat sebagai kedatangan terlambat **[DITETAPKAN, OQ-09]** |
| Remedial | guru beri izin (1 siswa, 1 ujian, 1 percobaan tambahan) → backend simpan → aplikasi memuat izin → akses hanya untuk siswa dan ujian yang ditentukan **[DITETAPKAN, OQ-11/R-15]** |
| Restart aplikasi | pulihkan data lokal dan antrean sinkronisasi → lanjutkan retry |
| Server tidak dapat memvalidasi (saat mulai atau pada batas waktu) | akses ujian baru ditolak; jawaban lokal siswa yang sedang mengerjakan dipertahankan dan diantre; jam perangkat bukan otoritas **[DITETAPKAN, OQ-04]** |

## 7. Alur sinkronisasi offline (ringkas)

```mermaid
sequenceDiagram
    participant S as Siswa (Android)
    participant L as Penyimpanan lokal
    participant API as Backend
    S->>L: simpan jawaban (LOCAL_ONLY, kunci idempotensi)
    L->>API: kirim (SYNCING)
    alt server konfirmasi
        API-->>L: diterima (SYNCED)
    else gagal / jaringan putus
        L-->>S: SYNC_FAILED, jawaban tetap tersimpan, retry
    else akses ditutup / COMPLETED
        API-->>L: keputusan kebijakan (OQ-08/09), dicatat sebagai kedatangan terlambat
    end
```
Server mengambil keputusan; lokal tidak dihapus oleh penutupan akses. Kebijakan rinci di [ARCHITECTURE.md](ARCHITECTURE.md) §6.
