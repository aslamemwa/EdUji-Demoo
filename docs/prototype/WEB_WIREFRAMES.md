# Wireframe Website Admin/Guru — Tahap 3

`[RANCANGAN — BUKAN FINAL]` · Arah visual *Quiet Operational Precision* (`D-48`). Konvensi notasi ada di [README.md](README.md). Semua nama dan angka adalah `[DATA CONTOH]`.

## 0. Kerangka Bersama (W03)

Berlaku untuk semua halaman setelah login. Lebar acuan 1366×768: sidebar 232px, konten sampai 1100px.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ {appName}  │ {schoolName}                   [Sesi: ● Sesi Operasional Aktif │
│            │                                 kunci {lockTime} {tz}]  🔔 3  ☺ │
├────────────┼───────────────────────────────────────────────────────────────┤
│ SIDEBAR    │ Judul halaman (20px)                         [Aksi Primary]   │
│ (per peran)│ Breadcrumb · jumlah data                                      │
│            │ ───────────────────────────────────────────────────────────── │
│            │ [Filter: Kelas ▾] [Mapel ▾] [Status ▾] [Cari…        ]        │
│            │ ┌─ Tabel / panel kerja ─────────────────────────────────────┐ │
│            │ └───────────────────────────────────────────────────────────┘ │
└────────────┴───────────────────────────────────────────────────────────────┘
```

Bar konteks global di header:
- Menampilkan status `OperationalSession` dan jam kunci dari konfigurasi. Ini sumbu **sesi**, terpisah dari badge **akses ujian** di tabel.
- Tidak ada hitung mundur durasi. Jam kunci hanya informasi.
- Variasi: `● Sesi Operasional Aktif` · `● Sesi Terkunci Otomatis (sejak {lockTime})` · `● Sesi Ditutup Manual`. Tiap varian memakai ikon dan teks.
- `schoolName` panjang dipotong dengan ellipsis dan tooltip. Pada 1366px tetap satu baris.

**Sidebar Admin** (urutan mengikuti sitemap `D-44`):

```text
Ringkasan Operasional
Bank Soal & Wadah Ujian     (Daftar Ujian · Bank Soal)
Kontrol Akses Kelas Ujian
Pemantauan Pengerjaan Ujian
Penilaian, Pengecualian & Hasil
Remedial (pantau)
Data Master                 (Guru · Kelas & Siswa · Mata Pelajaran)
Pengaturan Operasional & Profil Sekolah
Audit Log & Keamanan
Notifikasi
```

**Sidebar Guru:**

```text
Ringkasan
Bank Soal
Wadah Ujian
Akses Kelas Ujian  (hanya lihat)
Pemantauan Pengerjaan Ujian
Penilaian & Hasil
Remedial
Keamanan Ujian    (SecurityEvent terkait ujian)
Notifikasi
Data Master (hanya lihat, di dalam pemilih)
```

Tablet (<1024px): sidebar menjadi drawer. Tabel menampilkan kolom kunci (Nama/Kelas, Status, Aksi). Detail sekunder pindah ke baris ekspansi atau panel samping.

**State global kerangka (W24):**

```text
Offline : banner kuning atas halaman
          "Koneksi ke server terputus. Tindakan yang mengubah status ujian
           dinonaktifkan sementara sampai koneksi pulih."  [Coba Lagi]
Akses ditolak : panel tengah
          ⛔ Kamu tidak punya izin untuk halaman ini.
          Halaman ini khusus Admin.   [Kembali ke Ringkasan]
          (Penolakan juga ditegakkan server; UI hanya menjelaskan.)
Error server : "Terjadi gangguan di server, bukan di datamu."  [Coba Lagi]
Loading : skeleton baris sesuai tinggi tabel, tanpa layout shift
Sesi berakhir : "Sesimu berakhir. Masuk kembali untuk melanjutkan."  [Masuk]
                (tanpa angka timeout, OQ-07)
```

---

## W01 — Login (Admin & Guru)

```text
┌──────────────────────────────────────────────┐
│                 {appName}                    │
│               {schoolName}                   │
│  ┌────────────────────────────────────────┐  │
│  │ Masuk                                  │  │
│  │ Email / Nama pengguna  [____________]  │  │
│  │ Kata sandi             [____________] 👁│  │
│  │ [x] Tetap masuk di perangkat ini       │  │
│  │ (Primary)  Masuk                       │  │
│  │ Lupa kata sandi? Hubungi Admin sekolah │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

