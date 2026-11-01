# API CONTRACT — EdUji

Legenda: **[DITETAPKAN]**, **[REKOMENDASI]**, **[KONFIRMASI]**, **[TERBUKA]** (lihat [README](../README.md)).

> **Tahap dokumentasi:** dokumen ini menetapkan aturan kontrak dan **kapabilitas** yang harus ada. Path endpoint, skema request/response rinci, dan OpenAPI **belum** didefinisikan dan akan dibuat pada tahap kontrak (sebelum frontend dihubungkan ke backend). Tidak ada endpoint yang dibuat saat ini.

## 1. Aturan kontrak **[DITETAPKAN]**
Sebelum frontend terhubung ke backend, kontrak harus mendokumentasikan: endpoint, HTTP method, request schema, response schema, kode galat, aturan autentikasi/otorisasi, pagination dan filter, aturan idempotensi, versi kontrak. Frontend tidak boleh membuat struktur response sendiri. OpenAPI **[REKOMENDASI]**.

Awalan sumber daya konsisten, contoh baseline: `/api/v1/exams` (hanya contoh gaya penamaan).

## 2. Klien dan jenis otorisasi

| Klien | Autentikasi | Catatan |
|---|---|---|
| Website admin | Sesi akun (mekanisme OQ-07) | peran `ADMIN` |
| Website guru | Sesi akun | peran `TEACHER`; dapat melihat semua kelas |
| Android siswa | **Tanpa akun individual** pada MVP | akses dibatasi oleh kelas + status ujian + sesi operasional + izin remedial; mekanisme melindungi endpoint siswa (mis. token klien/perangkat) **[TERBUKA]** OQ-14/OQ-27 |

## 3. Kapabilitas yang harus dicakup (bukan daftar endpoint final)

Kolom peran: A=admin, G=guru, S=siswa (Android), —=tidak diizinkan. Sel yang bertanda `?` bergantung pada OQ.

| Kapabilitas | A | G | S | Catatan |
|---|---|---|---|---|
| Login/logout/ganti sandi/reset oleh admin | ✔ | ✔ | — | OQ-07 REKOMENDASI (angka 10 jam / 7 hari perlu konfirmasi) |
| Profil sekolah: baca (`schoolName`, `appName`, `timezone`) | ✔ | ✔ | ✔ | siswa perlu nama sekolah untuk layar awal; zona waktu `Asia/Makassar` |
| Profil sekolah: ubah nama sekolah, zona waktu & logo | ✔ | — | — | Admin dapat mengubah `schoolName` (bawaan `SDIT Al-Farih`), zona waktu & logo (`D-61` memperbarui `D-55`) |
| Kelola akun guru | ✔ | — | — | |
| Kelola kelas, siswa (`Student`), salin roster | ✔ | baca | — | Admin kelola siswa & 1 ID permanen (`D-58`); salin roster antar-kelas (`D-51`); penghapusan bersyarat `D-62` (*hard delete* jika tanpa riwayat ujian/nilai/remedial; *soft delete* jika ada riwayat ujian, nilai, atau relasi `RemedialGrant`) |
| Daftar kelas/kelompok (publik klien siswa) | ✔ | ✔ | ✔ | |
| Bank soal (CRUD, pratinjau) | ? | ✔ | — | guru menyusun soal (OQ-06, OQ-30) |
| Buat wadah ujian (judul, mata pelajaran, kelas target, soal) | ✔ | ✔ | — | OQ-30 DITETAPKAN: membuat wadah tidak otomatis membuka akses (`ExamClassAccess = NOT_OPEN`) |
| Kelola akses operasional kelas (`ExamClassAccess`) | ✔ | — | — | Admin kendalikan status manual & opsi jadwal otomatis `auto_open_at`/`auto_close_at` |
| Tindakan khusus mengubah status `COMPLETED` (diaudit, dengan alasan) | ✔ | — | — | OQ-09 DITETAPKAN |
| Konfigurasi satu jam penguncian global & tutup sesi seluruh kelas | ✔ | — | — | OQ-01, OQ-05/R-14 DITETAPKAN |
| Daftar ujian tersedia untuk siswa (dievaluasi dari kombinasi `ExamClassAccess`, `OperationalSession`, `RemedialGrant`, & `ExamAttempt`) | — | — | ✔ | server menghitung ketersediaan; `OPEN` saja tidak cukup |
| Mulai percobaan (verifikasi Kelas + Nama + 1 ID Permanen Siswa) | — | — | ✔ | Verifikasi tuple `(class_id, student_id, full_name)` (`D-58`); terbitkan `AttemptToken` |
| Ambil soal ujian (tanpa kunci) | — | — | ✔ | kunci tidak pernah dikirim |
| Kirim jawaban (batch, idempoten) | — | — | ✔ | §5; percobaan berjalan (`IN_PROGRESS`) tidak diputus otomatis oleh jam penguncian (OQ-05/R-14) |
| Kirim/finalisasi percobaan | — | — | ✔ | konfirmasi server |
| Lihat nilai sementara & status pengerjaan | — | — | ✔ | Siswa berhak melihat nilai sementara, jumlah butir belum dinilai, & disclaimer perubahan (`D-54`) |
| Laporkan peristiwa keamanan | — | — | ✔ | tidak otoritatif |
| Pemantauan pengerjaan ujian (`ExamAttempt` per kelas, bukan absensi kehadiran) | ✔ | ✔ | — | |
| Lihat hasil/percobaan/jawaban (pembedaan nilai sementara otomatis, `NEEDS_REVIEW`, nilai akhir) | ✔ | ✔ | — | |
| Periksa/koreksi nilai & publikasi hasil resmi | — | ✔ | — | Wewenang penilaian 100% milik Guru (`D-50`); Admin dilarang menyunting nilai akademik |
| Beri/cabut/lihat izin remedial (`RemedialGrant`) | baca | ✔ | — | OQ-11/R-15 DITETAPKAN: 1 siswa, 1 ujian, 1 percobaan tambahan; luar jam nonaktif default; opsi akhir hari sekolah / pilih tanggal-jam; cabut sebelum dipakai |
| Notifikasi: daftar, jumlah belum dibaca, tandai dibaca | ✔ | ✔ | — | siswa: dalam aplikasi, tanpa push |
| Ekspor Excel (ringkasan nilai; detail jawaban) | ✔ | ✔ | — | sesuai hak akses dan kewenangan melihat kunci |
| Audit log lengkap (baca) | ✔ | — | — | terpisah dari halaman hasil nilai biasa |
| Catatan teknis penerimaan jawaban terlambat | — | ✔ | — | Jawaban terlambat disimpan (`arrival_status = 'LATE'`, `D-33`); penilaian di tangan Guru (`D-50`) |
| Arsip atau hapus ujian oleh Guru / Admin | ✔ | ✔ | — | Guru arsip/hapus ujian (`D-53`); Admin arsip/hapus riwayat guru nonaktif (`D-52`) |

