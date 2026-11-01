# LAPORAN PENYEMPURNAAN EDITOR SOAL GURU: RESIZE GAMBAR & DUKUNGAN FONT ARAB (STAGE 3)

**Proyek:** EdUji (Stage 3 — Prototipe Interaktif Web & Android)  
**Tanggal:** 01 November 2026  
**Status Pengujian:** 282/282 Regression Tests LULUS (100% PASS) | 7/7 Bukti Visual Terverifikasi  
**Integritas Dokumen Terkunci:** `PROJECT_BASELINE.md` (31.455 byte — 0 diff), `docs/PRD.md` (0 diff), `docs/DECISION_LOG.md` (0 diff)

---

## 1. Ringkasan Singkat Fitur yang Disempurnakan

Penyempurnaan editor soal Guru pada Stage 3 EdUji difokuskan pada dua kapabilitas utama antarmuka pengajaran tanpa merombak arsitektur maupun alur pembuatan soal yang telah ada:

1. **Pengaturan Ukuran Gambar Canva-Style**:
   - Guru dapat memilih gambar yang telah dimasukkan ke dalam teks soal maupun pilihan jawaban, yang memicu munculnya overlay resizer dengan garis seleksi biru dan 4 pegangan sudut (corner handles: NW, NE, SE, SW).
   - Menarik pegangan sudut secara interaktif mengubah ukuran gambar secara langsung (*live resize*) dengan mengunci rasio aspek (*aspect ratio lock*) agar gambar tidak terdistorsi (tidak gepeng).
   - Pengaturan ukuran gambar bersifat independen: gambar di teks soal dan gambar pada masing-masing opsi pilihan jawaban (A, B, C, D) memiliki dimensi mandiri yang tidak saling memengaruhi.
   - Dilengkapi batas ukuran kontainer editor, *badge* indikator dimensi langsung (`W × H px`), deteksi peringatan jika gambar beresolusi rendah diperbesar berlebihan (> 1.5× resolusi asli), serta otomatis menyembunyikan handle seleksi saat Guru mengklik area di luar gambar (*unselected*).
2. **Dukungan Bahasa Arab & Font Khusus (Sakkal Majalla)**:
   - Guru dapat menulis soal dan pilihan jawaban dalam bahasa Arab murni berharakat lengkap, bahasa Indonesia, maupun campuran dua bahasa (*BiDi - Bidirectional Text*).
   - Disediakan pilihan font khusus Arab dengan prioritas utama **Sakkal Majalla** (font bawaan native Windows), didampingi *webfont fallback* resmi **Amiri** dan **Noto Naskh Arabic** (Google Fonts).
   - Arah penulisan Kanan-ke-Kiri (*RTL*) dan Kiri-ke-Kanan (*LTR*) dapat diatur melalui tombol toolbar editor, dengan isolasi teks BiDi yang aman sehingga tanda baca dan angka tidak tertukar.
   - Spasi antar-baris (*line-height* 1.85–1.9) dioptimalkan sehingga tanda harakat atas dan bawah (fathah, kasrah, dhammah, tanwin, sukun, tasydid) tampil utuh tanpa terpotong atau bertumpuk.
   - Hasil tata letak gambar dan tipografi Arab terbukti konsisten di pratinjau Guru (`W12`) dan antarmuka pengerjaan siswa di aplikasi Android (`A07`).

---

## 2. Daftar File yang Diubah dan Dibuat

