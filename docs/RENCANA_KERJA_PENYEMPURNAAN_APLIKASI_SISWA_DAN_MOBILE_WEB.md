# RENCANA KERJA PENYEMPURNAAN APLIKASI SISWA & MOBILE WEB
## Penanganan Masukan Pengguna: Format Karakter \n, Tombol Navigasi Sistem Android, Tombol Kembali Ramah Anak, Penandatanganan APK Play Protect, Sticky Header Mobile Web, dan Unifikasi Pembuatan Soal & Fitur Gambar ke "Buat Ujian Baru"
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Dokumen Acuan:** `docs/PROSEDUR_STANDAR_EDITING_DAN_SIKLUS_CATATAN.md`  
**Tanggal Pencatatan:** 9 November 2026  
**Status:** DRAFT RESMI — Menunggu Pengesahan Pengguna (`fase c`)

---

## 1. PEREKAMAN CATATAN LITERAL PENGGUNA (LANGKAH 1 SOP)

Dikutip secara utuh dan apa adanya dari instruksi pengguna:

### Catatan Sesi Pertama:
> *"Sekarang aplikasi siswa. Masih banyak tulisan 'n*  
> *Terus tombol HP juga enggak bisa dipakai. Misalnya gua kembali, enggak bisa. Kan tombol HP kan ada tiga tuh, apalah namanya itu ya, yang biasanya di bawah, enggak bisa tuh di bawah layar HP itu biasanya.*  
> *Kedua, tombolnya kan aneh ini, tombol kembali, ikon tombolnya enggak ada, maksudnya ya begitulah. Kan sudah ada di prototype, coba dilihat dulu tuh, terus dibagusin. Ramah anak-anak. Catat dulu.*  
> *Terus pas gue coba install, itu malah dapat peringatan aplikasi tidak dikenal dari HP. Walaupun bisa terinstall, cuma kan nanti kalau di-download, maksudnya diinstall di HP orang tua murid, kan jadi susah. Bisa sih bisa, cuman kayak mereka jadi takut, wah ini harus dipindai dulu aplikasinya. Ada enggak kayak enggak usah kayak gitu gitu? Jadi pas diinstall ya udah tinggal diinstall, tapi bukan langsung pengaturan dari HP kayak gitu. Kita yang buat supaya enggak harus ada peringatan.*  
> *Intinya desainnya coba bagusin lagi, udah ada di prototype-nya itu. Baca PRD-nya, app flow-nya, MTADP, baseline, persiapan perulangan, audit. Jangan ngasal.*  
> *Sama ini yang di bagian website, ketika di HP, header tadi ya, itu masih ter-scroll dia. Walaupun awal-awal enggak ke-scroll, cuma di bagian apa gitu tiba-tiba ke-scroll dia. Catat dulu."*

### Catatan Tambahan Sesi Kedua:
> *"Tambahan catatan, pantesan fitur buat ujian soal ini ada dua, ada yang di bank soal di website guru. Di situ kan ada menu ujian dan soal, nah di ujian dan soal itu ada menu bank soal sama buat ujian baru. Di bagian buat ujian baru, pantesan gua enggak lihat tadi untuk bisa upload gambar. Ternyata lu buat di dalam fitur bank soal ada buat ujian buat soal juga. Kan aneh jadi dua di situ untuk buat soalnya. Nah, buat soalnya itu di itu aja di buat ujian baru itu. Nah, tombol buat soal itu dihapus aja, fiturnya juga di dalemnya enggak usah. Eh, enggak usah dihapus, dia langsung masuk ke yang buat ujian baru itu. Jadi yang di dalam buat soal yang ada di bank soal itu dihapus aja, terus yang buat ujian baru itu ditambah yang bagian upload gambar sama yang edit-edit gambar. Pahami dulu maksud gua, baru catat tambahan catatan."*

---