| State | Tampilan |
|---|---|
| Loading | Tombol `Memeriksa…` nonaktif. |
| Error kredensial | "Email atau kata sandi tidak cocok." Tanpa petunjuk mana yang salah. |
| Akun nonaktif | Panel penjelasan "Akunmu dinonaktifkan. Hubungi Admin." |
| Offline | Banner "Tidak ada koneksi. Masuk butuh koneksi ke server." |
| Catatan | Reset sandi hanya lewat Admin (rekomendasi `OQ-07`). Tidak ada tautan reset mandiri. |

## W02 — Ganti Kata Sandi Pertama

```text
Kamu masuk dengan kata sandi sementara. Buat kata sandi baru dulu.
Sandi baru [________]  Ulangi [________]
Aturan: … (daftar aturan menunggu SECURITY.md)
(Primary) Simpan & Lanjut
```
State: validasi tidak cocok, error server, loading, sukses menuju dashboard sesuai peran. Halaman lain terkunci sampai selesai.

---

## W04 — Dashboard Admin

Tanpa kartu statistik dekoratif. Bar konteks dan tabel kerja langsung di atas.

```text
Ringkasan Operasional                                      [DATA CONTOH]
┌ Sesi operasional ─────────────────────────────────────────────────────────┐
│ ● Sesi Operasional Aktif · kunci {lockTime} {tz}  [Ubah di Pengaturan →]  │
│ Penguncian mencegah mulai baru. Tidak memutus yang sedang mengerjakan.    │
└───────────────────────────────────────────────────────────────────────────┘
Perlu tindakan (3)
 ▸ 2 pengajuan pengecualian jawaban terlambat menunggu keputusanmu   [Tinjau]
 ▸ 1 peristiwa keamanan baru                                         [Lihat]
 ▸ 1 ujian kelas 5A berstatus Akses Ditutup                          [Buka]
Ujian per kelas
 Kelas │ Ujian (Mapel)          │ Akses            │ Sedang │ Sudah │ Aksi
       │                        │                  │ kerja  │ kirim │
 4A    │ [Judul contoh] (Mat)   │ ◉ Sedang Dibuka  │   9    │  18   │ Kelola
 4B    │ [Judul contoh] (Mat)   │ ○ Belum Dibuka   │   —    │   —   │ Buka…
 5A    │ [Judul contoh] (IPA)   │ ◐ Akses Ditutup  │   2    │  27   │ Kelola
```

| State | Tampilan |
|---|---|
| Kosong | "Belum ada ujian. Guru dapat membuat wadah ujian baru (D-32, D-40)." |
| Loading | Skeleton bar konteks dan 5 baris. |
| Error | "Ringkasan gagal dimuat." `[Coba Lagi]`. Bar sesi tetap tampil bila datanya ada. |
| Offline | Banner global. Angka ditandai "terakhir diperbarui {waktu}". |
| Mock | Bila masih data contoh, tampil strip "DATA CONTOH". |

## W05 — Dashboard Guru

```text
Ringkasan                                                  [DATA CONTOH]
Perlu diperiksa
 Kelas │ Ujian        │ Perlu Diperiksa │ Terlambat      │ Aksi
 5A    │ [Judul]      │ 12 jawaban esai │ 1 percobaan    │ Periksa
Wadah ujian milikku: 4 (2 Belum Dibuka · 1 Sedang Dibuka · 1 Selesai)
Bank soal: 86 soal · [+ Buat Soal]
Remedial aktif: 3 izin Aktif    [Kelola]
Notifikasi belum dibaca: 5
```
State sama dengan W04. Kosong: "Tidak ada jawaban yang perlu diperiksa saat ini." Guru melihat semua kelas (baseline §3.2).

---

## W06 — Bank Soal (Guru; Admin hanya lihat sesuai matriks)

```text
Bank Soal                                              (Primary) + Buat Soal
[Cari…] [Mapel ▾] [Tipe ▾: PG · Benar/Salah · Jawaban Singkat · Esai] [Kelas ▾]
 Soal (cuplikan)     │ Tipe        │ Mapel │ Bobot │ Dipakai di │ Aksi
 [Cuplikan contoh…]  │ Pilihan Gnd │ Mat   │  2    │ 2 ujian    │ Pratinjau Edit
 Menampilkan 20 dari 86
```
| State | Tampilan |
|---|---|
| Kosong | "Bank soal masih kosong. Buat soal pertama." `[+ Buat Soal]` |
| Kosong filter | "Tidak ada soal yang cocok dengan filter." `[Hapus Filter]` |
| Akses ditolak | Admin melihat tabel tanpa tombol Buat/Edit, ditandai "Hanya lihat". |
| Catatan | Soal yang sudah dipakai ujian: aturan edit dan snapshot `[TERBUKA: OQ-25]`. Hanya penanda "Dipakai di N ujian" yang ditampilkan. |

