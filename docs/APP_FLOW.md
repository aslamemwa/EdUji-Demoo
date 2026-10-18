# APP FLOW — EduExam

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
- Apakah `NOT_OPEN` dapat dijadwalkan terbuka otomatis: **[TERBUKA]** (OQ-16); baseline hanya menetapkan penguncian otomatis, bukan pembukaan otomatis.

## 3. Alur admin **[DITETAPKAN]**
1. **Login:** login → validasi server → dashboard admin.
2. **Dashboard & Modul Terpisah:** akun guru; kelas dan roster siswa (`Student`); mata pelajaran; wadah ujian dan kontrol akses kelas (`ExamClassAccess`); pemantauan pengerjaan ujian (status `ExamAttempt`, **bukan fitur absensi kehadiran tersendiri**); sesi operasional; penilaian, keputusan pengecualian terlambat, publikasi & ekspor laporan; audit log & peristiwa keamanan; notifikasi; pengaturan (termasuk profil sekolah `schoolName` dan zona waktu).
3. **Manajemen dan kontrol akses ujian (`ExamClassAccess`):** pilih ujian/kelas → lihat status akses per kelas → tindakan tersedia oleh admin: `NOT_OPEN`→buka; `OPEN`→tutup sementara/selesaikan; `ACCESS_CLOSED`→buka kembali/selesaikan; `COMPLETED`→lihat riwayat (atau tindakan khusus admin yang diaudit).
4. **Pengaturan sesi operasional:** buka pengaturan → tentukan satu jam penguncian global → simpan → backend memvalidasi dan menerapkan.
   - Satu jam penguncian global yang dapat dikonfigurasi **[DITETAPKAN, OQ-01]**; zona waktu sekolah di Bima adalah `Asia/Makassar` (WITA) **[DITETAPKAN, OQ-02]**; pukul `16.00 WITA` dipakai hanya sebagai contoh visual sementara dan nilai default jam sekolah yang belum dikonfirmasi tetap ditandai **[TERBUKA]** (OQ-01).
   - Sebelum batas: akses mengikuti kombinasi `ExamClassAccess`, `RemedialGrant`, dan `ExamAttempt`.
   - Setelah batas: mulai ujian biasa baru ditolak; **percobaan yang sedang berlangsung (`IN_PROGRESS`) tidak otomatis diputus**; admin tetap bisa menutup ujian secara manual; jawaban lokal tidak dihapus **[DITETAPKAN, OQ-05/R-14]**.
   - Izin remedial valid yang mengizinkan di luar jam operasional mengikuti aturan pengecualian.
   - Bila server tidak dapat memvalidasi: akses ujian baru ditolak **[DITETAPKAN, OQ-04]**.
5. **Keputusan pengecualian dan tindakan khusus:** buka pengajuan pengecualian per `ExamAttempt` dari guru → setujui atau tolak disertai alasan (dicatat di audit log; jawaban tetap tersimpan apa pun hasilnya; keputusan menentukan apakah percobaan diproses lebih lanjut ke penilaian) **[DITETAPKAN, OQ-10/R-12]**; tindakan khusus mengubah `COMPLETED` dengan alasan, diaudit **[DITETAPKAN, OQ-09]**.

## 4. Alur guru **[DITETAPKAN]**
Login → dashboard → fitur.
- **Bank soal:** daftar → cari/filter → buat/edit → validasi → simpan → pratinjau.
- **Wadah ujian (pembuatan & penyusunan soal) **[DITETAPKAN, OQ-30]**:** daftar ujian → buat wadah ujian (judul, mata pelajaran, kelas target) → pilih soal dari bank soal atau buat soal baru (service yang sama) → simpan wadah ujian (status akses kelas tetap `NOT_OPEN` sampai dibuka admin).
- **Pemantauan & Penilaian hasil ujian:** pilih kelas → pilih ujian → daftar percobaan siswa (`ExamAttempt`) dengan pembedaan eksplisit antara **nilai sementara otomatis (`provisional_score`)**, **jawaban perlu diperiksa (`NEEDS_REVIEW` & Esai)**, dan **nilai akhir (`final_score`)** → detail jawaban → pemeriksaan manual → simpan nilai (koreksi tercatat). Kewenangan memublikasikan hasil dan aturan publikasi nilai sementara ditandai **[TERBUKA]** (`OQ-18`, `OQ-12`).
- **Pengecualian jawaban terlambat **[DITETAPKAN, OQ-10/R-12]**:** lihat percobaan (`ExamAttempt`) dengan jawaban berpenanda terlambat → ajukan pengecualian per `ExamAttempt` disertai alasan → admin menyetujui atau menolak dengan alasan dan audit log → notifikasi dikirim; jawaban tetap tersimpan apa pun hasilnya.
- **Remedial **[DITETAPKAN, OQ-11/R-15]**:** pilih kelas → pilih siswa dari roster `Student` → pilih ujian → konfigurasi izin (1 siswa, 1 ujian, 1 percobaan tambahan; masa berlaku: **sampai akhir hari sekolah** atau **pilih tanggal/jam kedaluwarsa**; opsi izin di luar jam operasional **nonaktif secara default**) → tinjau ringkasan izin & riwayat izin aktif (cegah duplikat) → konfirmasi → server menyimpan izin. Guru dapat **mencabut izin sebelum digunakan**.
- **Notifikasi:** lonceng → pusat notifikasi → detail → halaman terkait → tandai dibaca.
- Guru dapat memilih kelas apa pun (semua kelas terlihat).