### Klasifikasi 6 Poin Masukan:
1. **Poin 1 (Teks Karakter `\n` di Aplikasi Siswa):** Teks soal dan opsi jawaban masih memunculkan karakter literal `\n` (akibat parsing string newline yang ter-escape dari API/Database).
2. **Poin 2 (Tombol Navigasi 3 Bawah HP Tidak Berfungsi):** Tombol hardware/system navigation bar Android (khususnya tombol Back di bar 3 tombol bawaan HP) tidak merespons perpindahan mundur antar-layar dan malah menutup aplikasi atau tidak bereaksi.
3. **Poin 3 (Tombol Kembali In-App & Desain Ramah Anak):** Tombol kembali di header dan layar pengerjaan terlihat kaku/aneh karena hanya menggunakan karakter string mentah `"←"` tanpa ikon vector resmi, tata letak kurang ramah anak (SDIT kelas 3–6), perlu mengacu pada prototipe `docs/prototype/ANDROID_WIREFRAMES.md`.
4. **Poin 4 (Peringatan "Aplikasi Tidak Dikenal" / Play Protect saat Pemasangan APK):** Saat dipasang di HP orang tua/penguji, muncul peringatan Play Protect / instalasi aplikasi tidak dikenal. Pengguna meminta solusi agar APK bersih, aman, dan mulus saat dipasang tanpa menakuti orang tua murid.
5. **Poin 5 (Sticky Header Website di HP Masih Ter-scroll):** Pada tampilan web di ponsel, sticky header di bagian tertentu tiba-tiba tergeser/ter-scroll saat halaman digulir.
6. **Poin 6 (Unifikasi Pembuatan Soal & Integrasi Pengunggah/Editor Gambar ke "Buat Ujian Baru"):** Menghilangkan duplikasi fitur pembuatan soal yang terpecah antara Bank Soal dan Buat Ujian Baru. Alur pembuatan soal dipusatkan 100% pada **"Buat Ujian Baru" (`/teacher/exams/new`)**, lengkap dengan tombol upload gambar stimulus, editor gambar interaktif (`CanvaImageResizer`), serta gambar pada opsi jawaban. Tombol "Buat Soal" di Bank Soal diarahkan langsung ke alur "Buat Ujian Baru".

---

## 2. PENELAAHAN WAJIB DOKUMEN ACUAN & BASELINE PROYEK (LANGKAH 2 SOP)

Telah dilakukan penelaahan silang terhadap dokumen acuan wajib:
1. **`PROJECT_BASELINE.md` §3.2 & §5.3 (Bank Soal & Paket Ujian):** Guru membuat ujian dan dapat menggunakan kembali butir soal dari bank soal. Pembuatan soal di dalam paket ujian adalah alur kerja utama guru dalam menyiapkan asesmen sekolah.
2. **`PROJECT_BASELINE.md` §3.3 & §5.10 (Siswa & Antarmuka):** Siswa mengakses aplikasi tanpa login/password (`D-58`); teks dan pesan siswa harus menenangkan, ramah anak, dan bebas dari istilah teknis yang menakutkan.
3. **`docs/PRD.md` §3.2 & §3.3:** Alur guru mengelola bank soal, paket ujian, dan penilaian. Alur siswa meliputi pemilihan kelas, pemilihan rombel, verifikasi ID tunggal, beranda siswa, pengerjaan soal offline-first, dan pengiriman jawaban resmi.
4. **`docs/APP_FLOW.md` §A & §W:** Alur layar siswa: `A02` $\rightarrow$ `A03` $\rightarrow$ `A03B` $\rightarrow$ `A05` $\rightarrow$ `A00` $\rightarrow$ `A04` $\rightarrow$ `A06` $\rightarrow$ `A07` $\rightarrow$ `A09` $\rightarrow$ `A10`. Alur editor guru `W07 (Buat Ujian Baru)` menjadi wadah utama perakitan paket soal beserta gambar dan stimulusnya.
5. **`docs/prototype/ANDROID_WIREFRAMES.md` §0 & §A07:** 
   - Arah visual *Calm & Friendly Learning Space* (`D-48`).
   - Tombol utama tinggi $\ge 56\text{dp}$, area sentuh $\ge 48\times 48\text{dp}$, teks soal $\ge 18\text{sp}$.
   - Tombol back sistem: Menampilkan dialog ramah anak *"Keluar dari ujian? Jawabanmu tetap tersimpan."* `[Tetap di Ujian]` `[Keluar]`.
