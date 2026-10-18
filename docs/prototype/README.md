# Prototipe UI/UX Tahap 3 — EduExam (Wireframe Bertahap)

**Status dokumen:** `[RANCANGAN — MENUNGGU TINJAUAN PEMILIK]`. Ini wireframe tingkat struktur, **bukan desain final**. Satu halaman yang selesai tidak berarti desain final (Baseline §26).
**Acuan:** [PROJECT_BASELINE.md](../../PROJECT_BASELINE.md) → [UI_UX_GUIDELINES.md](../UI_UX_GUIDELINES.md) → [DECISION_LOG.md](../DECISION_LOG.md).
**Batasan:** tidak ada backend, endpoint, migration, perubahan skema, atau fitur di luar baseline.

Berkas:
- [WEB_WIREFRAMES.md](WEB_WIREFRAMES.md) — website Admin/Guru (W01–W24).
- [ANDROID_WIREFRAMES.md](ANDROID_WIREFRAMES.md) — aplikasi Android siswa (A01–A16).

## 1. Konvensi Wireframe

| Notasi | Arti |
|---|---|
| `{appName}` | Nilai dari konfigurasi aplikasi. Wireframe memakai token ini, bukan teks tetap. Nilai eksplorasi: EduExam. |
| `{schoolName}` | Nilai dari `SchoolProfile`. Nilai awal: SDIT Al-Farih. Dapat diubah Admin. |
| `{lockTime}` `{tz}` | Dari `OperationalSession` dan `SchoolProfile`. Contoh visual `16.00 WITA` **bukan nilai final** (`OQ-01`). |
| `[DATA CONTOH]` | Semua nama siswa, angka, dan tanggal di wireframe adalah contoh. Mock data wajib diberi tanda ini (Baseline §5.2). |
| `[TERBUKA: OQ-xx]` | Area yang bergantung pada keputusan terbuka. Hanya state yang disiapkan, aturan final tidak ditetapkan. |
| `(Primary)` | Tombol primer. Maksimal satu per tampilan (`UI_UX_GUIDELINES §12.5`). |
| `[ ]` `( )` | Kotak centang dan radio. |

## 2. Lima Sumbu Status yang Dipisah

Lima sumbu ini tidak pernah dijadikan satu badge atau satu variabel, meski warnanya sama (`D-48`).

| Sumbu | Label UI | Kode | Lokasi komponen |
|---|---|---|---|
| Status ujian per kelas (`ExamClassAccess`) | Belum Dibuka · Sedang Dibuka · Akses Ditutup · Selesai | `NOT_OPEN` `OPEN` `ACCESS_CLOSED` `COMPLETED` | Badge berikon di kolom **Akses**. Kartu ujian di Android. |
| Sesi operasional (`OperationalSession`) | Sesi Operasional Aktif · Sesi Terkunci Otomatis · Sesi Ditutup Manual | `OPEN` `LOCKED_AUTO` `LOCKED_MANUAL` | **Bar konteks global** di header web. Banner di Android. |
| Status percobaan (`ExamAttempt`) | Belum Mulai · Sedang Mengerjakan · Sudah Dikirim | `NONE` `IN_PROGRESS` `SUBMITTED` | Kolom **Percobaan** pada pemantauan dan hasil. |
| Status penilaian | Nilai Sementara Otomatis · Perlu Diperiksa · Nilai Akhir · (Hasil Dipublikasikan `[TERBUKA]`) | `AUTO_GRADED` `NEEDS_REVIEW` `FINALIZED` `PUBLISHED` | Tiga kolom nilai terpisah. |
| Status sinkronisasi jawaban | Tersimpan di Perangkat · Menyinkronkan… · Tersinkron ke Server · Belum Terkirim | `LOCAL_ONLY` `SYNCING` `SYNCED` `SYNC_FAILED` | **Pill sinkronisasi** di bar atas layar pengerjaan Android. Pada web hanya sebagai informasi, bukan status ujian. |

Tambahan di luar lima sumbu: status pengecualian terlambat (`LATE_NEEDS_EXCEPTION` `PENDING` `APPROVED` `REJECTED`) dan status izin remedial (`ACTIVE` `USED` `REVOKED` `EXPIRED`). Keduanya punya badge tersendiri.

Aturan bentuk: setiap badge memakai **ikon + label teks**. Warna tidak pernah menjadi satu-satunya penanda.

## 3. Matriks Cakupan State

Legenda: ✔ dirancang · — tidak relevan · ◐ dirancang sebagai placeholder untuk keputusan terbuka.

