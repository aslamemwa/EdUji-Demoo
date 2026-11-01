# Wireframe Aplikasi Android Siswa — Tahap 3

`[RANCANGAN — BUKAN FINAL]` · Arah visual *Calm & Friendly Learning Space* (`D-48`). Konvensi notasi ada di [README.md](README.md). Semua nama dan angka adalah `[DATA CONTOH]`.

## 0. Prinsip Layar

- Satu tugas utama per layar. Bahasa sederhana untuk siswa SD kelas 3–6.
- Tombol utama tinggi minimal 56dp. Area sentuh minimal 48×48dp. Teks soal minimal 18sp.
- Lebar acuan 360dp. Tablet sampai 800dp+ memakai kolom tengah dengan lebar baca terbatas.
- **Tidak ada login, kata sandi, PIN, QR, atau nomor absen.** Tidak ada timer hitung mundur durasi.
- Nama aplikasi dan sekolah: `{appName}` dan `{schoolName}` dari konfigurasi, tidak ditulis tetap di layar.
- Pill sinkronisasi dan badge ujian adalah dua komponen terpisah, dengan bentuk, ikon, dan posisi berbeda.

```text
Bentuk komponen status (tidak boleh saling bertukar)
 Badge ujian (kartu ujian) : [● Sedang Dibuka]   persegi bulat, di dalam kartu ujian
 Pill sinkron (bar atas)   : ( ☁✓ Tersinkron ke Server )   kapsul, hanya di layar pengerjaan
 Banner sesi               : strip penuh lebar di bawah judul layar
 Pesan identitas           : kotak bantuan di bawah kolom nama
```

## 1. Peta Alur

```text
A01 Memuat → A02 Kelas → A03 Kelompok → (evaluasi server)
   ├─ ada ujian / sesi aktif → A04 Daftar Ujian ─┐
   └─ sesi terkunci          → A11 Sesi Ditutup ─┴→ (bila ada izin remedial → A12)
                                                    ↓
                                           A05 Identitas (3 kondisi + normal)
                                                    ↓
                                             A06 Petunjuk → A07 Pengerjaan ⇄ A08 Peta & Sinkron
                                                    ↓                              
                                             A09 Konfirmasi Kirim → A10 Hasil Pengiriman
Gangguan: A13 akses ditutup saat mengerjakan · A14 offline/error · A15 pemulihan restart · A16 server tak bisa memvalidasi
```

---

## A01 — Memuat / Sambutan

```text
        {appName}
      {schoolName}
   (spinner) Menyiapkan…
```
| State | Tampilan |
|---|---|
| Loading | Spinner dan kalimat singkat. |
| Gagal muat konfigurasi | "Belum bisa terhubung. Coba lagi ya." `[Coba Lagi]`. Bila ada percobaan `Sedang Mengerjakan` di perangkat, tampil `[Lanjutkan Ujian]` (lihat A15). |
| Catatan | `schoolName` panjang membungkus maksimal 2 baris lalu dipotong. |

## A02 — Pilih Tingkat Kelas

```text
{schoolName}
Kamu kelas berapa?
┌──────────────┐ ┌──────────────┐
│   Kelas 3    │ │   Kelas 4    │
└──────────────┘ └──────────────┘
┌──────────────┐ ┌──────────────┐
│   Kelas 5    │ │   Kelas 6    │
└──────────────┘ └──────────────┘
```
Offline: "Perlu sinyal untuk melihat ujian." Tombol tetap bisa dipilih lalu A04 menampilkan kondisi offline. Tanpa tombol kembali di layar pertama.

## A03 — Pilih Kelompok

```text
←  Kelas 4
Kelompokmu yang mana?
┌─────────── Kelompok A ───────────┐
┌─────────── Kelompok B ───────────┐
```
Hanya A dan B (delapan kelompok: 3A–6B). Tombol `←` mengembalikan pilihan tanpa kehilangan data lokal.

