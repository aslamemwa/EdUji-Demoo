# PROTOKOL TRANSISI: UJI MANDIRI, DEMONSTRASI SEKOLAH & ROLLOUT PRODUKSI
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/PROTOKOL_TRANSISI_UJI_MANDIRI_DEMO_DAN_ROLLOUT_SEKOLAH.md`**  
**Tanggal Pengesahan: 9 November 2026**  
**Status: Standar Operasional Prosedur (SOP) Transisi Pasca-Stage 7 (Mengikat & Terarah)**

---

## 1. TUJUAN DOKUMEN & PRINSIP DASAR

Dokumen ini menetapkan peta jalan terarah (*transitional roadmap*) pasca selesainya kompilasi teknis Stage 7 (ST7-00 s.d. ST7-05). Protokol ini menjembatani hasil kode sumber ke dalam rangkaian pengujian mandiri oleh pengembang, perbaikan antarmuka multi-stage, demonstrasi kemitraan di hadapan pimpinan sekolah, hingga peluncuran resmi (*rollout*) pada 300 pengguna di SDIT Al-Farih.

```mermaid
flowchart TD
    T1["TAHAP 1: Inventaris & Perbaikan\n(Review Stage 4 s.d. 7)"] --> T2["TAHAP 2: Perencanaan & Verifikasi Otomatis AI\n(Pre-Flight Dry-Run & Test Plan)"]
    T2 --> T3["TAHAP 3: Uji Coba Mandiri Pengembang di Rumah\n(The Anti-Malu Solo Pilot 3-Peran)"]
    T3 --> T4["TAHAP 4: Penggabungan Resmi ke Cabang Main\n(Git Merge & Release Tagging)"]
    T4 --> T5["TAHAP 5: Demonstrasi Kemitraan di Sekolah\n(Presentasi Laptop Pribadi & High-Converting Demo)"]
    T5 --> T6["TAHAP 6: Persetujuan & Migrasi Komputer Sekolah\n(Zero-Rebuild Deployment D-57)"]
    T6 --> T7["TAHAP 7: Uji Beban 300 Siswa (k6) & Gladi Bersih\n(Simulasi 8 Rombel 3A s.d. 6B)"]