| Layar | Kosong | Loading | Error | Akses ditolak | Offline/Sinkron | Penilaian | Remedial | Konfirmasi |
|---|---|---|---|---|---|---|---|---|
| W01 Login | — | ✔ | ✔ | ✔ (akun nonaktif) | ✔ | — | — | — |
| W04/W05 Dashboard | ✔ | ✔ | ✔ | — | ✔ | ✔ (antrean) | ✔ (ringkas) | — |
| W06–W08 Bank soal | ✔ | ✔ | ✔ | ✔ | ✔ | — | — | ✔ |
| W09–W10 Wadah ujian | ✔ | ✔ | ✔ | ✔ | ✔ | — | — | ✔ |
| W11 Kontrol akses | ✔ | ✔ | ✔ | ✔ (Guru read-only) | ✔ | — | — | ✔ |
| W12 Pemantauan | ✔ | ✔ | ✔ | — | ✔ | — | — | — |
| W13–W15 Hasil dan pemeriksaan | ✔ | ✔ | ✔ | — | ✔ | ✔ | — | ✔ |
| W16 Pengecualian terlambat | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | — | ✔ |
| W17 Publikasi dan ekspor | ✔ | ✔ | ✔ | ◐ | ✔ | ◐ | — | ✔ |
| W18 Remedial | ✔ | ✔ | ✔ | ✔ | ✔ | — | ✔ | ✔ |
| W19 Data master | ✔ | ✔ | ✔ | ✔ | ✔ | — | — | ✔ |
| W20 Sesi dan profil | — | ✔ | ✔ | ✔ | ✔ | — | ✔ (info) | ✔ |
| W21 Audit | ✔ | ✔ | ✔ | ✔ | ✔ | — | — | — |
| W22 Notifikasi | ✔ | ✔ | ✔ | — | ✔ | ✔ | ✔ | — |
| A02–A04 Kelas/Kelompok/Ujian | ✔ | ✔ | ✔ | — | ✔ | — | ✔ | — |
| A05 Identitas | — | ✔ | ✔ | — | ✔ | — | ✔ | — |
| A07–A08 Pengerjaan | — | ✔ | ✔ | — | ✔ | — | — | — |
| A09–A10 Kirim dan hasil | — | ✔ | ✔ | — | ✔ | ◐ | — | ✔ |
| A11–A13 Sesi/akses ditutup | — | ✔ | ✔ | — | ✔ | — | ✔ | — |

## 4. Keputusan Terbuka yang Hanya Berupa Placeholder

| ID | Tampil di prototipe sebagai | Yang **tidak** ditetapkan |
|---|---|---|
| `OQ-18` `OQ-12` Publikasi hasil | W17, W13, A10: tiga bentuk layar hasil siswa (hanya konfirmasi · nilai sementara berlabel · nilai akhir). W17 memberi dua varian tata letak kontrol publikasi untuk ditinjau. | Siapa yang menekan Publikasikan. Apakah nilai sementara boleh dipublikasikan sebelum pemeriksaan selesai. |
| `OQ-31` Nama ganda | A05 state nama ganda. W19 peringatan roster. | Mekanisme penyelesaian. Apakah `full_name` wajib unik. |
| `OQ-01` Jam kunci default | Semua teks jam memakai `{lockTime}`. Contoh `16.00 WITA` ditandai contoh. | Nilai default final. |
| `OQ-07` Timeout sesi | W01 dan W23 menampilkan pesan sesi berakhir tanpa angka. | Angka 10 jam dan 7 hari. |
| `OQ-13` Siapa boleh ubah `SchoolProfile` | W20 hanya Admin, sebagai asumsi default dokumen. | Perubahan peran. |
| `OQ-15` Normalisasi jawaban singkat | W15 hanya menampilkan hasil klasifikasi `NEEDS_REVIEW`. | Aturan toleransi. |
| `OQ-17` Deteksi pindah aplikasi | A07 peringatan generik. W12/W21 menampilkan `SecurityEvent` sebagai indikasi. | Mekanisme teknis. Wording tidak boleh menuduh curang. |
| `OQ-12` Batas edit wadah ujian setelah berjalan | W10 menampilkan banner info pada ujian yang sudah dibuka. | Batas edit. |
| `OQ-16` Pembukaan otomatis terjadwal | Tidak dirancang. | — |
| `OQ-22` Retensi · `OQ-24` Arsip/hapus · `OQ-25` Snapshot soal | Tombol hapus pada data master dan soal memakai label **Nonaktifkan/Arsipkan** sebagai kandidat. | Kebijakan retensi, penghapusan, dan versi soal. |

## 5. Pemeriksaan Kesesuaian Baseline (ringkas)

Pemeriksaan penuh ada di laporan akhir Tahap 3. Pagar utama yang dipegang:
- Tidak ada login, sandi, PIN, QR, atau nomor absen siswa.
- Tidak ada timer durasi per siswa. Hanya ada jam penguncian global.
- Tidak ada fitur absensi. Modul bernama **Pemantauan Pengerjaan Ujian**.
- Pembuatan wadah ujian oleh Guru tidak membuka akses siswa. Status awal kelas `Belum Dibuka`.
- Jam kunci tidak memutus `Sedang Mengerjakan`. Jawaban lokal tidak dihapus.
- `Sedang Dibuka` saja tidak cukup untuk mulai (`D-46`).
- Remedial terikat 1 siswa roster, 1 ujian, 1 percobaan tambahan.
- Klaim kontras WCAG tidak dibuat. Semua kontras berstatus target dan belum diuji.