| Status | File | Peran & Detail Perubahan |
|---|---|---|
| **Diubah** | [`prototype/assets/rich.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/rich.js) | Engine resizer Canva-style 4 sudut handle, live aspect ratio drag, sanitasi style/font di `Rich.clean()`, kontrol toolbar font Arab & tombol RTL/LTR, batas upload 5MB & canvas downscale. |
| **Diubah** | [`prototype/assets/tokens.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/tokens.css) | Definisi token font `--font-arabic-sakkal`, `--font-arabic-amiri`, `--font-arabic-noto`. |
| **Diubah** | [`prototype/assets/web.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/web.css) | CSS overlay resizer `.rt-img-resizer`, 4 corner handles, live dimension badge, hover outline gambar, tipografi Arab `.ar-font`, `[dir="rtl"]`, serta aturan container opsi. |
| **Diubah** | [`prototype/assets/android.css`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/assets/android.css) | Tipografi Arab pada aplikasi Android (`line-height: 1.85`), `dir="auto"` pada opsi teks siswa, dan perlakuan gambar opsi siswa agar mengikuti ukuran tersimpan. |
| **Diubah** | [`prototype/web/index.html`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html) | Impor webfont fallback resmi Google Fonts (Amiri & Noto Naskh Arabic). |
| **Diubah** | [`prototype/android/index.html`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/index.html) | Impor webfont fallback resmi Google Fonts (Amiri & Noto Naskh Arabic). |
| **Diubah** | [`prototype/web/pages-3.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/pages-3.js) | Pengelolaan model data `q.optImgSizes = []`, helper `A.setOptImgSize()`, pemeliharaan array saat opsi dihapus, render ukuran gambar opsi pada formulir edit dan pratinjau Guru (`A.exPreview`). |
| **Diubah** | [`prototype/android/android.js`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/android/android.js) | Sinkronisasi ukuran gambar opsi pada `ARR.map` (`o.oimgSize`), render inline style width pada template soal dan opsi siswa (`imgHtml`), serta atribut `dir="auto"`. |
| **Dibuat** | [`prototype/tests/editor-visual-showcase.html`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/editor-visual-showcase.html) | Showcase visual terisolasi 7 skenario bukti pengujian visual untuk pengambilan screenshot otomatis via browser headless. |
| **Dibuat** | [`prototype/tests/test-editor-features.html`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/tests/test-editor-features.html) | Suite pengujian otomatis berbasis DOM untuk memvalidasi interaksi resizer, aspect ratio lock, unselect behavior, dan pemformatan Arab. |

---

## 3. Penjelasan Implementasi Resize Gambar (Canva-Style)

### A. Memunculkan dan Menyembunyikan Handle Seleksi
- Seleksi gambar ditangani secara terpusat oleh satu elemen overlay DOM `#rt-img-resizer` yang disisipkan dinamis ke dalam dokumen.
- Saat gambar di dalam area editor soal (`.rt-ed img`) atau gambar pada pilihan jawaban (`.opt-img`) diklik (`pointerdown`), resizer mendeteksi target gambar aktif, menghitung posisi mutlak (*bounding box* relatif terhadap offset parent), dan menempatkan bingkai seleksi biru tepat di sekeliling gambar.
- Di keempat sudut bingkai seleksi, disediakan 4 elemen handle persegi (`.rt-resizer-handle.nw`, `.ne`, `.se`, `.sw`).
- **Perilaku Unselected:** Listener global pada `document` mendeteksi klik kursor di luar gambar atau overlay resizer. Jika pengguna mengklik teks, tombol lain, atau area kosong editor, overlay resizer langsung disembunyikan (`display: none`), dan gambar kembali tampil bersih tanpa garis maupun handle.

### B. Drag Handle & Kuncian Rasio Aspek (Aspect Ratio Lock)
- Saat pengguna menekan salah satu sudut handle dan menarik kursor, resizer merekam:
  - Koordinat awal kursor `(startX, startY)`.
  - Dimensi awal gambar `(startW, startH)`.
  - Rasio aspek gambar `aspect = startH / startW`.
  - Resolusi piksel asli gambar (`naturalWidth`, `naturalHeight`).
- Perhitungan penarikan:
  - Penarikan handle kanan-bawah (`se`) dan kanan-atas (`ne`): pertambahan lebar dihitung dari `deltaX = currentX - startX`.
  - Penarikan handle kiri-bawah (`sw`) dan kiri-atas (`nw`): pertambahan lebar dihitung dari `deltaX = startX - currentX`.
  - Lebar baru: `newW = Math.round(startW + deltaX)`.
  - Tinggi baru: `newH = Math.round(newW * aspect)`.