## W07 — Formulir Buat/Edit Soal

Satu formulir yang sama dipakai dari Bank Soal dan dari wadah ujian (satu model data, baseline §5.3).

```text
Buat Soal                                   Tipe: ( )PG ( )Benar/Salah ( )Singkat ( )Esai
Mata pelajaran [▾]   Bobot [__]
Pertanyaan  [ editor teks ]       Lampiran gambar [Pilih berkas] (opsional)
─ Bagian khusus tipe ─
PG: Pilihan A [__] ( )kunci · B [__] · C [__] · D [__]   [+ Tambah pilihan]
B/S: Jawaban benar ( )Benar ( )Salah
Singkat: Jawaban yang diterima [__] [+ Tambah variasi]
         Catatan: soal yang tidak pasti ditandai Perlu Diperiksa. Aturan toleransi [TERBUKA: OQ-15]
Esai: Pedoman penilaian (opsional) [__]  — diperiksa guru, tanpa AI
[Batal]  [Pratinjau]  (Primary) Simpan Soal
```
| State | Tampilan |
|---|---|
| Validasi | Pesan di bawah bidang. Contoh: "PG harus punya satu kunci jawaban." |
| Unggah gambar gagal | "Gambar belum terunggah. Cek koneksi lalu coba lagi." |
| Simpan | Toast "Soal tersimpan." |
| Offline | Simpan dinonaktifkan, draf tidak hilang di formulir. |
| Kunci jawaban | Hanya tampil untuk guru atau admin yang berwenang. Tidak pernah dikirim ke Android. |

## W08 — Pratinjau Soal

Menampilkan soal seperti dilihat siswa (tipografi baca 16px) dan panel samping "Kunci & bobot" (khusus staf).
`[Kembali ke Edit]` `[Tutup]`. Tanpa timer.

---

## W09 — Daftar Wadah Ujian

```text
Wadah Ujian                                          (Primary) + Buat Wadah Ujian
[Kelas ▾][Mapel ▾][Akses ▾][Cari…]
 Judul          │ Mapel │ Kelas target │ Soal │ Akses per kelas (ringkas)         │ Aksi
 [Judul contoh] │ Mat   │ 4A, 4B       │ 20   │ 4A ◉Sedang Dibuka · 4B ○Belum Dibuka │ Detail
```
Kosong: "Belum ada wadah ujian." Tombol Buat Wadah Ujian tampil untuk Guru (`D-32`, `D-40`). Admin dapat melihat daftar wadah dan mengelola status akses di W11.

## W10 — Buat/Edit Wadah Ujian (Khusus Guru, D-32, D-40)

```text
Buat Wadah Ujian
Judul [____]   Mata pelajaran [▾]   Kelas target [x]4A [ ]4B [ ]5A …(3A–6B)
Susunan soal:   [+ Ambil dari Bank Soal]   [+ Buat Soal Baru]  (memakai W07)
  1. [cuplikan]  bobot 2  ↑↓ ✕
┌ Info ──────────────────────────────────────────────────────────────────┐
│ ⓘ Menyimpan wadah ujian TIDAK membuka akses siswa.                      │
│   Status awal tiap kelas: ○ Belum Dibuka. Hanya Admin yang membuka.     │
└─────────────────────────────────────────────────────────────────────────┘
[Batal]  (Primary) Simpan Wadah Ujian
```
| State | Tampilan |
|---|---|
| Validasi | "Pilih minimal satu kelas target dan satu soal." |
| Sukses | Toast "Wadah ujian tersimpan. Belum dibuka untuk siswa." |
| Ujian sudah berjalan atau selesai | Banner info "Ujian ini sudah dibuka. Batas perubahan soal `[TERBUKA: OQ-12]`." Kontrol edit mengikuti hasil keputusan nanti. |

## W11 — Detail & Kontrol Akses Ujian (aksi: Admin; Guru hanya lihat)