## A04 — Daftar Ujian

Layar ini memuat status kelas ujian, sesi operasional, dan ketersediaan.

```text
←  Kelas 4A
┌ Banner sesi (sesuai kondisi) ────────────────────────────────────────┐
│ ● Sesi Operasional Aktif                                             │
└──────────────────────────────────────────────────────────────────────┘
Pilih ujianmu
┌──────────────────────────────────────────┐
│ [Judul contoh]                           │
│ Matematika · 20 soal                     │
│ [● Sedang Dibuka]                        │
│ (Primary) Pilih Ujian Ini                │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│ [Judul contoh]  IPA · 15 soal            │
│ [○ Belum Dibuka]  "Ujian belum dimulai"  │
│ (tombol nonaktif)                        │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│ [Judul contoh]  IPS                      │
│ [◐ Akses Ditutup] "Akses ujian ditutup"  │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│ [Judul contoh]  Bahasa Indonesia         │
│ [● Selesai] "Ujian sudah selesai"        │
└──────────────────────────────────────────┘
```
Pesan statis mengikuti baseline §5.10: "Ujian belum dimulai", "Akses ujian ditutup", "Ujian sudah selesai".

| State | Tampilan |
|---|---|
| Kosong | "Belum ada ujian untuk Kelas 4A saat ini." |
| Loading | Skeleton 3 kartu. |
| Error | "Daftar ujian belum bisa dimuat." `[Coba Lagi]`. |
| Offline | "Tidak ada sinyal. Daftar ujian terakhir dimuat {waktu}." Mulai ujian baru dinonaktifkan karena tidak bisa divalidasi (A16). |
| Sesi terkunci | Daftar ujian biasa tidak menawarkan akses baru. Beralih ke A11. |
| Remedial | Hanya ujian yang diizinkan untuk siswa tersebut (A12). |
| Pagar | Status `Sedang Dibuka` tidak menjamin bisa mulai. Server tetap memutuskan setelah nama divalidasi. Jika ditolak, pesan ditampilkan di A05/A11. |

## A05 — Identitas Siswa

Siswa mengetik nama. Server mencocokkan dengan roster Admin. Tidak ada daftar nama siswa yang ditampilkan.

Kondisi normal:

```text
←  [Judul contoh]
Siapa namamu?
Ketik namamu seperti di daftar siswa kelas.
┌────────────────────────────────┐
│ Nama lengkap                   │
└────────────────────────────────┘
(Primary) Lanjut
Catatan kecil: Namamu tidak dipakai sebagai kata sandi.
```

**Kondisi 1 — Nama tidak ditemukan atau salah ketik** `[DITETAPKAN]`

```text
┌ (amber tenang) ──────────────────────────────────────────────┐
│ Nama "[ketikan siswa]" belum ditemukan di daftar siswa       │
│ Kelas 4A. Coba periksa ejaan namamu. Jika masih belum bisa,  │
│ panggil Bapak/Ibu Guru ya.                                   │
└──────────────────────────────────────────────────────────────┘
(Primary) Perbaiki Ejaan Nama      ← fokus kembali ke input, teks tidak dihapus
```

**Kondisi 2 — Nama ganda di kelas yang sama** `[DITETAPKAN: tidak memilih diam-diam | TERBUKA: mekanisme OQ-31]`

```text
┌ (amber tenang) ──────────────────────────────────────────────┐
│ Ada lebih dari satu siswa bernama "[ketikan siswa]" di       │
│ Kelas 4A. Aplikasi tidak memilihkan untukmu.                 │
│ Kamu belum bisa mulai sampai ini dibereskan.                 │
└──────────────────────────────────────────────────────────────┘
(Primary) Kembali, Ubah Nama
┌ [TERBUKA: OQ-31] Area penyelesaian ─────────────────────────┐
│ Cara membereskan nama ganda belum ditetapkan.               │
│ Prototipe tidak menampilkan daftar nama, pilihan acak,      │
│ nomor absen, PIN, atau QR. Isi area ini menunggu keputusan. │
└─────────────────────────────────────────────────────────────┘
```
(Kotak `TERBUKA` adalah catatan desain, bukan tampil di aplikasi.)