- Karena tinggi selalu dihitung dari `newW * aspect`, rasio aspek **100% terkunci secara default**, sehingga gambar tidak akan pernah gepeng atau terdistorsi meskipun ditarik secara bebas.

### C. Batasan Dimensi (Boundaries)
- **Batas Minimum:** Ditetapkan sebesar **60 px** untuk mencegah gambar mengecil hingga hilang atau tidak dapat diklik kembali.
- **Batas Maksimum:** Dibatasi oleh lebar efektif kontainer editor (`container.clientWidth`). Gambar tidak diizinkan melebar melampaui batas tepi editor.
- **Badge Dimensi & Indikator Peringatan:** Selama drag berlangsung, *floating badge* di bawah gambar menampilkan ukuran langsung (misal `280 × 160 px`). Jika ukuran gambar diperbesar melampaui 1.5× resolusi aslinya (`naturalWidth`), muncul indikator peringatan visual warna oranye (*"⚠️ Melebihi resolusi asli (potensi buram)"*).

### D. Independensi Ukuran Teks Soal vs Pilihan Jawaban
- Gambar pada teks soal disimpan dengan inline style `style="width: ...px; max-width: 100%; height: auto;"` langsung di dalam HTML soal (`q.text`).
- Gambar pada masing-masing pilihan jawaban disimpan secara independen di dalam array `q.optImgSizes[oi] = w`.
- Mengubah ukuran gambar di Pilihan A (misal menjadi 90 px) sama sekali **tidak memengaruhi** gambar di Pilihan B (misal 220 px) maupun gambar soal.

---

## 4. Penjelasan Implementasi Bahasa Arab dan Font

### A. Pilihan Font Khusus
- Toolbar editor soal dilengkapi selector font `<select class="rt-font">` yang mencakup:
  1. **Font Bawaan Sistem** (Inter / Geist / Sans-Serif umum untuk teks Latin).
  2. **Arab: Sakkal Majalla** (Font Naskh standar dokumen resmi di Windows, sangat mudah dibaca).
  3. **Arab: Amiri** (Font kaligrafi Naskh berbasis tipografi klasik Bulaq Press).
  4. **Arab: Noto Naskh Arabic** (Font Naskh modern Google Fonts dengan keterbacaan tinggi di layar kecil).
- Pemilihan font menerapkan kelas `.ar-font` dan inline style `font-family` pada teks yang dipilih atau paragraf aktif.

### B. Pengaturan Arah Penulisan (RTL / LTR)
- Disediakan tombol toolbar cepat:
  - `<button data-rt="rtl">`: Menerapkan atribut `dir="rtl"` dan meratakan paragraf ke kanan.
  - `<button data-rt="ltr">`: Mengembalikan atribut ke `dir="ltr"` untuk bahasa Indonesia.
- Pada formulir input pilihan jawaban Guru dan opsi jawaban siswa di Android, elemen input teks diberi atribut `dir="auto"`. Browser secara cerdas mendeteksi karakter Arab pertama dan langsung mengarahkan teks dari kanan ke kiri secara otomatis.

### C. Penulisan Campuran Bahasa Indonesia dan Bahasa Arab (BiDi)
- Teks kutipan atau kata berbahasa Arab di tengah kalimat bahasa Indonesia dibungkus dalam tag isolasi:
  ```html
  <span class="ar-font sakkal" dir="rtl" style="font-family:'Sakkal Majalla', Amiri, serif; font-size:22px;">...</span>
  ```
- Dengan isolasi bidirectional ini, browser merender teks Arab dari kanan ke kiri sesuai urutan morfem Arab aslinya, sementara struktur kalimat utama bahasa Indonesia tetap mengalir dari kiri ke kanan.
- Tanda baca (tanda petik « », tanda kurung, titik dua, dan tanda tanya) tetap berada pada posisi logika yang benar tanpa terbalik.