```text
[Judul contoh] · Mat · 20 soal                       [Pratinjau] [Pemantauan →]
Sesi: ● Sesi Operasional Aktif (kunci {lockTime} {tz})
Akses per kelas
 Kelas │ Akses              │ Percobaan (Mengerjakan/Terkirim) │ Aksi (Admin)
 3A    │ ○ Belum Dibuka     │ —                                │ (Primary) Buka Akses
 4A    │ ◉ Sedang Dibuka    │ 9 / 18                           │ Tutup Sementara · Selesaikan…
 5A    │ ◐ Akses Ditutup    │ 2 / 27                           │ Buka Kembali · Selesaikan…
 5B    │ ● Selesai          │ 0 / 29                           │ Riwayat · Tindakan Khusus…
Riwayat perubahan akses: [tabel waktu · aktor · tindakan · alasan]
```
Tindakan dan dialog konfirmasi:

```text
Buka Akses  (Belum Dibuka → Sedang Dibuka)
  Buka akses Kelas 4A untuk ujian ini?
  Siswa tetap dibatasi jam penguncian ({lockTime} {tz}).     [Batal] (Primary) Buka
Tutup Sementara (Sedang Dibuka → Akses Ditutup)
  Siswa baru tidak bisa mulai. Yang sedang mengerjakan: jawaban lokal
  tetap aman dan jawaban yang tiba dicatat terlambat.        [Batal] (Warning) Tutup
Selesaikan Permanen
  ⚠ Tindakan ini permanen. Jawaban yang tiba setelahnya dicatat untuk
    ditinjau lewat pengecualian.                            [Batal] (Danger) Selesaikan
Tindakan Khusus untuk Selesai (hanya Admin)
  Alasan wajib [__________]  Akan dicatat di Audit Log.     [Batal] (Danger) Lanjutkan
```
| State | Tampilan |
|---|---|
| Guru | Kolom Aksi diganti teks "Hanya Admin yang dapat mengubah akses" dan ikon gembok. |
| Akses ditolak (URL) | W24 panel akses ditolak. |
| Offline | Semua tombol aksi nonaktif dengan tooltip "Menunggu koneksi". |
| Gagal server | "Perubahan belum tersimpan. Status tetap seperti semula." |
| Catatan | Penandaan status memakai badge berikon, tidak digabung dengan sesi di header. |

---

## W12 — Pemantauan Pengerjaan Ujian

Bukan fitur absensi. Hanya status `ExamAttempt` pada satu ujian dan kelas.

```text
Pemantauan Pengerjaan Ujian
Kelas [4A ▾]  Ujian [Judul contoh ▾]   Akses: ◉ Sedang Dibuka   [Segarkan]
Ringkasan: Belum Mulai 3 · Sedang Mengerjakan 9 · Sudah Dikirim 18       [DATA CONTOH]
 Siswa (roster)   │ Percobaan        │ Terjawab │ Catatan
 [Nama contoh]    │ Sedang Mengerjakan│ 12/20   │ ⚠ 1 peringatan pindah aplikasi
 [Nama contoh]    │ Sudah Dikirim    │ 20/20    │ Terlambat · Butuh Pengajuan
 [Nama contoh]    │ Belum Mulai      │ —        │
```
| State | Tampilan |
|---|---|
| Kosong | "Belum ada siswa yang memulai ujian ini." |
| Loading | Skeleton. |
| Offline | "Data terakhir diperbarui {waktu}." |
| Catatan | Peringatan pindah aplikasi hanya indikasi, bukan bukti kecurangan `[TERBUKA: OQ-17]`. Terjawab menunjukkan data yang sudah diterima server. |
| Pagar | Tidak ada kolom hadir atau absen, tidak ada nomor absen. |

---

## W13 — Hasil Ujian (daftar percobaan)

Tiga kolom nilai dipisah. Tidak digabung menjadi satu angka.

```text
Hasil Ujian · [Judul contoh] · Kelas [4A ▾]       [Ekspor…]  [Publikasi…] ◐ [TERBUKA]
 Siswa │ Percobaan │ Nilai Sementara Otomatis │ Status Pemeriksaan        │ Nilai Akhir │ Aksi
 [Nm]  │ Sudah Dikirim │ 70/100 (otomatis)   │ ⚠ 2 Perlu Diperiksa       │ Belum Final │ Periksa
 [Nm]  │ Sudah Dikirim │ 85/100 (otomatis)   │ ✔ Selesai diperiksa        │ 85/100      │ Lihat
 [Nm]  │ Sudah Dikirim │ 60/100 (otomatis)   │ ⚠ Terlambat · Menunggu Keputusan Admin │ Belum Final │ Lihat
 Percobaan ke-2 ditampilkan sebagai baris terpisah dengan label "Remedial".
```
| State | Tampilan |
|---|---|
| Kosong | "Belum ada percobaan yang dikirim untuk ujian ini." |
| Filter | `Perlu Diperiksa` · `Terlambat` · `Remedial` · `Semua`. |
| Catatan nilai | Skor otomatis diberi label "(otomatis)". Nilai Akhir bertuliskan "Belum Final" sampai pemeriksaan dan keputusan pengecualian selesai. |
| Status publikasi | Kolom atau penanda publikasi per kelas `[TERBUKA: OQ-18]`. Isinya hanya penanda "Belum dipublikasikan" atau "Dipublikasikan". Aturan siapa dan kapan belum ditetapkan. |

