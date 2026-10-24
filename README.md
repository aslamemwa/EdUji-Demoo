# EduExam

Platform ujian digital sekolah: website admin/guru, aplikasi Android siswa, backend/API bersama, dan database pusat.

> **Status proyek:** **Tahap 3 (Prototipe UI/UX Statis & Wireframe Selesai Diimplementasikan — Menunggu Review/Persetujuan Pemilik Sebelum Tahap 4).** Belum ada backend, endpoint API produksi, migration database, atau kode aplikasi Next.js/Android native. Sumber acuan utama: [PROJECT_BASELINE.md](PROJECT_BASELINE.md) dan memori proyek berkelanjutan [docs/AI_PROJECT_STATE.md](docs/AI_PROJECT_STATE.md).

## Konfigurasi identitas (appName dan schoolName)

| Nilai | Arti | Sifat |
|---|---|---|
| `appName` | Nama produk sementara untuk eksplorasi visual: **EduExam** (bersyarat pemeriksaan merek resmi; jika ada konflik relevan, evaluasi **EdUji**) | Identitas produk |
| `schoolName` | Nama sekolah pengguna; **nilai awal: SDIT Al-Farih** | **Dapat diubah** lewat profil sekolah; tidak boleh ditulis keras (hardcode) di UI, ekspor, atau notifikasi |

Keduanya dipakai terpisah di seluruh dokumen dan nanti di kode. Detail: [DATA_MODEL.md](docs/DATA_MODEL.md) (`SchoolProfile`) dan [DECISION_LOG.md](docs/DECISION_LOG.md) (D-03, D-38).

**Status nama produk (OQ-29):** *EduExam* ditetapkan sebagai nama produk sementara untuk eksplorasi visual Tahap 2. Pemeriksaan merek resmi (DJKI/PDKI) tetap menjadi **pekerjaan terpisah yang belum selesai**; jika ditemukan konflik relevan, evaluasi *EdUji*. Pencarian web awal **bukan legal clearance**. Dokumen ini tidak menyatakan EduExam atau EdUji sudah terdaftar atas nama pemilik proyek. Nama folder proyek tidak menentukan nama produk.

## Legenda status keputusan (berlaku di semua dokumen)

| Tanda | Arti |
|---|---|
| **[DITETAPKAN]** | Sudah tertulis sebagai keputusan/kebutuhan di baseline atau disetujui eksplisit oleh pemilik. Tidak boleh diubah tanpa persetujuan pemilik. |
| **[REKOMENDASI]** | Usulan yang ada di baseline, atau diajukan pemilik/dokumentasi ini, tetapi **belum disetujui final**. Tidak boleh diperlakukan sebagai keputusan. |
| **[TERBUKA]** | Belum diputuskan. Dicatat sebagai pertanyaan `OQ-xx` di [DECISION_LOG.md](docs/DECISION_LOG.md). Tidak boleh diimplementasikan sebagai final. |
| **[KONFIRMASI]** | Arah sudah ada, tetapi detail, angka, atau nilai tertentu masih harus dikonfirmasi pemilik (mis. nilai default jam sekolah 16.00 WITA, 10 jam idle). |

## Daftar dokumen

| Dokumen | Isi |
|---|---|
| [docs/AI_PROJECT_STATE.md](docs/AI_PROJECT_STATE.md) | **[UTAMA]** Ringkasan memori proyek berkelanjutan untuk ChatGPT (via GitHub) & AI coding agent |
| [docs/AI_WORKLOG.md](docs/AI_WORKLOG.md) | Catatan riwayat pekerjaan kronologis beserta bukti file, pengujian, dan commit |
| [docs/AI_RECOVERY_REPORT.md](docs/AI_RECOVERY_REPORT.md) | Laporan audit pemulihan dan penyelesaian akhir Misi A & Misi B |
| [docs/PRD.md](docs/PRD.md) | Tujuan, peran, modul, kebutuhan fungsional/nonfungsional, di luar cakupan |
| [docs/APP_FLOW.md](docs/APP_FLOW.md) | Alur admin, guru, siswa, dan gangguan; mesin status |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Komponen, lapisan, prinsip, sinkronisasi offline, struktur repo |
| [docs/DATA_MODEL.md](docs/DATA_MODEL.md) | Entitas, relasi, status, aturan penghapusan dan audit |
| [docs/API_CONTRACT.md](docs/API_CONTRACT.md) | Konvensi kontrak, kapabilitas API, idempotensi, galat (tanpa endpoint final) |
| [docs/UI_UX_GUIDELINES.md](docs/UI_UX_GUIDELINES.md) | Arah desain, anti-template, design system, sitemap, dan eksplorasi visual Tahap 2 |
| [docs/SECURITY.md](docs/SECURITY.md) | Model ancaman, kontrol akses, sesi, penguncian, retensi |
| [docs/TESTING.md](docs/TESTING.md) | Strategi dan matriks tes, beban bertahap |
| [docs/DECISION_LOG.md](docs/DECISION_LOG.md) | Keputusan ditetapkan, rekomendasi, pertanyaan terbuka, masalah baseline |