## 4. Konvensi respons **[REKOMENDASI]**
- Versi kontrak di path (`/api/v1`).
- Format respons sukses dan galat seragam; kode galat bersifat mesin-terbaca dan stabil.
- Pagination dan filter seragam pada semua daftar (gaya final OQ-28).
- Semua waktu pada respons berasal dari server (UTC, disertai informasi zona waktu sekolah bila relevan).
- Respons untuk siswa tidak memuat kunci jawaban dan tidak membocorkan seluruh daftar nama siswa saat pencocokan gagal.

## 5. Idempotensi **[DITETAPKAN: kebutuhan; REKOMENDASI: bentuk]**
- Pengiriman jawaban memakai kunci idempotensi dari klien; retry dengan kunci sama menghasilkan satu record dan respons yang sama.
- Pengiriman/finalisasi percobaan idempoten.
- Pembuatan notifikasi idempoten (`event_key`).
- Pembuatan izin remedial: mencegah duplikat tidak sengaja (guru melihat izin aktif).
- Respons pengiriman jawaban per item: diterima / ditolak (hanya validasi/keamanan) / diterima-terlambat. Seluruh jawaban terlambat disimpan dengan penanda `arrival_status = 'LATE'` (`D-33`). Wewenang penilaian mutlak berada pada Guru (`D-50`).

## 6. Kode galat — kandidat kategori **[REKOMENDASI]**
Kode string final ditetapkan di kontrak.

| Kategori | Situasi |
|---|---|
| Auth: tidak terautentikasi/dilarang | sesi tidak valid, peran tidak berhak |
| Validasi | input tidak valid |
| Verifikasi identitas gagal (`STUDENT_VERIFICATION_FAILED`) | Nama, kelas, atau SATU ID permanen siswa tidak cocok (`D-58`) |
| Batas percobaan tercapai (`ATTEMPT_ALREADY_USED`) | Siswa sudah pernah mengirimkan lembar ujian dan tidak memiliki izin remedial aktif |
| Ujian belum dibuka | `ExamClassAccess = NOT_OPEN` |
| Akses ditutup | `ExamClassAccess = ACCESS_CLOSED` |
| Ujian selesai | `ExamClassAccess = COMPLETED` |
| Sesi operasional terkunci | mulai ujian baru di luar jam penguncian global |
| Tidak ada izin remedial valid / izin dicabut / kedaluwarsa | |
| Batas percobaan tercapai (`ATTEMPT_ALREADY_USED`) | siswa pada roster sudah mengirim percobaan dan tidak punya `RemedialGrant` aktif |
| Duplikat/konflik | idempotensi, izin ganda, pengajuan pengecualian ganda |
| Tidak ditemukan | |
| Server/konfigurasi tidak dapat memvalidasi | akses ujian baru ditolak **[DITETAPKAN, OQ-04]**; klien mempertahankan jawaban lokal |

Pesan ke siswa dipetakan ke teks di PRD §5.10 (“Ujian belum dimulai”, “Akses ujian ditutup”, “Ujian sudah selesai”, “Jawaban belum tersinkron”, “Jawaban berhasil dikirim”).

## 7. Aturan lintas kontrak
- Status ujian dan status sinkronisasi tidak berada pada satu field.
- Penegakan penguncian, izin remedial, dan hak akses selalu di server.
- Perubahan kontrak: jelaskan dampak, perbarui `DECISION_LOG.md`, dokumen terkait, dan tes.