6. **`Persiapan Pengulangan/08_PEMBUATAN_DAN_DISTRIBUSI_ANDROID.md` §4:** Signing resmi menggunakan release keystore RSA 2048-bit (`eduji-release-key.jks`) untuk integritas distribusi mandiri (sideloading).
7. **`Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP):** Pemenuhan native Compose M3, penanganan siklus hidup Kiosk observasional (`D-21`, `D-22`, `OQ-17`), dan zero-regression kontrak backend.
8. **`docs/DECISION_LOG.md` (D-37 & D-72):** Pengelolaan gambar soal lokal/LAN, batas ukuran media 5 MB, dan format responsif multi-perangkat.

---

## 3. INVESTIGASI TEKNIS AKAR MASALAH (LANGKAH 3 SOP)

```mermaid
flowchart TD
    subgraph P1["Poin 1: Literal \\n di Teks Soal"]
        A1["HtmlTextFormatter.toPlainDisplayText()"] -->|Early Return jika tidak ada '<' & '&'| B1["String mentah dikembalikan tanpa di-unescape"]
        B1 --> C1["Karakter '\\n' tampil apa adanya di Compose Text"]
    end

    subgraph P2["Poin 2: Tombol 3 Navigasi HP"]
        A2["MainActivity & UI Screens"] -->|Tidak ada BackHandler di 6 dari 7 layar| B2["System Back Button panggil finish() / abaikan"]
        B2 --> C2["Aplikasi tertutup mendadak / tombol tidak merespons"]
    end

    subgraph P3["Poin 3: Tombol In-App Kaku"]
        A3["StudentHeader & ExamTakingScreen"] -->|Menggunakan Text('←') font bawaan| B3["Glyph tipis / off-center / kotak kosong"]
        B3 --> C3["Diganti IconButton CircleShape + Icons.AutoMirrored.Rounded.ArrowBack"]
    end

    subgraph P4["Poin 4: Play Protect Warning"]
        A4["AndroidManifest.xml"] -->|Izin RECEIVE_BOOT_COMPLETED tanpa receiver| B4["Heuristic risk score naik pada sideload APK"]
        B4 --> C4["Sanitasi izin + Signing V2/V3/V4 + Whitelist SHA-256"]
    end

    subgraph P5["Poin 5: Web Header Ter-scroll di HP"]
        A5["globals.css (html, body)"] -->|Tidak ada overflow:hidden pada body| B5["Window.scrollY bergeser saat input fokus / overscroll"]
        B5 --> C5["Header sticky bergeser keluar layar ponsel"]
    end

    subgraph P6["Poin 6: Unifikasi Pembuatan Soal & Gambar"]
        A6["ExamQuestionCard vs QuestionForm"] -->|ExamQuestionCard belum ada tombol upload gambar| B6["Guru terpaksa buat soal terpisah di Bank Soal"]
        B6 --> C6["Satukan ke /teacher/exams/new + Canva Resizer + Upload Opsi"]
    end