**Kondisi 3 — Percobaan sudah digunakan** `[DITETAPKAN]`

```text
┌ (info) ──────────────────────────────────────────────────────┐
│ Kamu sudah pernah mengirim ujian ini.                        │
│ Kalau kamu akan ikut ujian ulang (remedial), minta izin      │
│ dulu kepada Bapak/Ibu Guru.                                  │
└──────────────────────────────────────────────────────────────┘
(Primary) Kembali ke Daftar Ujian
```

**Kondisi lain**

| State | Tampilan |
|---|---|
| Loading | Tombol `Memeriksa…`. |
| Sesi terkunci saat divalidasi | Pindah ke A11. |
| Akses ditutup atau belum dibuka saat divalidasi | "Ujian ini sedang tidak bisa dimulai." Menyebut penyebab sesuai pesan baseline. |
| Percobaan `Sedang Mengerjakan` sebelumnya (aplikasi sempat tertutup) | Pulihkan atau lanjutkan sesuai kebijakan pemulihan server (lihat A15). |
| Offline | A16. |
| Pagar | Siswa tidak pernah membuat atau memilih record `Student` sendiri. |

## A06 — Petunjuk Sebelum Mulai

```text
←  [Judul contoh]
Matematika · 20 soal
Sebelum mulai
 • Jawabanmu tersimpan otomatis di perangkat ini.
 • Jawabanmu dikirim ke server saat ada sinyal.
 • Jawaban baru dianggap terkirim setelah ada tanda berhasil.
 • Kamu bisa kembali ke soal sebelumnya.
 • Tidak ada batas waktu per orang. Kerjakan dengan tenang.
 • Jangan pindah ke aplikasi lain selama ujian.
(Primary) Mulai Ujian
```
Poin "Tidak ada batas waktu per orang" memakai kalimat tenang. Jam penguncian sekolah tidak ditampilkan sebagai hitung mundur. Poin "Jangan pindah aplikasi" berupa peringatan umum tanpa menyebut mekanisme `[TERBUKA: OQ-17]`.

## A07 — Pengerjaan Soal

Bar atas memuat nomor soal, progres, dan pill sinkron. Badge status ujian tidak tampil di layar ini.

```text
┌──────────────────────────────────────────────────────────┐
│ Soal 7 dari 20   ▓▓▓▓▓▓▓░░░░░░░░░░░░░                    │
│ ( ☁✓ Tersinkron ke Server )                  [ ▦ Peta ]  │
├──────────────────────────────────────────────────────────┤
│ ┌ Kartu soal ──────────────────────────────────────────┐ │
│ │ [Teks soal 18sp]       [Gambar bila ada]             │ │
│ └──────────────────────────────────────────────────────┘ │
│  ( Jawaban: lihat varian per tipe )                      │
├──────────────────────────────────────────────────────────┤
│ [ ← Sebelumnya ]                    (Primary) Berikutnya │
└──────────────────────────────────────────────────────────┘
Soal terakhir: tombol Primary menjadi "Periksa & Kirim".
```

Varian jawaban per tipe:

```text
Pilihan Ganda                 Benar/Salah                 Jawaban Singkat           Esai
┌ (A) [teks] ──────────┐      ┌ ( ) Benar ──────────┐     ┌ Ketik jawabanmu ┐       ┌ Tulis jawabanmu ┐
┌ (B)✓ [teks] terpilih ┐      ┌ (●)✓ Salah  ───────┐     └─────────────────┘       │ (kolom besar)    │
┌ (C) [teks] ──────────┐                                                            └─────────────────┘
┌ (D) [teks] ──────────┐      Terpilih: bingkai tebal + latar lembut + ikon ✓ + huruf terisi
```
Kartu pilihan setinggi minimal 56dp. Terpilih ditandai ikon centang dan bingkai, tidak hanya warna.