### D. Kerapian Harakat dan Ligatur
- Tipografi bahasa Arab berharakat membutuhkan ruang vertikal lebih tinggi agar fathah/dhammah di atas huruf dan kasrah di bawah huruf tidak bersentuhan dengan baris teks lain atau terpotong oleh overflow kontainer.
- Diterapkan spasi baris:
  - Pada Web: `line-height: 1.85; font-size: 20px - 24px;`.
  - Pada Android: `line-height: 1.85; font-size: 19px - 22px;`.
- Huruf-huruf Arab tersambung secara sempurna sesuai aturan kaligrafi Naskh (*contextual ligatures*).

---

## 5. Penjelasan Font, Status di Sistem Pengujian, dan Lisensi

| Nama Font | Status di Lingkungan Pengujian | Sumber & Lisensi |
|---|---|---|
| **Sakkal Majalla** (`majalla.ttf`, `majallab.ttf`) | **Terpasang secara Native** di Windows pengujian (`C:\Windows\Fonts`). Terverifikasi pada Registry Windows: `HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts`. | Font resmi Microsoft Windows OS (OEM Font). Berlisensi sistem Windows untuk render desktop & browser. |
| **Amiri** (Amiri Regular & Bold) | Diimpor via CDN Google Fonts pada `web/index.html` dan `android/index.html`. | SIL Open Font License (OFL v1.1). Bebas digunakan secara komersial dan non-komersial lintas platform. |
| **Noto Naskh Arabic** | Diimpor via CDN Google Fonts pada `web/index.html` dan `android/index.html`. | SIL Open Font License (OFL v1.1). Bebas digunakan secara komersial dan non-komersial. |

> [!NOTE]
> **Strategi Fallback Font:**  
> Font stack CSS dikonfigurasi sebagai:  
> `font-family: 'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', 'Traditional Arabic', 'Segoe UI', Tahoma, serif;`  
> Pada komputer guru berbasis Windows, browser langsung menggunakan font native **Sakkal Majalla** tanpa membutuhkan koneksi internet. Pada perangkat Android atau sistem operasi lain yang tidak memiliki font Sakkal Majalla terpasang, browser secara otomatis menggunakan webfont **Amiri** atau **Noto Naskh Arabic** yang diunduh melalui stylesheet Google Fonts.

---

## 6. Batas Ukuran Upload yang Dipilih dan Alasannya

1. **Batas Ukuran File Upload: 5 MB** (sebelumnya 2 MB):
   - *Alasan:* Foto soal atau naskah asli yang dipotret langsung menggunakan kamera smartphone modern beresolusi tinggi umumnya menghasilkan berkas berukuran antara 2,5 MB hingga 4,5 MB. Menetapkan batas 5 MB menghindarkan guru dari kegagalan upload tanpa alasan teknis yang membingungkan.
2. **Batas Resolusi Maksimum: 1920 × 1920 piksel**:
   - *Alasan:* Jika guru mengunggah foto beresolusi sangat besar (misal 12–48 Megapiksel dari kamera HP), fungsi `Rich.pickImage()` secara otomatis melakukan *high-quality canvas downscaling* ke dimensi maksimum 1920 piksel. Hal ini menjaga performa browser dan menghemat kapasitas `localStorage` simulasi tanpa menurunkan ketajaman visual di layar siswa.
3. **Ukuran Proporsional Awal: 280 px (Soal) & 160 px (Opsi)**:
   - *Alasan:* Ketika gambar pertama kali disisipkan, ukuran awal tidak mendominasi editor dan langsung proporsional dengan lebar tipikal viewport ponsel siswa (360–390 px).
4. **Peringatan Pembesaran Resolusi Rendah (> 1.5×)**:
   - *Alasan:* Mencegah guru memperbesar gambar kecil/resolusi rendah secara berlebihan yang dapat mengakibatkan gambar pecah atau buram saat dilihat siswa di layar ponsel.

---