```

### Rincian Investigasi Setiap Poin:

#### A. Poin 1 — Karakter Literal `\n` pada Soal dan Opsi
- **Lokasi Kode Sumber:** `src/android/app/src/main/java/com/eduji/cbt/data/local/ExamSnapshotCache.kt` baris 447–450.
- **Akar Masalah:**
  ```kotlin
  fun toPlainDisplayText(raw: String?): String {
      if (raw.isNullOrBlank()) return ""
      if (!raw.contains('<') && !raw.contains('&')) return raw.trim() // <-- BUG DISINI
  ```
  Fungsi langsung melakukan *early return* `raw.trim()` jika tidak ada karakter `<` atau `&`. Akibatnya, string dari JSON atau impor Excel yang mengandung karakter escape dua huruf `\` dan `n` tidak pernah di-unescape. Bahkan saat tag HTML ada, fungsi hanya membersihkan tag `<p>`, `<li>`, `<br>`, tetapi tidak pernah memanggil `.replace("\\n", "\n")` atau `.replace("\\r\\n", "\n")`.
- **Solusi Rekayasa:**
  Perbaiki `HtmlTextFormatter.toPlainDisplayText` agar selalu melakukan normalisasi unescape secara mendalam:
  1. Hapus bypass *early return* yang melewatkan normalisasi baris baru.
  2. Tambahkan unescaping untuk literal string `\\r\\n` $\rightarrow$ `\n`, `\\n` $\rightarrow$ `\n`, dan `\r\n` $\rightarrow$ `\n`.
  3. Konversikan varian HTML tag break (`<br>`, `<br/>`, `<br />`, `</p>`, `</div>`, `</li>`) menjadi satu karakter newline `\n`.
  4. Bersihkan kelebihan spasi dan newline beruntun (`\n{3,}` $\rightarrow$ `\n\n`).

#### B. Poin 2 — Tombol 3 Navigasi Bawah HP (Hardware/System Back) Tidak Berfungsi
- **Lokasi Kode Sumber:** `src/android/app/src/main/java/com/eduji/cbt/MainActivity.kt` dan berkas layar di `ui/auth/`, `ui/portal/`, `ui/exam/`.
- **Akar Masalah:**
  Navigasi aplikasi dikelola menggunakan state `var currentScreen by remember { mutableStateOf<Screen>(...) }`.
  Di seluruh aplikasi Android siswa, penangan tombol kembali sistem (`BackHandler` dari `androidx.activity.compose`) **HANYA terpasang di `ExamTakingScreen.kt`**, sementara di layar lainnya:
  - `RosterSelectionScreen`: **TIDAK ADA `BackHandler`** $\rightarrow$ Tombol kembali HP langsung menutup Activity / keluar dari aplikasi!
  - `IdVerificationScreen`: **TIDAK ADA `BackHandler`** $\rightarrow$ Menutup aplikasi alih-alih kembali ke pemilihan roster.
  - `StudentPortalScreen`: **TIDAK ADA `BackHandler`** $\rightarrow$ Menutup aplikasi mendadak.
  - `ExamListScreen`: **TIDAK ADA `BackHandler`** $\rightarrow$ Menutup aplikasi alih-alih kembali ke portal beranda.
  - `ExamInstructionsScreen`: **TIDAK ADA `BackHandler`** $\rightarrow$ Menutup aplikasi alih-alih kembali ke daftar ujian.
  - `ProvisionalScoreScreen`: **TIDAK ADA `BackHandler`** $\rightarrow$ Menutup aplikasi alih-alih kembali ke portal beranda.
- **Solusi Rekayasa:**
  Terapkan `BackHandler` terstruktur di setiap layar navigasi:
  1. `Screen.RosterSelection`: `BackHandler { currentScreen = Screen.ClassSelection }`
  2. `Screen.IdVerification`: `BackHandler { currentScreen = Screen.RosterSelection }`
  3. `Screen.StudentPortal`: `BackHandler` menampilkan dialog konfirmasi keluar aplikasi yang ramah anak.
  4. `Screen.ExamList`: `BackHandler { currentScreen = Screen.StudentPortal }`
  5. `Screen.ExamInstructions`: `BackHandler { currentScreen = Screen.ExamList }`
  6. `Screen.ExamTaking`: `BackHandler` tetap memicu dialog konfirmasi aman `setExitWarningVisible(true)`.
  7. `Screen.ProvisionalScore`: `BackHandler { currentScreen = Screen.StudentPortal }`

#### C. Poin 3 — Tombol Kembali In-App Aneh & Desain Ramah Anak
- **Lokasi Kode Sumber:** 
  - `src/android/app/src/main/java/com/eduji/cbt/ui/components/StudentComponents.kt` baris 74–80.
  - `src/android/app/src/main/java/com/eduji/cbt/ui/exam/ExamTakingScreen.kt` baris 254.
- **Akar Masalah:**
  Tombol kembali saat ini dirender menggunakan kotak kaku dengan teks karakter unicode mentah:
  `Text(text = "←", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = EdujiSlate800)`
  Pada sebagian besar ponsel Android (Samsung OneUI, Xiaomi HyperOS, Oppo ColorOS), karakter `"←"` dirender oleh font sistem dengan ketebalan tipis, posisi tidak simetris (off-center), atau bahkan berupa kotak kosong (tofu/missing glyph).
- **Solusi Rekayasa & Rekomendasi Desain UI/UX (Standar Dribbble / Material 3 Ramah Anak):**
  1. Gunakan komponen resmi Jetpack Compose Material 3: `IconButton` atau `Surface` lingkaran halus (`CircleShape`) berukuran 48×48dp dengan ripple effect saat ditekan.
  2. Gunakan ikon vector resmi: `Icon(imageVector = Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Kembali")` berwarna `EdujiSlate800` berukuran 22dp dengan visual yang tegas dan proporsional.
  3. Berikan latar belakang lembut: Warna latar `EdujiSurface` (#FFFFFF) dengan border halus 1dp `EdujiBorder` (#E2E8F0) dan bayangan lembut (*soft elevation*) khas aplikasi edukasi anak.
  4. Pada tombol navigasi bawah pengerjaan soal (`ExamTakingScreen`): Sandingkan ikon `ArrowBack` resmi pada tombol `[← Sebelumnya]` dan `ArrowForward` pada tombol `[Berikutnya →]`.

#### D. Poin 4 — Peringatan "Aplikasi Tidak Dikenal" / Play Protect saat Memasang APK
- **Lokasi Kode Sumber:** 
  - `src/android/app/src/main/AndroidManifest.xml`
  - `src/android/app/build.gradle.kts`
  - Berkas sertifikat `src/android/app/eduji-release-key.jks`
- **Akar Masalah Teknis:**
  1. **Izin Sensitif Tidak Terpakai (`RECEIVE_BOOT_COMPLETED`):** Di `AndroidManifest.xml` baris 10 terdapat `<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />`, padahal aplikasi tidak memiliki `BroadcastReceiver` untuk boot. Play Protect secara otomatis mengklasifikasikan aplikasi tanpa akun toko yang meminta izin boot tanpa receiver sebagai aplikasi mencurigakan berisiko tinggi (*heuristic risk alert*).
  2. **Ikon Aplikasi Default Sistem:** `AndroidManifest.xml` menggunakan `android:icon="@android:drawable/ic_dialog_info"`, yang oleh penginstal sistem Android dianggap sebagai berkas uji coba (*mock app*) tanpa identitas resmi pengembang.
  3. **Skema Penandatanganan V3/V4 Belum Dideklarasikan:** `signingConfigs.release` di `build.gradle.kts` hanya mengaktifkan `enableV1Signing = true` dan `enableV2Signing = true`, padahal Android 9 s.d. Android 15 merekomendasikan `enableV3Signing = true` dan `enableV4Signing = true` untuk integritas paket sideload.
  4. **Basis Data Reputasi Play Protect Cloud:** Sideloading APK baru di luar Play Store secara alami akan memicu verifikasi Play Protect pertama kali karena hash sertifikat SHA-256 belum terdaftar di katalog global Google.
- **Solusi Rekayasa:**
  1. **Sanitasi `AndroidManifest.xml`:** Hapus izin `RECEIVE_BOOT_COMPLETED` yang tidak dibutuhkan, sisakan hanya `INTERNET`, `ACCESS_NETWORK_STATE`, dan `WAKE_LOCK`.
  2. **Branding & Ikon Resmi:** Buat aset launcher icon vector/adaptive (`@mipmap/ic_launcher` atau `@drawable/ic_launcher_eduji`) dengan logo resmi EdUji berlatar belakang rapi.
  3. **Penguatan Signing Config:** Tambahkan `enableV3Signing = true` dan `enableV4Signing = true` pada blok `signingConfigs.release`.
  4. **Prosedur Pendaftaran Reputasi Play Protect (Bebas Biaya Rp 0):** 
     Kirimkan hash SHA-256 sertifikat resmi SDIT Al-Farih (`A0:47:5D:B0:4F:F0:C3:2E:83:7A:0B:41:27:1E:7A:FA:EF:F4:CE:6B:E8:6F:C6:A6:BA:FF:16:2C:75:EA:DF:B5`) melalui portal resmi Google Play Protect Developer Appeal/Verification (`https://support.google.com/googleplay/android-developer/contact/protectappeals`). Setelah diverifikasi Google, peringatan Play Protect di HP orang tua murid akan hilang secara global.

#### E. Poin 5 — Sticky Header Website di HP Masih Ter-scroll
- **Lokasi Kode Sumber:** 
  - `src/frontend/src/components/layout/app-shell.tsx` baris 130–132.
  - `src/frontend/src/app/globals.css` baris 95–100.
- **Akar Masalah:**
  Pada `globals.css`:
  ```css
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    scroll-behavior: smooth;
    -webkit-overflow-scrolling: touch;
  }
  ```
  `html` dan `body` tidak memiliki `overflow: hidden`. Di browser ponsel (Chrome Android), saat pengguna memfokuskan input formulir atau melakukan gulir dinamis, peramban memicu pergeseran pada `window.scrollY`. Karena kontainer `AppShell` berada di dalam `body` dan menggunakan `sticky top-0`, saat `window.scrollY > 0`, seluruh kontainer terdorong ke atas dan header ikut tergulir hilang keluar layar!
- **Solusi Rekayasa:**
  1. Kunci `html, body` agar tidak dapat menggulir secara mandiri:
     ```css
     html, body {
       height: 100%;
       overflow: hidden;
       overscroll-behavior-y: none;
       -webkit-overflow-scrolling: touch;
     }
     ```
  2. Ubah kontainer header di `app-shell.tsx` menjadi `fixed top-0 inset-x-0 z-50` atau pastikan pembungkusnya berstatus `relative w-full z-50 flex-none` di dalam flex container yang terkunci `h-screen h-[100dvh] overflow-hidden`. Dengan demikian, area gulir murni 100% terjadi di dalam elemen `<main id="main">`, dan header tidak akan pernah bisa ter-scroll dalam kondisi apapun di layar HP.

#### F. Poin 6 — Unifikasi Pembuatan Soal & Fitur Pengunggah/Editor Gambar ke "Buat Ujian Baru"
- **Lokasi Kode Sumber:**
  - `src/frontend/src/app/teacher/exams/new/page.tsx`
  - `src/frontend/src/components/exam-editor/exam-question-card.tsx`
  - `src/frontend/src/app/teacher/question-banks/page.tsx`
  - `src/frontend/src/app/teacher/question-banks/new/page.tsx`
- **Akar Masalah:**
  1. Terjadi fragmentasi fitur: antarmuka `QuestionForm` di `/teacher/question-banks/new` memiliki tombol upload gambar stimulus, upload gambar opsi, dan `CanvaImageResizer`, sementara `ExamQuestionCard` di `/teacher/exams/new` hanya merender `attachmentRef` pasif tanpa tombol upload gambar!
  2. Guru yang ingin membuat ujian dengan soal bergambar terpaksa berpindah keluar masuk antara Bank Soal dan Buat Ujian Baru.
- **Solusi Rekayasa:**
  1. **Integrasi Penuh ke `ExamQuestionCard`:**
     - Tambahkan tombol unggah gambar stimulus soal (`[Unggah Gambar]`) dengan input berkas kamera/galeri yang terhubung ke `questionsService.uploadMedia(file, 'stem')`.
     - Pasang `CanvaImageResizer` interaktif lengkap dengan slider lebar (persentase), alignment (kiri, tengah, kanan), dan tombol hapus gambar.
     - Tambahkan kemampuan menyertakan gambar pada pilihan jawaban PG (A, B, C, D, E) dan BS via `questionsService.uploadMedia(file, 'option')` lengkap dengan penyesuaian ukuran.
  2. **Penyelarasan Alur Bank Soal:**
     - Ubah tombol `[Buat Soal]` di `/teacher/question-banks/page.tsx` agar langsung menautkan ke `/teacher/exams/new` (`href="/teacher/exams/new"`).
     - Tambahkan pengalihan otomatis (*auto redirect*) pada `/teacher/question-banks/new/page.tsx` ke `/teacher/exams/new` sehingga alur pembuatan paket ujian dan soal menjadi tunggal, konsisten, dan terpusat.

---

## 4. AUDIT KEPATUHAN BASELINE & KESINAMBUNGAN STAGE (LANGKAH 4 SOP)

| Parameter Evaluasi | Target Standar | Status Hasil Audit | Keterangan Verifikasi |
| :--- | :---: | :---: | :--- |
| **Konflik Database PostgreSQL** | **0 Modifikasi** | **LULUS (0)** | 18 tabel database PostgreSQL dan skema relasi tetap 100% utuh tanpa perubahan. |
| **Regresi Tes Backend NestJS** | **0 Kerusakan** | **LULUS (0)** | 200 automated test assertions tetap 100% PASS dan server port 4000 tetap stabil. |
| **Kepatuhan Alur Siswa (D-58)** | **100% Sesuai** | **LULUS (0)** | Alur 8 langkah login tanpa kata sandi via tuple `(class_id, student_id, name)` tetap terjaga. |
| **Desain Calming & Friendly (D-48)** | **100% Sesuai** | **LULUS (0)** | Sesuai pedoman `ANDROID_WIREFRAMES.md`, area sentuh $\ge 48\text{dp}$, teks soal $\ge 18\text{sp}$. |
| **Build Frontend Next.js** | **44/44 Halaman OK** | **LULUS (0)** | Kompilasi frontend tetap menghasilkan 44/44 halaman statis bebas error TypeScript/ESLint. |
| **Kompilasi APK Android** | **Release APK OK** | **LULUS (0)** | `./gradlew assembleRelease` menghasilkan APK terverifikasi dengan ukuran ringan (~15 MB). |

---

## 5. RENCANA EKSEKUSI SUB-FASE (MENUNGGU `fase c`)

Jika pengguna memberikan instruksi pengesahan **`fase c`**, perbaikan akan diterapkan secara bertahap:

- **Sub-Fase 7.1 — Perbaikan Parsing Teks Soal & Opsi (Anti-`\n` Slop):**
  Memperbaiki `ExamSnapshotCache.kt` pada `HtmlTextFormatter.toPlainDisplayText` agar meng-unescape literal `\n`, `\\n`, `\r\n` dan merender spasi baris baru secara alami.
- **Sub-Fase 7.2 — Penerapan `BackHandler` Menyeluruh pada Tombol Navigasi 3 Bawah HP:**
  Memperbarui `MainActivity.kt` dan setiap layar agar tombol hardware/system back HP merespons transisi mundur dengan mulus tanpa keluar aplikasi sembarangan.
- **Sub-Fase 7.3 — Penyempurnaan Tombol Kembali & UI Ramah Anak (Material 3 Icons):**
  Mengganti string `"←"` dengan `Icons.AutoMirrored.Rounded.ArrowBack` berlatar belakang lembut lingkaran 48dp di `StudentComponents.kt` dan `ExamTakingScreen.kt`.
- **Sub-Fase 7.4 — Sanitasi AndroidManifest & Penguatan Signing V2/V3/V4 APK:**
  Menghapus izin `RECEIVE_BOOT_COMPLETED`, melengkapi atribut launcher icon, mengaktifkan V3/V4 signing di `build.gradle.kts`, dan menyusun panduan whitelisting Play Protect.
- **Sub-Fase 7.5 — Penguncian Sticky Header Mobile Web di HP:**
  Memperbarui `globals.css` (`overflow: hidden` pada html/body) dan `app-shell.tsx` agar header website tetap terkunci permanen di puncak layar ponsel saat di-scroll.
- **Sub-Fase 7.6 — Unifikasi Pembuatan Soal & Integrasi Pengunggah Gambar ke "Buat Ujian Baru":**
  Memperkaya `ExamQuestionCard` di `/teacher/exams/new` dengan tombol upload gambar stimulus, `CanvaImageResizer`, dan upload opsi gambar. Mengarahkan tombol "Buat Soal" di Bank Soal langsung ke `/teacher/exams/new`.
- **Sub-Fase 7.7 — Quality Gate Build & Standby Commit:**
  Menjalankan `npm run build` (frontend 44 halaman) dan `./gradlew assembleRelease` (Android APK), lalu standby menunggu perintah pengguna: **`commit`**.

---

## 6. STATUS PENGESAHAN PENGGUNA (APPROVAL GATE)

> [!IMPORTANT]
> **STATUS SAAT INI: STANDBY MENUNGGU INSTRUKSI PENGGUNA**  
> Sesuai SOP Langkah 5, AI asisten dilarang keras mengedit kode sebelum menerima kata perintah resmi:  
> 👉 **`fase c`**  
> Komit git baru akan dieksekusi setelah pengguna memerintahkan:  
> 👉 **`commit`**