Pill sinkron (empat bentuk):

| Kode | Label | Tampilan |
|---|---|---|
| `LOCAL_ONLY` | Tersimpan di Perangkat | ( 📱 Tersimpan di Perangkat ) amber tenang |
| `SYNCING` | Menyinkronkan… | ( ⟳ Menyinkronkan… ) amber tenang |
| `SYNCED` | Tersinkron ke Server | ( ☁✓ Tersinkron ke Server ) hijau |
| `SYNC_FAILED` | Belum Terkirim | ( ☁! Belum Terkirim ) amber tenang |

Ketuk pill membuka A08. Pesan menenangkan saat gagal: "Jawabanmu aman tersimpan di perangkat ini dan akan otomatis dikirim saat sinyal kembali."

| State | Tampilan |
|---|---|
| Loading soal | Skeleton kartu soal. Gambar dengan placeholder dan `[Muat Ulang Gambar]` bila gagal. |
| Error gambar | Soal tetap bisa dijawab. Pesan "Gambar belum muncul." |
| Offline | Pengerjaan berlanjut. Pill berubah menjadi `Tersimpan di Perangkat` atau `Belum Terkirim`. Tidak ada layar penghalang. |
| Jam penguncian tiba | **Tidak ada perubahan tampilan.** Siswa `Sedang Mengerjakan` tidak diputus. |
| Pindah aplikasi | Setelah kembali: dialog "Kamu sempat membuka aplikasi lain. Kerjakan ujian di sini saja ya." Tombol `[Lanjut]`. Jawaban tidak hilang. Tidak ada kata curang. `[TERBUKA: OQ-17]` |
| Tombol back sistem | Dialog "Keluar dari ujian? Jawabanmu tetap tersimpan." `[Tetap di Ujian]` `[Keluar]`. |
| Pagar | Tidak ada hitung mundur. Tidak ada tombol kirim yang menandakan "berhasil" sebelum server mengonfirmasi. |

## A08 — Peta Soal & Status Sinkronisasi (bottom sheet)

```text
Peta Soal                                         [Tutup]
 Sudah dijawab 12 · Belum dijawab 8
 (1✓)(2✓)(3✓)(4✓)(5✓)(6✓)(7●)(8 )(9 )(10 )…   ✓ dijawab · ● sekarang · kosong = belum
Status pengiriman jawaban
 ( ☁✓ Tersinkron ke Server ) 10 jawaban
 ( 📱 Tersimpan di Perangkat ) 1 jawaban
 ( ☁! Belum Terkirim ) 1 jawaban     [Kirim Ulang Sekarang]
 Jawaban di perangkat belum dianggap terkirim resmi sampai server mengonfirmasi.
```
Dua daftar dipisah: dijawab atau belum (isi), dan status sinkron (pengiriman). Offline: tombol Kirim Ulang menunjukkan "Menunggu sinyal". Ketuk nomor membuka soal tersebut.

## A09 — Dialog Konfirmasi Pengiriman

```text
Kirim ujian sekarang?
 Kamu menjawab 18 dari 20 soal.
 ⚠ 2 soal belum dijawab: 8, 14     [Lihat Soal]
 Pengiriman dianggap berhasil setelah server mengonfirmasi.
 [ Periksa Lagi ]            (Primary) Ya, Kirim
```
Bila ada jawaban belum tersinkron, tambah baris: "1 jawaban masih menunggu dikirim ke server. Aplikasi akan mengirimnya dulu."