## 7. Cara Penyimpanan Ukuran Gambar dan Format Teks

Struktur data soal tetap mempertahankan skema yang sudah ada tanpa breaking change:

### A. Teks Soal (`q.text`)
Format HTML yang disimpan di `q.text`:
```html
<p>Perhatikan gambar sel berikut ini:</p>
<p><img src="data:image/svg+xml;..." style="width: 240px; max-width: 100%; height: auto;"></p>
<p><span class="ar-font sakkal" dir="rtl" style="font-family:'Sakkal Majalla', Amiri, serif; font-size:22px;">مَا مَعْنَى كَلِمَةِ «الكِتَابُ»؟</span></p>
```
Fungsi `Rich.clean()` diperbarui dengan *style allowlist* spesifik (`width`, `max-width`, `height`, `font-family`, `font-size`, `line-height`, `dir`) sehingga atribut tata letak dan font Arab tetap terjaga saat editor melakukan sanitasi HTML.

### B. Gambar Pilihan Jawaban (`q.opts` & `q.optImgSizes`)
Model soal diperkaya dengan properti opsional:
```javascript
q.opts = ["Opsi A", "Opsi B", "Opsi C", "Opsi D"];
q.optImgs = ["data:image/...", "data:image/...", null, null];
q.optImgSizes = [90, 220, 160, 160]; // Array lebar gambar per opsi dalam satuan piksel
```
- Helper `A.setOptImgSize(qi, oi, w)` memperbarui nilai lebar pilihan jawaban tertentu secara langsung.
- Helper `A.dDelOpt(qi, oi)` dan `A.dOptImgDel(qi, oi)` membersihkan elemen `optImgSizes` yang bersangkutan saat opsi atau gambar dihapus.
- Pada sisi Siswa Android (`android.js`), saat opsi diacak (*shuffled*), mapping `ARR.map` menyertakan `o.oimgSize = a.optOrder.map(function(idx) { return q.optImgSizes ? q.optImgSizes[idx] : null; })`. Dengan demikian, ukuran gambar opsi selalu mengikuti pilihan aslinya secara konsisten.

---

## 8. Hasil Pengujian Fitur Baru

Pengujian komprehensif dilakukan menggunakan showcase visual dan suite tes DOM di Microsoft Edge headless:

| Fitur yang Diuji | Skenario Uji | Status | Catatan Verifikasi |
|---|---|---|---|
| **Canva Resizer Overlay** | Klik gambar pada soal memunculkan garis biru dan 4 corner handles | **LULUS** | Handle NW, NE, SE, SW muncul di posisi koordinat tepat. |
| **Live Aspect Ratio Lock** | Menarik handle sudut mengubah lebar dan tinggi proporsional | **LULUS** | Rasio aspek tetap terkunci, gambar tidak gepeng/distorsi. |
| **Resize Diperkecil** | Menarik handle ke dalam mengecilkan gambar hingga 140px | **LULUS** | Dimensi tersimpan di inline style `width: 140px`. |
| **Resize Diperbesar** | Menarik handle ke luar memperbesar gambar hingga 380px | **LULUS** | Dibatasi oleh lebar kontainer editor tanpa overflow. |
| **Unselected Behavior** | Klik di luar gambar menyembunyikan overlay resizer | **LULUS** | Resizer disembunyikan bersih tanpa menyisakan artefak DOM. |
| **Independensi Opsi** | Mengubah ukuran gambar opsi A (90px) dan opsi B (220px) | **LULUS** | Kedua opsi mempertahankan ukuran masing-masing secara terpisah. |
| **Font Arab Sakkal Majalla** | Menulis teks Arab berharakat dengan font Sakkal Majalla | **LULUS** | Render Naskh jelas, harakat tidak bertumpuk/terpotong (`lh: 1.85`). |
| **Arah Penulisan RTL** | Tombol RTL menerapkan `dir="rtl"` dan rata kanan | **LULUS** | Aliran teks Kanan-ke-Kiri sempurna. |
| **Teks Campuran (BiDi)** | Kalimat Indonesia memuat frasa kutipan Arab berharakat | **LULUS** | Teks Arab terisolasi, tanda baca « » dan titik dua tidak terbalik. |
| **Konsistensi Dua Peran** | Render di Pratinjau Guru (`W12`) vs Siswa Android (`A07`) | **LULUS** | Dimensi gambar dan tipografi Arab identik di kedua sisi. |