```

### Prinsip Operasional yang Mengikat:
1. **Prinsip Pelindung Reputasi (Anti-Malu Protocol — Dokumen 07 §1):**  
   *Seluruh fitur wajib diuji sendiri oleh pengembang di rumah dari laptop dan HP pribadi sampai 100% yakin dan nyaman, sebelum didemokan ke pihak sekolah.*
2. **Prinsip Nol Rupiah & Mandiri (Rp 0 Cost Mandate — Dokumen 08 §7):**  
   Pengujian mandiri dilakukan 100% secara lokal menggunakan jaringan Wi-Fi/Hotspot rumah atau Cloudflare Tunnel gratis. Tidak ada kewajiban menyewa server cloud berbayar.
3. **Prinsip Penundaan Merge (Protected Main Branch):**  
   Cabang `main` dilindungi dan **tidak akan di-merge** sebelum pengembang menuntaskan seluruh pengujian 3 peran (Guru, Siswa, Admin) dan menyatakan kesiapan 100%.

---

## 2. TUJUH TAHAP SIKLUS TRANSISI & ROLLOUT

---

### TAHAP 1: INVENTARISASI & EKSEKUSI PERBAIKAN (STAGE 4 S.D. STAGE 7)
* **Tujuan:** Menyempurnakan setiap ketidaksesuaian visual, alur interaksi, atau logika teknis yang dirasakan kurang nyaman oleh pengembang pada implementasi sebelumnya.
* **Ruang Lingkup Review:**
  * **Stage 4 (Frontend Web):** Tampilan visual portal Admin dan Guru, proporsi padding, font teks Arab (`D-37`), accordion pengaturan, tata letak kartu soal, dan responsivitas layar.
  * **Stage 5 (Backend Logic):** Validasi data DTO, aturan penilaian auto-scoring (`D-64`), mekanisme penundaan nilai esai (`D-50`), dan toleransi waktu ujian (`D-33`, `D-63`).
  * **Stage 6 (Integrasi Client-Server):** Alur login tunggal, sinkronisasi state antar-tab, penanganan sinyal terputus, dan pemutakhiran token JWT.
  * **Stage 7 (Aplikasi Siswa Android):** Tampilan pada HP fisik, ukuran tombol opsi A/B/C/D, navigasi peta soal (Question Map), dialog Kiosk pengawasan, dan kelancaran transisi layar.
* **Tata Cara Kerja:**
  1. Pengguna menyampaikan daftar catatan perbaikan per modul.
  2. Asisten AI menyusun rencana tindakan teknis (*Action Plan & Diff Proposal*).
  3. Menunggu persetujuan pengguna $\rightarrow$ Eksekusi koding $\rightarrow$ Verifikasi unit test $\rightarrow$ Git commit terisolasi.

---

### TAHAP 2: PERENCANAAN UJI & VERIFIKASI OTOMATIS OLEH AI (PRE-FLIGHT DRY-RUN)
* **Tujuan:** Memvalidasi kesiapan sistem secara empiris dan otomatis sebelum pengguna meluangkan waktu untuk menguji secara manual.
* **Mekanisme Pelaksanaan:**
  1. **Penyusunan Master Test Checklist:** AI menyusun lembar panduan pengujian terperinci yang mencakup seluruh skenario dari 3 sudut pandang (Administrator, Guru Pengajar, dan Siswa Peserta).
  2. **Automated Integration Dry-Run:** AI menjalankan pengujian otomatis menyeluruh tanpa data tiruan (*Zero Mock Data Policy*) pada lapisan database PostgreSQL 16, backend NestJS 11, dan unit test Android.
  3. **Konfirmasi Pra-Uji:** AI melaporkan status kesiapan sistem kepada pengguna sebelum pengujian manual dimulai.

---

### TAHAP 3: PENGUJIAN MANDIRI OLEH PENGEMBANG (THE ANTI-MALU SOLO PILOT)
* **Tujuan:** Pengembang secara independen merasakan langsung sistem bekerja dari hulu ke hilir (*end-to-end*) di rumah tanpa ketergantungan pihak eksternal.
* **Konfigurasi Lingkungan:**
  * **Laptop Pengembang:** Menjalankan Backend (`port 4000`), Frontend (`port 3000`), dan PostgreSQL (`port 5432`).
  * **Smartphone Pribadi:** Terpasang aplikasi rilis `EdUji-Siswa-v1.0.apk` yang terhubung ke IP laptop melalui Wi-Fi lokal rumah atau Cloudflare Tunnel.
* **Alur Skenario Penuh (3 Peran Terhubung Langsung):**

```
[LAPTOP: GURU]                         [HP: SISWA]                         [LAPTOP: ADMIN]
1. Buat Bank Soal 4-Tipe               3. Login Tuple (Kelas/Nama/NISN)    6. Monitoring Global (W20)
2. Buat Jadwal Ujian (W08)             4. Kerjakan Soal (PG, Kompleks,     7. Verifikasi Log Keamanan
   dan Aktifkan Sesi (W11)                Esai, Arab)                         Kiosk (D-22 / W21)
                                       5. Uji Mode Pesawat & Force Close
                                          (D-13 / D-43) -> Submit
                                                      │
                                                      ▼
[LAPTOP: GURU PENGAWAS] <─────────────────────────────┘
8. Pantau Live Monitoring (W12)
9. Beri Nilai Esai Manual (W15)
10. Publikasikan Nilai (W17)
11. Unduh Berkas Excel Resmi Format SDIT Al-Farih (D-65)
```

* **Kriteria Kelulusan:**
  * Pengembang menyatakan 100% puas terhadap antarmuka, kenyamanan tombol di HP, kestabilan offline saat mode pesawat, dan ketepatan kalkulasi nilai di Excel.

---

### TAHAP 4: PENGGABUNGAN RESMI KE CABANG PRODUKSI (MERGE KE MAIN)
* **Tujuan:** Menjadikan cabang `main` sebagai versi stabil terpadu yang memuat seluruh ekosistem EdUji secara lengkap.
* **Waktu Pelaksanaan:** **Hanya dilakukan setelah Tahap 1, 2, dan 3 dinyatakan LULUS 100% oleh pengguna.**
* **Tindakan Teknis:**
  1. Berpindah ke cabang `main` (`git checkout main`).
  2. Melakukan merge fast-forward dari `stage7/android`.
  3. Menandai commit rilis dengan Git Tag resmi: **`v1.0.0-pilot`**.

---

### TAHAP 5: DEMONSTRASI KEMITRAAN DI DEPAN PIMPINAN SEKOLAH
* **Tujuan:** Mempresentasikan keunggulan sistem EdUji kepada Kepala Sekolah, Wakil Kepala Sekolah, dan Dewan Guru SDIT Al-Farih (*High-Converting Demo*).
* **Peralatan:** Membawa laptop pengembang sendiri + proyektor sekolah (tidak menyentuh komputer sekolah).
* **Alur Demonstrasi:**
  1. Menampilkan keanggunan antarmuka modern *Dark Slate `#0D1526`* di layar proyektor.
  2. Menunjukkan kemudahan guru dalam membuat soal teks Arab dengan harakat lengkap (`D-37`) dan rumus matematika.
  3. **Aksi Interaktif:** Meminta Kepala Sekolah / Ustazah mencoba menjawab 2 butir soal contoh langsung dari HP mereka.
  4. Menampilkan di layar proyektor bahwa jawaban dan nilai mereka seketika terdeteksi di dashboard guru (*efek transparansi dan kecanggihan real-time*).