| State | Tampilan |
|---|---|
| Mengirim | Tombol `Mengirim…` dan indikator. Pengiriman ganda dicegah. |
| Offline saat kirim | "Belum ada sinyal. Jawabanmu aman di perangkat ini. Pengiriman akan dicoba lagi otomatis." Layar berpindah ke A10 varian "Menunggu". |
| Gagal | "Belum berhasil terkirim. Jawabanmu aman." `[Coba Lagi]`. |
| Akses ditutup saat itu | A13. |

## A10 — Hasil Pengiriman

Pengiriman resmi hanya setelah server mengonfirmasi. Hasil nilai bergantung pada keputusan terbuka.

Varian konfirmasi (selalu ada):

```text
        ✔
Jawabanmu berhasil dikirim
 [Judul contoh] · Kelas 4A
 Diterima server: {waktu server}
 Terima kasih sudah mengerjakan dengan baik.
(Primary) Selesai
```

Varian menunggu (belum ada konfirmasi server):

```text
        ⏳
Jawabanmu belum tersinkron
 Jawabanmu aman di perangkat ini. Belum dihitung terkirim.
 Aplikasi mencoba lagi otomatis saat ada sinyal.
 ( ☁! Belum Terkirim )    [Kirim Ulang Sekarang]
 Jangan hapus data aplikasi dulu.
```

Tiga bentuk bagian hasil `[TERBUKA: OQ-18, OQ-12]`. Bentuk mana yang tampil, siapa yang memicu, dan kapan, **belum ditetapkan**.

```text
H-1 Hanya konfirmasi          H-2 Nilai sementara berlabel         H-3 Nilai akhir
 "Hasilmu belum tersedia."     Nilai Sementara (otomatis)           Nilai Akhir
 Guru masih memeriksa.         70 / 100                              85 / 100
                               "Masih sementara. Guru belum          "Sudah diperiksa guru."
                                selesai memeriksa."
```
Aturan tampilan yang tetap: nilai sementara dan nilai akhir tidak pernah memakai label yang sama. Tidak ada nilai ditampilkan sebelum tersedia bagi siswa. Soal esai dan jawaban yang perlu diperiksa tidak diberi skor tebakan.

| State | Tampilan |
|---|---|
| Loading hasil | Skeleton. |
| Error muat hasil | "Hasil belum bisa dimuat. Pengirimanmu tetap aman." `[Coba Lagi]`. |
| Offline | Konfirmasi tetap tampil bila sudah diterima. Hasil menunggu koneksi. |
| Pesan terlambat | Jika jawaban diterima setelah akses ditutup: "Jawabanmu diterima setelah akses ditutup. Jawaban yang memerlukan pemeriksaan manual akan diperiksa oleh Guru." Tanpa menjanjikan nilai. |

## A11 — Sesi Ditutup

Tampil saat sesi operasional terkunci dan tidak ada izin yang berlaku.

```text
        🌙
Hari ini ujian sudah ditutup
 Sesi ujian sekolah sudah selesai untuk hari ini.
 Tidak ada ujian yang bisa dimulai sekarang.
[ Kembali ]
Bila punya izin remedial yang berlaku → kartu "Ujian Remedialmu" (A12) tampil di bawah.
```
Sesi `Ditutup Manual` memakai kalimat yang sama tanpa menyebut jam. Jam penguncian tidak ditulis di layar siswa kecuali ada keputusan tampilan. Server kalah jangkau: A14.

## A12 — Akses Remedial yang Diizinkan

```text
Ujian ulang untukmu
 Kamu punya izin ujian ulang:
┌──────────────────────────────────────────┐
│ [Judul contoh] · Matematika              │
│ Izin ujian ulang: 1 kali                 │
│ [✔ Izin Aktif]                           │
│ (Primary) Mulai Ujian Ulang              │
└──────────────────────────────────────────┘
Hanya ujian yang diizinkan untukmu yang tampil di sini.
```
Mulai tetap melalui A05 dan server memeriksa izin. Izin yang luar jam hanya muncul bila memang mengizinkan luar jam. Izin `Kedaluwarsa`, `Dicabut`, atau `Sudah Digunakan`: kartu tidak tampil, atau muncul pesan "Izin ujian ulang sudah tidak berlaku. Tanyakan ke Bapak/Ibu Guru." Pesan tidak menunjuk siswa lain.