## W14 — Detail Jawaban (satu percobaan)

```text
[Nama contoh] · Kelas 4A · Percobaan ke-1 · Sudah Dikirim · dikirim {waktu server}
Nilai Sementara: 70/100 (otomatis) │ Status: 2 Perlu Diperiksa │ Nilai Akhir: Belum Final
Jawaban
 No │ Soal (cuplikan) │ Jawaban siswa │ Kunci (staf)  │ Skor │ Penilaian              │ Diterima
 1  │ …               │ B             │ B             │ 2/2  │ Otomatis               │ Tepat waktu
 7  │ …               │ "jawaban"     │ [variasi]     │ ?    │ ⚠ Perlu Diperiksa      │ Tepat waktu
 9  │ Esai            │ [teks]        │ pedoman       │ ?    │ ⚠ Perlu Diperiksa      │ ⏱ Terlambat
Riwayat koreksi: [waktu · aktor · skor lama→baru · alasan]
[Ajukan Pengecualian Terlambat] (hanya bila ada jawaban terlambat)   (Primary) Mulai Periksa
```
Waktu "Diterima" memakai waktu server. Jam perangkat siswa tidak ditampilkan sebagai bukti waktu menjawab. Jawaban terlambat tetap tampil dan tersimpan, hanya diberi tanda.

## W15 — Pemeriksaan Jawaban

```text
Memeriksa 1 dari 12 · Kelas 5A · [Judul contoh]               [← Sebelumnya][Berikutnya →]
Soal 9 (Esai, bobot 5): [teks soal]     Pedoman: [teks]
Jawaban siswa: [teks]                   ⏱ Diterima terlambat (butuh pengecualian)
Skor [__] / 5     Catatan guru [____]
[Lewati]  (Primary) Simpan Skor
Kebutuhan: koreksi dicatat ke riwayat (baseline §5.8).
```
| State | Tampilan |
|---|---|
| Kosong | "Semua jawaban sudah diperiksa." `[Lihat Hasil]` |
| Validasi | "Skor tidak boleh melebihi bobot soal." |
| Simpan gagal | "Skor belum tersimpan." Input dipertahankan. |
| Jawaban terlambat belum diputuskan | Banner "Jawaban ini menunggu keputusan pengecualian. Skor dapat disimpan, nilai akhir belum final." Kelayakan masuk penilaian mengikuti keputusan Admin. |
| Kewenangan koreksi | Koreksi pada nilai yang sudah final `[TERBUKA: OQ-12]`. Hanya riwayat yang ditampilkan. |

## W16 — Pengecualian Jawaban Terlambat (per `ExamAttempt`)

Guru mengajukan, Admin memutuskan.

```text
Guru — Ajukan                                         Admin — Putuskan
 Percobaan: [Nama contoh] · 4A · Ke-1                  Percobaan: [Nama contoh] · 4A · Ke-1
 Jawaban terlambat: 3 (dari soal 8, 9, 10)             Pengaju: [Guru contoh] · alasan: "…"
 Alasan [________________] wajib                       Jawaban terlambat: 3 [lihat]
 [Batal] (Primary) Ajukan                              Alasan keputusan [________] wajib
                                                       [Tolak (Danger)] (Primary) Setujui
Daftar pengajuan: Terlambat — Butuh Pengajuan │ Menunggu Keputusan Admin │ Pengecualian Disetujui │ Pengecualian Ditolak
```
| State | Tampilan |
|---|---|
| Kosong | "Tidak ada pengajuan pengecualian." |
| Akses ditolak | Guru tidak melihat tombol Setujui/Tolak. Admin tidak mengajukan atas nama guru. |
| Konfirmasi | Dialog "Keputusan ini dicatat di Audit Log dan tidak bisa diubah diam-diam." |
| Dampak keputusan | Kalimat "jawaban tetap tersimpan apa pun keputusannya." Rincian dampak ke nilai akhir mengikuti kebijakan yang disetujui. |