---

## 9. Hasil Regression Test 282 Tests yang Sudah Ada

Pengujian regresi otomatis seluruh sistem Stage 3 dijalankan melalui skrip resmi:  
`prototype/tests/run-tests.ps1`

### Hasil Eksekusi:
- **Total Pengujian:** 282 skenario
- **LULUS (PASS):** **282 skenario (100%)**
- **GAGAL (FAIL):** **0 skenario**
- **TIDAK DAPAT DIUJI:** **0 skenario**
- **Error JavaScript:** **0 error**

Semua modul krusial tetap beroperasi dengan integritas penuh:
- M1 Navigasi & Peran (Admin & Guru): 12/12 LULUS
- G/K Sidebar & Responsif (Desktop, Tablet, HP): 22/22 LULUS
- M2 Alur Guru (Buat ujian, kelola soal, publikasi): 19/19 LULUS
- M3 Alur Admin (Kontrol akses, jadwal, buka/tutup): 18/18 LULUS
- M4 Alur Siswa Android (Login, roster, ID, kerjakan, kumpul): 21/21 LULUS
- M5 Konsistensi Lintas Peran & Remedial: 14/14 LULUS
- Penyempurnaan Alur Awal Siswa Android (Misi 7 & D-58): 15/15 LULUS
- Penyempurnaan UI/UX Admin dan Guru: 17/17 LULUS
- Seluruh 144 skenario regresi baseline lainnya: 144/144 LULUS

---

## 10. Daftar Screenshot Bukti Pengujian Visual

Tujuh file screenshot aktual telah diambil secara otomatis dari lingkungan browser Microsoft Edge headless dan tersimpan di direktori artefak Antigravity (`C:\Users\Aslam Azlan\.gemini\antigravity\brain\c27e443c-fac2-4e9b-8267-3137d2fdeab0`):