## A13 — Akses Ditutup Saat Mengerjakan

```text
        🔒
Akses ujian ditutup
 Akses ujian ini ditutup oleh sekolah.
┌──────────────────────────────────────────────────────────┐
│ ✔ Jawabanmu aman. Tidak ada yang dihapus.                │
│   Jawaban yang sudah ada di perangkat akan dikirim ke    │
│   server dan diperiksa Bapak/Ibu Guru.                   │
└──────────────────────────────────────────────────────────┘
( 📱 Tersimpan di Perangkat )   [Kirim ke Server Sekarang]
 Jawabanmu belum dihitung terkirim sampai server mengonfirmasi.
[ Tutup ]
```
Untuk ujian `Selesai` kalimat utama menjadi "Ujian sudah selesai." Tetap tampil jaminan data lokal dan tanda tertunda. Soal baru tidak bisa dibuka. Jawaban yang tiba setelahnya dicatat terlambat untuk pemeriksaan. Jawaban tidak dibuang.

## A14 — Offline / Error Global

| Kondisi | Tampilan |
|---|---|
| Offline di daftar | Banner atas "Tidak ada sinyal" dan daftar terakhir dimuat. |
| Offline saat mengerjakan | Hanya pill sinkron berubah (A07). Soal tetap berjalan. |
| Error server | "Server sedang sibuk. Coba lagi sebentar ya." `[Coba Lagi]`. |
| Data lokal rusak atau tidak terbaca | "Ada masalah pada data di perangkat ini. Jangan hapus aplikasi. Panggil Bapak/Ibu Guru." Detail pemulihan menunggu kebijakan `ARCHITECTURE`. |

## A15 — Pemulihan Setelah Aplikasi Dimulai Ulang

```text
Ujian [Judul contoh] belum selesai
 Kamu masih mengerjakan ujian ini.
 Jawaban di perangkat ini: 12 soal.
 ( 📱 Tersimpan di Perangkat )
(Primary) Lanjutkan Ujian
[ Kembali ke Awal ]  — jawabanmu tetap tersimpan
```
Baseline §5.6: data lokal dipulihkan. Bila server menolak melanjutkan karena akses ditutup, tampil A13. Bila ada kemungkinan percobaan ganda atau konflik, keputusan dari server dan aplikasi tidak menimpa percobaan lama.

## A16 — Server Tidak Dapat Memvalidasi Mulai Baru

Sesuai `OQ-04`: mulai baru ditolak, jawaban lokal dipertahankan.

```text
        📶
Belum bisa memulai ujian
 Aplikasi belum bisa memeriksa ke server.
 Ujian baru belum bisa dimulai tanpa pemeriksaan itu.
 Kalau kamu sedang mengerjakan ujian, jawabanmu tetap aman.
(Primary) Coba Lagi
```

---

## Cakupan Pesan Siswa (baseline §5.10)

| Pesan baseline | Layar |
|---|---|
| "Ujian belum dimulai" | A04 kartu `Belum Dibuka` |
| "Akses ujian ditutup" | A04 kartu `Akses Ditutup`, A13 |
| "Ujian sudah selesai" | A04 kartu `Selesai`, A13 |
| "Jawaban belum tersinkron" | A07 pill, A08, A10 varian menunggu |
| "Jawaban berhasil dikirim" | A10 konfirmasi |

## Catatan Pagar

- Tidak ada fitur notifikasi push (di luar MVP). Pesan hanya di dalam aplikasi.
- Tidak ada layar daftar seluruh siswa kelas.
- Tidak ada skor atau kunci jawaban di layar pengerjaan.
- Kontras warna adalah target. Belum diuji, dan prototipe tidak mengklaim lulus WCAG.