## W17 — Publikasi Hasil & Ekspor `[Ekspor: DITETAPKAN | Publikasi: TERBUKA OQ-18, OQ-12]`

Ekspor (baseline §5.12): dua berkas Excel.

```text
Ekspor
 ( ) Ringkasan nilai
 ( ) Detail jawaban (kunci sesuai kewenangan, skor, status pemeriksaan)
 Kop berkas memakai {schoolName} dan {appName}.        (Primary) Unduh Excel
 Ekspor hanya memuat data server yang boleh diakses perannya.
```
State ekspor: kosong "Belum ada data untuk diekspor"; loading "Menyiapkan berkas…"; gagal `[Coba Lagi]`; offline nonaktif.

Panel publikasi, dua varian tata letak untuk ditinjau. **Keduanya bukan keputusan.**

```text
Varian P-1: panel di W13, kelas demi kelas       Varian P-2: halaman Publikasi sendiri
 Kelas 4A: Belum dipublikasikan                   Daftar kelas × ujian
 [Publikasikan hasil kelas ini …]                 Status: Belum / Sudah dipublikasikan
 Peran yang melihat tombol: [TERBUKA]             Peran yang melihat tombol: [TERBUKA]
 Syarat nilai sementara: [TERBUKA]                Syarat nilai sementara: [TERBUKA]
```
Ringkasan yang selalu ditampilkan sebelum publikasi (hanya fakta, bukan aturan):
`Perlu Diperiksa: 2 · Terlambat menunggu keputusan: 1 · Nilai Akhir: 24 dari 27`.
Dialog konfirmasi menjelaskan apa yang akan terlihat siswa: *nilai sementara berlabel* atau *nilai akhir*, sesuai keputusan nanti.
Akses ditolak: peran yang belum diizinkan melihat panel dengan tombol nonaktif dan ikon gembok `[TERBUKA]`.

---

## W18 — Remedial (Guru memberi dan mencabut; Admin memantau)

Daftar:
```text
Remedial                                                   (Primary) + Beri Izin Remedial
[Kelas ▾][Ujian ▾][Status ▾: Izin Aktif · Sudah Digunakan · Dicabut · Kedaluwarsa]
 Siswa (roster) │ Ujian        │ Percobaan tambahan │ Berlaku sampai       │ Luar jam │ Status       │ Aksi
 [Nama contoh]  │ [Judul]      │ 1                  │ Akhir hari sekolah   │ Tidak    │ ✔ Izin Aktif │ Cabut
 [Nama contoh]  │ [Judul]      │ 1                  │ {tanggal jam}        │ Ya       │ ✔ Izin Aktif · Termasuk Luar Jam │ Cabut
 [Nama contoh]  │ [Judul]      │ 1                  │ —                    │ Tidak    │ ● Sudah Digunakan │ Riwayat
```
Kosong: "Belum ada izin remedial." Admin: kolom Aksi `Lihat` saja (mode pantau).

Formulir (alur baseline §9: kelas → siswa → ujian → izin → ringkasan → konfirmasi):

```text
Langkah 1  Kelas [4A ▾]
Langkah 2  Siswa  [cari nama roster ▾]  — hanya siswa dari roster, satu orang
Langkah 3  Ujian  [Judul contoh ▾]      — hanya ujian yang pernah ada untuk kelas itu
Langkah 4  Izin   Percobaan tambahan: 1 (tetap)
           Berlaku: ( ) Sampai akhir hari sekolah ({lockTime} {tz})
                    ( ) Sampai tanggal/jam [____]
           [ ] Izinkan di luar jam operasional   (default: TIDAK dicentang)
Langkah 5  Ringkasan
   Siswa: [Nama contoh] (4A)   Ujian: [Judul]   Percobaan: +1
   Berlaku sampai: …   Luar jam: Tidak
   Izin ini TIDAK membuka ujian untuk siswa lain.
   ⚠ (bila ada) Siswa ini sudah punya izin Aktif untuk ujian ini.  [Lihat izin]
[Batal]  (Primary) Konfirmasi & Simpan
```
| State | Tampilan |
|---|---|
| Izin ganda | Peringatan tegas dan tombol simpan nonaktif sampai izin lama dicabut atau dilihat. Guru melihat riwayat agar tidak membuat izin ganda. |
| Nama ganda di roster | Siswa dipilih dari daftar roster yang membedakan record. Tidak ada pilihan diam-diam. Cara membedakan `[TERBUKA: OQ-31]`. |
| Cabut | Dialog `(Danger)`: "Cabut izin sebelum digunakan?" Tersedia hanya bila status Izin Aktif. |
| Sukses | Toast "Izin tersimpan. Hanya untuk [Nama contoh] dan ujian ini." |
| Gagal server | "Izin belum tersimpan." Data formulir dipertahankan. |
| Jam akhir sekolah | Teks "akhir hari sekolah" memakai `{lockTime}` dari konfigurasi. Jam default final `[TERBUKA: OQ-01]`. |