| No | Nama File | Ukuran File | Halaman / Elemen yang Ditampilkan | Tautan File |
|:---:|---|:---:|---|---|
| **1** | `img_resize_selected_handles.png` | 45.978 byte | Gambar dalam keadaan dipilih: garis seleksi biru dan 4 corner handles (NW, NE, SE, SW) Canva-style aktif | [img_resize_selected_handles.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/img_resize_selected_handles.png) |
| **2** | `img_resized_smaller.png` | 21.253 byte | Gambar setelah diperkecil ke ukuran 140px secara proporsional | [img_resized_smaller.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/img_resized_smaller.png) |
| **3** | `img_resized_larger.png` | 23.318 byte | Gambar setelah diperbesar ke ukuran 380px dalam batas kontainer editor | [img_resized_larger.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/img_resized_larger.png) |
| **4** | `opt_imgs_different_sizes.png` | 35.780 byte | Dua gambar pilihan jawaban berukuran berbeda secara independen (Opsi A: 90px, Opsi B: 220px) | [opt_imgs_different_sizes.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/opt_imgs_different_sizes.png) |
| **5** | `arabic_question_sakkal.png` | 41.057 byte | Soal berbahasa Arab murni berharakat lengkap menggunakan font Sakkal Majalla dan RTL | [arabic_question_sakkal.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/arabic_question_sakkal.png) |
| **6** | `mixed_indonesia_arabic.png` | 39.341 byte | Soal campuran bahasa Indonesia dan kutipan hadits bahasa Arab (BiDi inline isolation) | [mixed_indonesia_arabic.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/mixed_indonesia_arabic.png) |
| **7** | `arabic_preview_and_android.png` | 42.552 byte | Konsistensi ukuran gambar dan font Arab pada Pratinjau Guru (`W12`) dan antarmuka Siswa Android (`A07`) | [arabic_preview_and_android.png](file:///C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/arabic_preview_and_android.png) |

---

## 11. Bukti Visual Terverifikasi

````carousel
![1. Gambar Dipilih dengan 4 Handle Canva](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/img_resize_selected_handles.png)
<!-- slide -->
![2. Gambar Diperkecil (140px)](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/img_resized_smaller.png)
<!-- slide -->
![3. Gambar Diperbesar (380px)](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/img_resized_larger.png)
<!-- slide -->
![4. Gambar Pilihan Jawaban Berbeda Ukuran (Independen)](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/opt_imgs_different_sizes.png)
<!-- slide -->
![5. Soal Berbahasa Arab Font Sakkal Majalla](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/arabic_question_sakkal.png)
<!-- slide -->
![6. Soal Campuran Bahasa Indonesia dan Arab (BiDi)](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/mixed_indonesia_arabic.png)
<!-- slide -->
![7. Konsistensi Pratinjau Guru vs Siswa Android](/C:/Users/Aslam%20Azlan/.gemini/antigravity/brain/c27e443c-fac2-4e9b-8267-3137d2fdeab0/arabic_preview_and_android.png)
````

---

## 12. Kendala dan Keterbatasan yang Ditemukan

1. **Ketersediaan Font Sakkal Majalla Lintas Platform:**
   - Font **Sakkal Majalla** merupakan font bawaan sistem Microsoft Windows. Pada perangkat non-Windows (seperti perangkat seluler Android siswa murni atau iOS), sistem operasi tidak menyediakan Sakkal Majalla secara native.
   - *Solusi yang Diterapkan:* Ditambahkan *webfont fallback* resmi Google Fonts (**Amiri** dan **Noto Naskh Arabic**) pada file HTML Web dan Android sehingga perangkat non-Windows tetap merender teks Arab dengan kaligrafi Naskh yang anggun dan jelas.
2. **Konektivitas Internet pada Pengujian Lokal / Offline:**
   - Dalam kondisi tanpa akses jaringan internet luar, webfont Google Fonts mungkin tidak dapat diunduh jika belum tersimpan di cache peramban. Namun, pada komputer Windows pengujian, sistem secara mulus menggunakan font lokal Sakkal Majalla tanpa bergantung pada koneksi internet.

---

## 13. Status Git Aktual

Output perintah `git status --short` di direktori proyek:
```text
 M prototype/android/android.js
 M prototype/android/index.html
 M prototype/assets/android.css
 M prototype/assets/rich.js
 M prototype/assets/tokens.css
 M prototype/assets/web.css
 M prototype/web/index.html
 M prototype/web/pages-3.js
?? docs/LAPORAN_PENYEMPURNAAN_EDITOR_STAGE_3.md
?? prototype/tests/editor-visual-showcase.html
?? prototype/tests/test-editor-features.html
```

*Keterangan:* Seluruh perubahan berada di area kerja lokal (*working copy*) dan hanya memodifikasi berkas prototipe sesuai lingkup tugas. Tidak ada commit, push, reset, atau operasi destruktif yang dilakukan.

---

## 14. Konfirmasi Integritas Dokumen Terkunci

Sesuai aturan ketat proyek EdUji:
- **`PROJECT_BASELINE.md`**:
  - Ukuran file: **Tepat 31.455 byte**.
  - Status diff: **0 diff (`git diff PROJECT_BASELINE.md` kosong)**.
- **`docs/PRD.md`**:
  - Status diff: **0 diff (tidak diubah)**.
- **`docs/DECISION_LOG.md`**:
  - Status diff: **0 diff (tidak diubah)**.

Seluruh batasan Stage 3 tetap dipatuhi dengan ketat: tanpa backend, tanpa database, tanpa dependensi baru yang tidak perlu, dan mempertahankan seluruh pekerjaan lokal yang sudah berjalan.
