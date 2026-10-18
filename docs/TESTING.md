# TESTING — EduExam

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)). Alat/framework tes mengikuti stack yang masih berstatus rekomendasi (OQ-19).

## 1. Prinsip
- Tes otomatis untuk aturan bisnis penting **[DITETAPKAN]**.
- Jangan menyatakan target kapasitas terpenuhi sebelum hasil pengujian tersedia **[DITETAPKAN]**.
- Perubahan perilaku memperbarui tes dan dokumentasi.
- Tes yang bergantung pada keputusan terbuka ditulis setelah keputusan dikunci; sebelum itu hanya ditandai sebagai placeholder dokumentasi, bukan perilaku.

## 2. Cakupan minimum (baseline §20) dan kasus kunci

| Area | Kasus | Bergantung pada |
|---|---|---|
| Aturan status akses kelas ujian (unit) | Semua transisi sah pada `ExamClassAccess`: `NOT_OPEN`→`OPEN`, `OPEN`→`ACCESS_CLOSED`/`COMPLETED`, `ACCESS_CLOSED`→`OPEN`/`COMPLETED`; transisi tak sah ditolak; `COMPLETED` permanen (kecuali tindakan khusus admin yang diaudit); status `OPEN` saja tidak cukup tanpa evaluasi `OperationalSession`, `RemedialGrant`, dan `ExamAttempt` | OQ-32, R-04, OQ-09 |
| Hak akses | Admin (pembukaan akses operasional, penguncian global, persetujuan pengecualian, data master, audit log), guru (melihat semua kelas; membuat wadah ujian dengan status awal `NOT_OPEN`; menyusun soal; memeriksa nilai; membuat/mencabut remedial), siswa; guru tidak membuka akses operasional ke siswa; siswa tidak melihat kunci/data orang lain | OQ-06, OQ-30, OQ-12 |
| Akses per kelas | `ExamClassAccess`: status operasional utama per kelas; membuka satu kelas tidak membuka kelas lain; siswa kelas lain tetap ditolak | OQ-03, OQ-32 |
| Remedial | 1 izin = 1 siswa (`Student` roster) + 1 ujian + 1 percobaan tambahan; siswa lain tetap ditolak; percobaan baru record terpisah; percobaan lama tidak tertimpa; izin ganda dicegah; masa berlaku (akhir hari sekolah / pilih tanggal-jam); pencabutan sebelum dipakai; izin luar jam operasional nonaktif default | OQ-11/R-15 |
| Pencocokan identitas nama | Cocokkan ketikan nama ke roster `Student` admin; **tidak membuat siswa baru dari ketikan bebas**; **tidak memilih identitas secara diam-diam saat ada nama ganda**; tampilkan pesan jelas untuk (1) nama tidak ditemukan/salah ketik, (2) nama ganda di kelas yang sama, dan (3) percobaan sudah digunakan; tanpa login/sandi/QR/nomor absensi | OQ-14, OQ-31 |
| Penguncian otomatis | Satu jam global; sebelum/saat/sesudah jam kunci (waktu server); mulai ujian baru ditolak setelah jam; **percobaan yang sedang berlangsung (`IN_PROGRESS`) tidak otomatis diputus**; admin tetap dapat menutup manual; tidak ada timer durasi per siswa; tidak mengubah `ExamClassAccess` menjadi `COMPLETED`; jam perangkat diabaikan | OQ-01, OQ-05/R-14 |
| Batas waktu dan zona waktu | Tepat di batas; pergantian hari; timestamp UTC vs zona waktu sekolah di Bima (`Asia/Makassar` / WITA); server tidak dapat memvalidasi → akses baru ditolak, jawaban lokal dipertahankan | OQ-02, OQ-04 |
| Retry dan idempotensi | Kirim ulang jawaban sama → satu record; kirim ulang finalisasi; notifikasi tidak ganda | |
| Jawaban tertunda & pengecualian | Tiba setelah `ACCESS_CLOSED` atau `COMPLETED`; disimpan dan ditandai terlambat; pengajuan pengecualian **per `ExamAttempt`** oleh guru dengan alasan; keputusan setujui/tolak oleh admin dengan alasan & `AuditLog`; **jawaban tetap tersimpan apa pun hasilnya**; keputusan menentukan pemrosesan lanjut percobaan | OQ-08, OQ-09, OQ-10/R-12 |
| Notifikasi | Pembuatan idempoten; status baca di server; jumlah belum dibaca benar | |
| Penilaian & publikasi hasil | PG/BS otomatis; jawaban singkat normalisasi; ketidakpastian → `NEEDS_REVIEW`; esai manual; koreksi tercatat; pembedaan eksplisit nilai sementara otomatis (`provisional_score`), jawaban perlu diperiksa (`NEEDS_REVIEW`), dan nilai akhir (`final_score`); aturan tampil hasil setelah dipublikasikan serta kewenangan publikasi & nilai sementara mengikuti keputusan `OQ-18` dan `OQ-12` | OQ-12, OQ-15, OQ-18 |
| Profil sekolah | Mengubah `schoolName` (nilai awal SDIT Al-Farih) dan zona waktu (`Asia/Makassar`) tampil di web, Android, ekspor tanpa mengubah `appName` dan tanpa hardcode di UI | OQ-13, OQ-02 |
| Migration | Naik berurutan; data lama konsisten; seed terpisah dari produksi | |
| End-to-end utama | Guru buat wadah ujian (`NOT_OPEN`) → Admin buka akses kelas (`OPEN`) → Siswa ketik nama (cocok roster) & kerjakan → Kirim → Guru periksa → Ekspor; alur remedial & pengecualian terlambat penuh | |
| Jaringan terputus dan restart | Putus saat mengerjakan; restart aplikasi memulihkan data lokal dan antrean; status sinkronisasi benar | |
| Penutupan saat mengerjakan | Jawaban lokal tetap ada; UI tidak mengklaim terkirim sebelum konfirmasi server | OQ-08 |
| Ekspor | Dua ekspor Excel sesuai data server dan hak akses; kunci hanya sesuai kewenangan | |
| Keamanan | Endpoint ditolak tanpa sesi/peran; kunci tidak bocor; sesi dicabut saat akun nonaktif/reset | OQ-07 |
| Konsistensi lintas klien | Web dan Android memperoleh keputusan akses yang sama dari backend | |

## 3. Pengujian beban **[DITETAPKAN]**
- Bertahap: 10 → 30 → 100 → 200 → 300 pengguna virtual.
- Skenario: daftar ujian, mulai, ambil soal (termasuk gambar), kirim jawaban berulang, finalisasi serentak (beban puncak saat banyak siswa mengirim), polling notifikasi.
- Target waktu respons dan tingkat gagal **[TERBUKA]**: ditetapkan dari pengukuran (OQ-20). Hasil dilaporkan apa adanya.
- Target biaya Rp0 divalidasi terhadap hasil beban dan batas hosting yang dipilih.

## 4. Data dan lingkungan tes
- Seed pengembangan terpisah dari produksi.
- Data contoh ditandai eksplisit.
- Delapan kelompok kelas tersedia di data tes; skenario nama ganda dalam satu kelas (OQ-14).

## 5. Kriteria selesai fitur **[REKOMENDASI]**
Aturan bisnis ber-tes; kontrak API dan DATA_MODEL cocok; dokumentasi diperbarui; keputusan baru dicatat di DECISION_LOG; laporan perubahan berisi file, alasan, dampak, tes yang dijalankan, sisa pekerjaan.