## 5. Alur siswa **[DITETAPKAN]**
Pilih tingkat kelas (3–6) → pilih kelompok (A/B) → daftar ujian → pilih ujian tersedia → masukkan nama (tanpa login, kata sandi, PIN, QR code, atau nomor absensi) → validasi pencocokan server terhadap roster `Student` → mulai → jawab → sinkronisasi → konfirmasi kirim → konfirmasi resmi server → lihat konfirmasi dan skor sementara jika tersedia / hasil setelah dipublikasikan (`OQ-18`).

Jika sesi operasional terkunci:
- Daftar ujian biasa tidak menawarkan akses mulai baru.
- Tampilkan penjelasan singkat bahwa sesi telah ditutup.
- Jika ada izin remedial valid (dengan izin luar jam aktif), tampilkan **hanya** ujian yang diizinkan untuk siswa, ujian, dan percobaan tersebut.
- Siswa yang **sudah memulai dan sedang mengerjakan (`IN_PROGRESS`)** saat jam penguncian tiba tidak otomatis diputus oleh jam penguncian **[DITETAPKAN, OQ-05/R-14]**.

Pencocokan nama siswa tanpa pemilihan diam-diam **[DITETAPKAN, OQ-14, OQ-31]**:
- Nama diketik siswa dan dicocokkan dengan roster `Student` yang dikelola admin pada kelas terkait; **server tidak membuat record siswa baru secara otomatis dari ketikan bebas** dan **tidak memilih identitas secara diam-diam**.
- **Kondisi 1 — Salah ketik / tidak ditemukan:** tampilkan pesan ramah anak agar siswa memeriksa ejaan namanya atau bertanya kepada pengawas/guru (tanpa menampilkan seluruh daftar siswa sekelas).
- **Kondisi 2 — Nama ganda pada kelas yang sama:** sistem menolak memilih salah satu siswa secara diam-diam dan menampilkan penanganan eksplisit bahwa terdapat lebih dari satu siswa dengan nama tersebut di kelas itu; mekanisme penyelesaian spesifik pada roster (tanpa mewajibkan `full_name` unik sebagai keputusan final dan tanpa nomor absensi/QR/PIN) ditandai **[TERBUKA]** (`OQ-31`).
- **Kondisi 3 — Percobaan sudah digunakan:** tampilkan informasi jelas bahwa ujian sudah pernah dikirim dan arahkan untuk meminta izin remedial kepada guru bila akan mengikuti ujian ulang.
- **Tampilan hasil kepada siswa (`OQ-18`):** sistem membedakan secara jelas nilai sementara otomatis (`provisional_score`), jawaban perlu diperiksa (`NEEDS_REVIEW`), dan nilai akhir (`final_score`); siapa yang berwenang memublikasikan hasil serta apakah nilai sementara otomatis boleh dipublikasikan ditandai **[TERBUKA]** (`OQ-18`, `OQ-12`).

## 6. Alur gangguan **[DITETAPKAN]**

| Skenario | Alur |
|---|---|
| Internet terputus | simpan lokal → tandai belum tersinkron (`LOCAL_ONLY`/`SYNC_FAILED`) → retry saat jaringan tersedia (`SYNCING`) → validasi server → hasil (`SYNCED`) |
| Jam penguncian tiba saat mengerjakan | percobaan yang sedang berjalan tidak otomatis diputus; siswa dapat menyelesaikan dan mengirim; jawaban lokal tidak dihapus **[DITETAPKAN, OQ-05/R-14]** |
| Akses kelas ditutup (`ACCESS_CLOSED`) saat mengerjakan | pertahankan jawaban lokal → periksa status percobaan dan kebijakan server → tampilkan status → **jangan klaim berhasil sebelum konfirmasi server**. Jawaban yang tiba disimpan dan ditandai terlambat; guru dapat mengajukan pengecualian per `ExamAttempt` untuk diputuskan admin **[DITETAPKAN, OQ-08, OQ-10/R-12]** |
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