---

## W19 — Data Master (kelola: Admin; Guru hanya lihat)

Tab: `Guru` · `Kelas & Siswa` · `Mata Pelajaran`.

```text
Guru                                                   (Primary) + Tambah Guru
 Nama │ Email │ Status akun (Aktif/Nonaktif) │ Aksi
 [Guru contoh] │ … │ ● Aktif │ Reset Sandi · Nonaktifkan
Dialog tambah: Nama, Email, "Kata sandi sementara dibuat sistem. Guru wajib menggantinya saat masuk pertama."
Dialog Reset/Nonaktifkan (Danger): "Sesi guru ini akan dicabut."

Kelas & Siswa                       Kelas [4A ▾] (3A 3B 4A 4B 5A 5B 6A 6B)
 Menampilkan 28 dari 28 siswa di Kelas 4A                (Primary) + Tambah Siswa
 Nama lengkap │ Kelas │ Status │ Aksi
 [Nama contoh]│ 4A    │ Aktif  │ Ubah · Nonaktifkan
 ⚠ Ada 2 siswa dengan nama sama di kelas ini: [Nama contoh] ×2   [Tinjau]   [TERBUKA: OQ-31]
 Peringatan hanya memberi tahu. Sistem tidak memaksa nama unik dan tidak memilih salah satu.

Mata Pelajaran                                         (Primary) + Tambah Mapel
 Nama │ Dipakai di (ujian/soal) │ Aksi
```
| State | Tampilan |
|---|---|
| Kosong | "Belum ada siswa di Kelas 4A. Tambahkan satu per satu atau impor." Cara impor tidak dirancang karena tidak ada di baseline. |
| Akses ditolak | Guru melihat tabel tanpa tombol ubah, ikon gembok "Dikelola Admin". |
| Hapus | Label **Nonaktifkan/Arsipkan** sebagai kandidat `[TERBUKA: OQ-24]`. |
| Pagar | Tidak ada kolom nomor absen, PIN, atau QR. |

## W20 — Sesi Operasional & Profil Sekolah (khusus Admin)

`	ext
Pengaturan Operasional & Profil Sekolah
┌ Sesi Operasional Global (Satu Jam Penguncian untuk Seluruh Kelas) ───────┐
│ Status sesi saat ini: ● Sesi Operasional Aktif                          │
│                                                                         │
│ [Pengaturan Jam Penguncian Otomatis]                                    │
│ Jam penguncian otomatis (WITA): [ {lockTime} ]  [CONTOH VISUAL]         │
│ (Primary) [ Simpan Jam Penguncian ]                                     │
│                                                                         │
│ [Tindakan Manual Sesi Operasional (Darurat)]                            │
│ [ Tutup Sesi untuk Seluruh Kelas ] (warn)    [ Buka Kembali Sesi ]      │
│                                                                         │
│ ⚠ Nilai default final jam sekolah belum dikonfirmasi [TERBUKA: OQ-01].  │
│ ℹ Jam penguncian hanya mencegah ujian baru dimulai. Siswa yang sedang   │
│   mengerjakan (IN_PROGRESS) tidak diputus. Bukan timer per siswa (D-07).│
└─────────────────────────────────────────────────────────────────────────┘

┌ Profil Sekolah (D-61: Fokus wewenang Admin, appName dihapus dari form) ─┐
│ Nama Sekolah (schoolName) : [ {schoolName}                ]             │
│ Zona Waktu Sekolah        : [ Asia/Makassar (WITA — UTC+8) ▾ ]          │
│ Logo Sekolah (logo_url)   : [ [Logo] | [ Unggah Logo ] [ Hapus ] ]      │
│ ℹ appName ("EdUji") adalah hak milik sistem/pengembang dan dikonfigurasi│
│   secara internal. Mengubah schoolName memperbarui identitas institusi. │
│                                                                         │
│                                           (Primary) [ Simpan Profil ]   │
└─────────────────────────────────────────────────────────────────────────┘
`
| State | Tampilan |
|---|---|
| Validasi | "Jam penguncian harus berformat JJ.MM atau JJ:MM." schoolName tidak boleh kosong. |
| Konfirmasi | Dialog modal sebelum "Tutup Sesi untuk Seluruh Kelas" yang menegaskan siswa aktif tidak diputus. |
| Pengaturan appName | Dihapus total dari form W20 sesuai D-61. Identitas produk dikelola internal sebagai EdUji. |
| Akses ditolak | Guru melihat panel hanya baca "Dikelola Admin" jika mengakses rute langsung. |
| Pagar | Tidak ada pembukaan otomatis terjadwal (OQ-16). |
| Tanggung jawab | Sesi operasional dan profil sekolah dikelola eksklusif oleh Admin (D-61). |