---

### TAHAP 6: PERSETUJUAN & MIGRASI KE KOMPUTER SERVER SEKOLAH
* **Tujuan:** Memindahkan server dari laptop pengembang ke komputer laboratorium komputer / TU sekolah setelah kesepakatan resmi disetujui.
* **Prosedur Migrasi (Zero Headache Migration — Dokumen 07 §3):**
  1. Menggunakan paket mandiri (*ADR-05 Portabilitas Zero-Rebuild / D-57*).
  2. Menyalin berkas snapshot database (`.sql`) atau impor bank soal via Excel.
  3. Mengonfigurasi IP statis LAN sekolah pada server dan mengaktifkan isolasi Access Point Wi-Fi (`D-60`).
  4. Menjalankan skrip *clean-slate* untuk menghapus riwayat jawaban uji coba pengembang, sehingga sistem 100% bersih untuk data ujian sekolah.

---

### TAHAP 7: UJI BEBAN 300 SISWA SERENTAK (LOAD TEST k6) & GLADI BERSIH
* **Tujuan:** Menjamin keandalan infrastruktur server dan router sekolah saat menghadapi puncak beban pengerjaan serentak.
* **Dasar Perhitungan Kapasitas 300 Siswa (`D-66`):**
  $$\text{Total Pengguna} = (8 \text{ Rombel [3A s.d. 6B]} \times 30\text{--}35 \text{ Siswa}) + \text{Guru} + \text{Proktor/Admin} \approx 300 \text{ Pengguna}$$
* **Prosedur Pengujian:**
  1. **Simulasi Beban Sintetis (k6 CLI):** Menjalankan skenario 300 Virtual Users (VU) yang menembak autosave batch secara simultan selama 10 menit.
     * *Ambang Batas Keberhasilan:* Error rate < 1%, utilisasi RAM server < 1.5 GB, latensi P95 < 2 detik.
  2. **Gladi Bersih Bertahap (Real Pilot):**
     * Sesi 1: Uji coba 1 kelas (misal Kelas 4A, ~30 siswa).
     * Sesi 2: Uji coba 1 angkatan (Kelas 4A + 4B, ~60 siswa).
     * Sesi 3: Pelaksanaan ujian resmi 8 kelas serentak (300 siswa).

---

## 3. MATRIKS TANGGUNG JAWAB & KENDALI MUTU (QUALITY GATE)

| Tahap | Penanggung Jawab | Kriteria Kesiapan Melangkah ke Tahap Berikutnya |
| :--- | :---: | :--- |
| **Tahap 1** | Pengguna & AI | Seluruh catatan revisi Stage 4 s.d. 7 selesai di-commit tanpa regresi. |
| **Tahap 2** | Antigravity AI | Checklist uji siap, seluruh automated integration tests 100% hijau. |
| **Tahap 3** | Pengguna (Solo) | Alur Guru $\rightarrow$ Siswa $\rightarrow$ Admin berhasil, rasa aplikasi mantap. |
| **Tahap 4** | Pengguna & AI | Repositori bersih, merge ke `main` sukses, Git Tag `v1.0.0-pilot` disematkan. |
| **Tahap 5** | Pengguna | Kepala Sekolah & Ustazah menyetujui implementasi sistem EdUji. |
| **Tahap 6** | Pengguna & AI | Server sekolah beroperasi pada LAN lokal, data master terpasang bersih. |
| **Tahap 7** | Tim Sekolah & AI | Load test k6 300 VU lulus, gladi bersih berhasil, siap ujian resmi. |

---

*Dokumen ini diterbitkan sebagai pedoman transisi resmi proyek EdUji menuju kesuksesan implementasi di SDIT Al-Farih Makassar.*