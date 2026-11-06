# RENCANA KERJA KOMPREHENSIF TAHAP EDITING FRONTEND STAGE 4
## Universal Cross-Device & Cross-Browser Precision
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (CBT Offline-First SDIT Al-Farih)  
**Tanggal Penyusunan:** 6 November 2026  
**Status:** Dokumen Operasional Resmi (Tahap Editing / Jeda Uji Coba Mandiri 1)  
**Tujuan:** Menjamin seluruh 24 layar (W01 s.d. W24) dan antarmuka web EdUji tampil presisi, responsif, dan nyaman digunakan di seluruh perangkat (PC, monitor ultrawide, laptop, tablet, HP) dan seluruh peramban modern, tanpa merusak atau mengubah skema data, nama ID, maupun mesin status *rework* yang telah ditetapkan.

---

## 1. Matriks Target Perangkat & Resolusi Uji

| Kategori Perangkat | Rentang Resolusi | Target Uji Spesifik | Fokus Pemeriksaan |
|---|---|---|---|
| **HP / Ponsel Pintar** | `360px` – `430px` | iPhone SE, iPhone 14/15, Samsung Galaxy S/A series, Xiaomi | Bebas *horizontal scroll* liar, tombol sentuh $\ge 44\text{px}$, form anti auto-zoom, teks terbaca jelas |
| **Tablet / iPad** | `768px` – `1024px` | iPad Air/Mini, Samsung Galaxy Tab, mode potret & lanskap | Tata letak 2 kolom seimbang, modal dialog proporsional, drawer navigasi responsif |
| **Laptop Standar** | `1366px` – `1440px` | ThinkPad, MacBook Air, laptop sekolah 13"–14" | Sidebar *icon-rail* / ekspansi nyaman, kepadatan informasi pas |
| **PC Monitor & Ultrawide** | `1920px` – `2560px`+ | Monitor PC desktop 24", 27", hingga layar 4K | Pembatas lebar kontainer (*max-w*), teks tidak melar tipis ke pinggir, hierarki visual kokoh |
| **Semua Browser** | *All Engines* | Chrome, Edge, Safari (iOS/macOS), Firefox, Samsung Internet | Rendering font Amiri (Arab) bebas terpotong harakat, Autoprefixer CSS aktif |

---

## 2. Diagram Alur 4 Fase Rencana Kerja Editing

```mermaid
flowchart TD
    Fase1["FASE 1: Audit Titik Kritis Multi-Viewport\n(Tabel Lebar, Header Mobile, Modal, Font Arab)"] --> Fase2["FASE 2: Pondasi Global & Safe Area\n(layout.tsx, globals.css, app-shell.tsx)"]
    Fase2 --> Fase3["FASE 3: Penyempurnaan 5 Klaster Layar\n(Klaster A s/d Klaster E, W01 s/d W24)"]
    Fase3 --> Fase4["FASE 4: Verifikasi & Uji Ketat Multi-Device\n(npm run lint, build 43/43 pages, Uji 3 Viewport)"]
```

---

## 3. Rincian 4 Fase Kerja

### FASE 1: Audit Komprehensif Titik Kritis (Pemeriksaan Awal Multi-Viewport)
*Tujuan: Memetakan komponen mana saja yang saat ini masih kaku (*rigid*) ketika dipersempit ke resolusi 360px (HP) atau diperlebar ke 1920px (Monitor).*

1. **Audit Tabel Lebar:**
   - Memeriksa tabel dengan 5–8 kolom (Data Siswa W19-S, Kontrol Akses W11, Monitoring W12, Rekap Nilai W13, dan Audit Log W21) pada layar $\le 400\text{px}$.
   - Memastikan pembungkus tabel memiliki atribut `overflow-x-auto` yang mulus tanpa merusak tata letak kontainer luar.
2. **Audit Header Bar & Navigasi Mobile:**
   - Memeriksa keselarasan logo EdUji, nama sekolah SDIT Al-Farih, lencana peran (`ADMIN`/`TEACHER`), lonceng notifikasi, dan tombol hamburger drawer di HP.
   - Mencegah teks nama sekolah melar atau menimpa tombol aksi profil di layar $\le 375\text{px}$.
3. **Audit Modal Dialog:**
   - Memeriksa jendela pop-up (seperti Form Tambah Siswa, Salin Roster, Ekspor Excel) agar tombol aksi ("Simpan" / "Batal") tidak terpotong oleh bagian bawah layar HP.
4. **Audit Input Formulir & Aksara Arab:**
   - Memeriksa font Arab (*Amiri*) pada teks soal PAI dan Mufradat Bahasa Arab di layar sempit agar harakat (tanda baca atas/bawah) tidak terpotong garis tepi (*anti-clipping*).

---

### FASE 2: Standardisasi Pondasi Global, Font & Safe Area
*Tujuan: Menyiapkan wadah (*shell*) yang kebal terhadap keunikan peramban HP (misal poni/notch iPhone dan address bar dinamis).*

1. **Penyempurnaan Viewport Meta di `src/frontend/src/app/layout.tsx`:**
   - Menambahkan konfigurasi `viewport-fit=cover` untuk dukungan penuh layar berponi (*notch* / *Dynamic Island* iPhone) serta tablet modern.