## W21 — Audit Log & Keamanan

```text
Tab: Audit Log (Admin) · Peristiwa Keamanan (Admin & Guru)
Audit Log: [Tanggal ▾][Aktor ▾][Jenis ▾: akses ujian · COMPLETED · pengecualian · koreksi nilai · remedial · profil sekolah]
 Waktu │ Aktor │ Tindakan │ Objek │ Alasan │ Detail
Peristiwa Keamanan: Waktu │ Siswa (roster) │ Kelas │ Ujian │ Jenis │ Catatan
 Teks bantuan: "Peringatan ini indikasi, bukan bukti kecurangan."
```
Kosong "Belum ada catatan." Guru yang membuka Audit Log global mendapat W24 akses ditolak. Log hanya baca.

## W22 — Pusat Notifikasi

```text
Notifikasi  (5 belum dibaca)     [Hanya belum dibaca ☐]  [Tandai semua dibaca]
 ● Siswa mengirim ujian · [Nama contoh] · 4A · [Judul]           {waktu} [Buka →]
 ● Jawaban perlu diperiksa · 5A · [Judul]                        {waktu} [Buka →]
 ○ Izin remedial dibuat · …                                       {waktu}
 ○ Peristiwa keamanan · …                                         {waktu}
 ○ Akses ujian berubah · 4A → Akses Ditutup                       {waktu}
```
Lonceng di header: jumlah belum dibaca, panel cepat 5 item, `[Lihat semua]`. Polling sekitar 20 detik saat web terbuka dan refresh saat panel dibuka (rekomendasi `R-08`). Detail item memuat kelas, ujian, dan tautan ke halaman terkait. Status dibaca disimpan server.

| State | Tampilan |
|---|---|
| Kosong | "Belum ada notifikasi." |
| Offline | "Notifikasi terakhir dimuat {waktu}." |
| Error | `[Coba Lagi]`. |
| Admin | Tambahan jenis: pengajuan pengecualian dari guru, peristiwa keamanan. |

## W23 — Pengaturan Akun

```text
Profil: Nama, Email (baca saja), Peran
Ubah kata sandi: sandi lama / baru / ulangi  (Primary) Simpan
Sesi: [Keluar] — "Keluar dari perangkat ini."
Info sesi tanpa angka timeout `[TERBUKA: OQ-07]`.
```
State: validasi, gagal server, sukses toast.

---

## Matriks Hak Akses yang Ditampilkan di Wireframe (cek konsistensi `D-44`)

| Fungsi | Admin | Guru |
|---|---|---|
| Buat wadah ujian | ✔ | ✔ (status awal Belum Dibuka) |
| Kelola Bank Soal | Lihat | ✔ |
| Ubah akses kelas ujian | ✔ | Lihat |
| Tindakan khusus `Selesai` | ✔ (alasan wajib) | ✖ |
| Pemantauan pengerjaan | ✔ | ✔ |
| Periksa esai dan `NEEDS_REVIEW` | Lihat | ✔ |
| Ajukan pengecualian terlambat | ✖ | ✔ |
| Putuskan pengecualian terlambat | ✔ | ✖ |
| Beri dan cabut izin remedial | Pantau | ✔ |
| Data master | Kelola | Lihat |
| Sesi operasional dan profil sekolah | ✔ | Lihat indikator |
| Audit log global | ✔ | ✖ |
| Peristiwa keamanan | ✔ | ✔ |
| Publikasi hasil | `[TERBUKA]` | `[TERBUKA]` |
| Ekspor Excel | ✔ | ✔ (sesuai kewenangan) |