## Ringkasan produk

- **Peran:** admin (akun individual), guru (akun individual, melihat semua kelas), siswa (tanpa akun pada MVP).
- **Kelas:** 3A, 3B, 4A, 4B, 5A, 5B, 6A, 6B (~30 siswa/kelompok, ~240 total; uji beban sampai 300 pengguna virtual).
- **Penguncian otomatis operasional** setelah jam sekolah yang dapat dikonfigurasi (zona waktu sekolah di Bima: `Asia/Makassar`; pukul `16.00 WITA` dipakai hanya sebagai contoh visual sementara dan nilai default jam sekolah tetap ditandai terbuka). Ini **bukan** timer durasi per siswa (timer per siswa di luar cakupan MVP).
- **Remedial:** izin hanya untuk siswa dan ujian yang dipilih guru; tidak membuka ujian bagi siswa lain.
- **Jawaban tidak dihapus** saat ujian ditutup. Server adalah sumber status resmi; jawaban lokal ditangani lewat kebijakan sinkronisasi (lihat ARCHITECTURE dan DECISION_LOG).

## Aturan untuk AI coding assistant

Ringkas dari baseline bagian 19. Wajib dibaca sebelum mengubah apa pun:

1. Baca README dan dokumen terkait di `docs/`.
2. Cari definisi entitas, enum, API, dan migration yang sudah ada sebelum membuat yang baru; jangan membuat duplikat.
3. Jangan mengubah kontrak API atau skema database tanpa menjelaskan dampaknya.
4. Catat keputusan baru di `DECISION_LOG.md`; **jangan mengarang keputusan yang berstatus [TERBUKA]**.
5. Perbarui dokumentasi dan tes bila perilaku berubah.
6. Jangan menaruh rahasia/kredensial di frontend atau repositori. Jangan melakukan hardcode jam operasional atau nama sekolah ke komponen UI.
7. Jangan menghapus fitur atau mengganti kebutuhan produk demi kemudahan implementasi tanpa persetujuan pemilik.
8. Setelah perubahan, laporkan file yang berubah, alasan, dampak, tes yang dijalankan, dan hal yang belum selesai.

## Rencana tahap (dari baseline bagian 29)

1. Validasi PRD dan App Flow → 2. Sitemap, eksplorasi visual, design system → 3. Prototipe UI/UX → 4. Struktur proyek, model data, kontrak API, dokumentasi → 5. Frontend dengan mock data via service layer → 6. Backend, database, autentikasi, aturan bisnis → 7. Integrasi Android, penyimpanan lokal, sinkronisasi → 8. Pengujian keamanan, fungsi, jaringan, beban → 9. Deployment, backup, evaluasi kesiapan.

Posisi saat ini: **Tahap 3 Selesai (Prototipe UI/UX Visual & Wireframe Telah Selesai) — Menunggu Review/Persetujuan Pemilik Sebelum Tahap 4.**
- Hub Prototipe: Buka berkas [prototype/index.html](prototype/index.html) langsung di peramban (browser).
- Prototipe Web Admin/Guru: [prototype/web/index.html](prototype/web/index.html) (mencakup W01–W24 dengan toolbar kontrol peran, koneksi, sesi, dan state).
- Prototipe Android Siswa: [prototype/android/index.html](prototype/android/index.html) (mencakup A01–A16 dalam representasi visual layar ponsel HTML).
- Wireframe tekstual tersimpan di [docs/prototype/](docs/prototype/). Belum ada kode backend, endpoint, atau skema database yang dibuat.