2. **Safe Area & Anti-Clipping Typography di `src/frontend/src/app/globals.css`:**
   - Menambahkan utilitas CSS *safe-area-inset* (`padding-top: env(safe-area-inset-top)`, dsb.).
   - Memastikan font aksara Arab `Amiri` memiliki toleransi *line-height* $\ge 1.6$ sehingga harakat atas/bawah tidak terpotong di browser apa pun.
   - Mengaktifkan `-webkit-overflow-scrolling: touch` agar penggeseran tabel di layar sentuh iPhone/Android terasa mulus seperti aplikasi *native*.
3. **Penyempurnaan Header & Mobile Drawer di `src/frontend/src/components/layout/app-shell.tsx`:**
   - Memastikan drawer sidebar mobile otomatis menutup saat berpindah halaman dan backdrop blur menutup layar dengan sempurna di semua resolusi.

---

### FASE 3: Penyempurnaan 5 Klaster Layar (Eksekusi Bertahap)
*Tujuan: Menerapkan penataan visual responsif per menu tanpa mengubah struktur logika data atau nama ID.*

* **Klaster A: Autentikasi & Akun (W01, W02, W23)**
  - Kartu login W01 dan ganti sandi W02 dioptimalkan: di PC berposisi tengah elegan, di HP otomatis mengisi lebar layar (*full width*) dengan margin aman 16px.
  - Form W23 (Akun Pribadi): pada desktop tampil 2 kolom berdampingan, pada tablet/HP bertumpuk vertikal (*single column*) yang ergonomis.
* **Klaster B: Data Master & Tabel Lebar (W19-C, W19-T, W19-S, W19-M)**
  - Pembungkus tabel data master dilengkapi indikator visual geser halus (*horizontal scroll wrapper*) agar pengguna HP tahu tabel bisa digeser ke kanan untuk melihat aksi.
  - Kartu aksi massal (*bulk action bar*) di W19-S menempel rapi di bagian bawah layar HP saat siswa dipilih.
* **Klaster C: Bank Soal & Siklus Ujian Guru (W06, W07, W08, W09, W10)**
  - Editor Soal W07: Pilihan tipe soal (PG, BS, Jawaban Singkat, Esai) responsif 2 baris di HP, dan input multi-kunci jawaban singkat fleksibel.
  - Layar Pratinjau Siswa W08: Divalidasi presisi tepat 16px font soal siswa di HP dan desktop.
  - Form Buat Ujian W10: Grid pengaturan jadwal dan rombel target teratur rapi tanpa kolom terhimpit.
* **Klaster D: Kontrol Akses LAN, Pengawasan & Koreksi (W11, W12, W15, W14, W13, W17, W18)**
  - Kontrol Akses LAN W11: Tombol aksi status (*Buka*, *Tutup*, *Selesaikan*) tetap proporsional dan mudah ditekan di HP.
  - Live Monitoring W12 & Rekap W13: *Summary metric strip* (kotak angka ringkasan) responsif dari 4 kolom di PC menjadi 2x2 di tablet dan tumpukan rapi di HP.
  - Koreksi Esai W15 & Detail W14: Form penilaian guru dan catatan koreksi nyaman digunakan di layar tablet saat guru mengoreksi di mana saja.
* **Klaster E: Pengaturan, Audit, Notifikasi & Modal Global (W20, W21, W22, W24)**
  - Pengaturan W20: Form profil sekolah dan sesi operasional tidak melebar (*no horizontal bleed*).
  - Modal Dialog Global: Di PC berupa pop-up tengah, di HP bertransformasi menjadi dialog *bottom sheet* dengan tombol aksi selalu menempel di bawah (*sticky footer*).

---

### FASE 4: Verifikasi & Uji Multi-Device / Multi-Browser
*Tujuan: Memastikan tidak ada regresi dan kualitas kode tetap bersih 100%.*

1. **Uji Kompilasi & Lint:**
   - Menjalankan `npm run lint` (wajib 0 error, 0 warning).
   - Menjalankan `npm run build` (wajib 43/43 halaman lulus kompilasi static/SSR).
2. **Uji Otomasi Multi-Viewport:**
   - Menjalankan script test otomatis untuk menguji ukuran render dan integritas HTML pada viewport Mobile (375px), Tablet (768px), dan Desktop (1920px).
3. **Penyajian Laporan Akhir:**
   - Menyajikan laporan perbandingan sebelum dan sesudah *editing* kepada pengguna untuk evaluasi sebelum dilakukan instruksi *commit*.

---

## 4. Prosedur Keamanan & Batasan yang Dikunci

1. **ZERO ID / State Mutation:** Tidak boleh ada perubahan pada nama `studentId`, `examId`, status enum (`OPEN`, `NOT_OPEN`, `COMPLETED`, dll.), maupun payload mock data.
2. **CSS Utility Driven:** Seluruh penyesuaian hanya menggunakan kelas Tailwind CSS dan variabel tema yang sudah ada.
3. **No Breaking Layout:** Komponen di desktop tidak boleh rusak atau berubah bentuk saat kita menambahkan penyesuaian untuk HP.
4. **Dokumentasi Terintegrasi:** Setiap perubahan dicatat di `docs/` dan diverifikasi sebelum melanjutkan ke tahapan REWORK berikutnya (Stage 5).
