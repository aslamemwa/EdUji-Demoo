# RENCANA KERJA PENYEMPURNAAN JEDA 2 — BATCH 3 (PERENCANAAN MENYELURUH)
## Audit Kepatuhan Baseline PRD, Isolasi Hak Akses Guru, Rich-Text Editor Lengkap, & Ergonomi Pembuatan Ujian
**Proyek:** EdUji — Sistem Ujian Digital Sekolah (SDIT Al-Farih)  
**Tanggal:** 7 November 2026  
**Status:** Dokumen Perencanaan Resmi & Hasil Audit Ketidaksesuaian (Jeda Uji Coba Mandiri 2 — Siklus 3)  
**Dokumen Acuan:** `PROJECT_BASELINE.md`, `docs/PRD.md`, `docs/APP_FLOW.md`, `Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md` (MTADP), `Persiapan Pengulangan/SOP_DAN_TATA_KELOLA_PELAKSANAAN_STAGE_4_SD_7.md`, `docs/DATA_MODEL.md`, `docs/API_CONTRACT.md`  
**Prinsip Mutu:** Kepatuhan Mutlak Arsitektur, *Zero Database Regression*, Zero Contract Drift, Tidak Ada Konflik Menuju Stage 7.

---

## 1. AUDIT KESELARASAN DOKUMEN BASELINE & PRD

Sebelum menyusun langkah kerja teknis, dilakukan audit silang terhadap dokumen baseline resmi untuk menjamin ketiadaan konflik arsitektur:

1. **Kepatuhan Terhadap Wewenang Guru & Kepemilikan Ujian (`PRD.md §3.2`, `DECISION_LOG D-40, D-50`, `APP_FLOW.md §4`):**
   - Guru adalah pembuat materi evaluasi dan penilai akademik independen.
   - Sistem **wajib mengisolasi data pengerjaan dan pemantauan**: Guru Abdullah **hanya boleh memantau, memeriksa, dan melihat ujian yang dibuat oleh dirinya sendiri**. Ujian milik Guru Bambang tidak boleh bercampur di dasbor Guru Abdullah.
   - Penegasan Arsitektur: Database PostgreSQL telah memiliki kolom `exams.created_by` dan relasi `users.full_name AS teacher_name`. Sistem backend sudah mendukung pemisahan kepemilikan ini secara natif. Hal ini **sama sekali tidak rumit** dan justru menutup celah privasi antar-guru tanpa menambah tabel baru.
   - Admin sekolah adalah satu-satunya pihak yang melihat seluruh ujian dari semua guru untuk keperluan operasional pembukaan akses per jadwal sekolah (`ExamClassAccess`).

2. **Kepatuhan Terhadap Durasi & Toleransi Waktu (`PRD.md §5.5`, `DECISION_LOG D-07`):**
   - Kutipan resmi `PRD.md §5.5`: *"Sistem tidak menggunakan timer durasi pengerjaan per siswa pada MVP. Penguncian operasional bukan timer durasi."*
   - Kutipan resmi `DECISION_LOG D-07`: *"Penguncian otomatis operasional setelah jam sekolah (16.00 WITA), ditegakkan backend; bukan timer durasi per siswa."*
   - **Kesimpulan Audit:** Permintaan pengguna untuk mengubah durasi dan toleransi menjadi **opsi checkbox opsional** di bawah "Pengaturan Ujian" **100% selaras dan justru mengembalikan sistem ke kepatuhan murni PRD & D-07**. Jika tidak dicentang, ujian bersifat terbuka tanpa batasan menit (hanya dikunci oleh sesi sekolah 16.00 WITA atau penutupan manual oleh Admin). Jika dicentang, guru bebas mengisikan alokasi menit yang diinginkan. Nilai ini terhubung langsung ke field `duration_minutes` dan `late_tolerance_minutes` di backend/DB.

3. **Kepatuhan Terhadap Format Teks Soal & Dukungan Bahasa Arab (`PRD.md §5.3`, `UI_UX_GUIDELINES.md`):**
   - Butir soal di SDIT Al-Farih membutuhkan aksara Latin dan Arab (dengan harakat lengkap) serta penekanan kata (tebal, miring, garis bawah, ukuran teks).
   - Seluruh teks soal dan teks pilihan jawaban disimpan di database kolom `exam_questions.question_snapshot` bertipe `JSONB` yang mendukung string berformat HTML secara aman tanpa mengubah struktur kolom database.
   - Komponen `RichTextEditor` dipasangkan pada kartu soal (`exam-question-card.tsx`) dan pilihan jawaban (A, B, C, D) sehingga guru leluasa memformat kata per kata dan mengatur arah RTL/LTR.

4. **Kesiapan Menuju Stage 7 (Aplikasi Android Siswa):**
   - Kontrak API yang dikonsumsi Android (`GET /students/exams`, `GET /students/exams/:id`) tetap stabil dan tidak mengalami perubahan schema (*zero contract drift*).
   - Teks soal berformat HTML didukung natif oleh Android Jetpack Compose (`AnnotatedString` / HTML parser).
   - Pengaturan durasi opsional diterima Android: jika durasi null/0, aplikasi Android tidak menampilkan hitung mundur waktu; jika durasi bernilai > 0, aplikasi Android mengaktifkan timer lokal. Tidak ada benturan logika.

---

## 2. PILAR KESINAMBUNGAN SISTEM (ZERO CONFLICT GUARDRAILS)

1. **Zero Database Schema Regression:**
   - 18 tabel PostgreSQL tetap utuh tanpa modifikasi DDL destruktif.
   - Kunci asing `subject_id` pada tabel `exams` dan `questions` tetap terpenuhi secara otomatis oleh sistem di balik layar tanpa membebani guru dengan input dropdown ganda.
2. **Kunci Mati Role Barrier (Eliminasi Kebocoran Role):**
   - Menghapus ketergantungan `localStorage.getItem('eduji_current_role')` yang sempat menyebabkan sisa sesi admin bocor ke akun guru.
   - Penentuan peran terkunci mutlak pada sesi token backend (`authStore.getCurrentUser().role`). Guru terkunci 100% sebagai peran Guru dan dilindungi route guard dari rute `/admin/*`.
3. **Preservasi 170+ Automated Test Assertions:**
   - Seluruh test suite (`test:api`, `test:e2e`, `test:resilience`, `manual-pilot-test.ts`, `db:verify`) wajib tetap berstatus 100% PASS.

---

## 3. RINCIAN 4 KLASTER PERBAIKAN SECARA TERSTRUKTUR

```mermaid
flowchart TD
    K1["Klaster 1: Semboyan Login Mewah\n• 'Standar Keunggulan Evaluasi Digital'\n• Tata Letak Senter Sempurna"] --> K2["Klaster 2: Penguncian Peran & Hak Pantau Sendiri\n• Bersihkan sisa localStorage role & pasang route guard\n• Dynamic teacherName/createdBy di ujian baru\n• Filter pemantauan ujian murni milik guru aktif"]
    K2 --> K3["Klaster 3: Editor Teks Kaya Soal & Opsi Jawaban\n• Porting RichTextEditor ke kartu soal ujian\n• Format B/I/U/Font Size/Arab RTL pada soal & jawaban"]
    K3 --> K4["Klaster 4: Ergonomi Form Buat Ujian Baru\n• Hilangkan card melayang (jadikan static bottom)\n• Tombol tambah soal di bawah list\n• Hapus dropdown mapel\n• Durasi & toleransi jadi toggle opsional\n• Bersihkan breadcrumb & panah ganda"]
```

---

### KLASTER 1: Semboyan Login Resmi "Standar Keunggulan Evaluasi Digital"
* **Target Berkas:** `src/frontend/src/components/auth/login-form.tsx`
* **Langkah Teknis:**
  1. Ganti teks semboyan di bawah logo EdUji menjadi:
     ```tsx
     <div className="text-[12px] font-medium text-[#64748B] tracking-[0.04em] mt-1.5">
       Standar Keunggulan Evaluasi Digital
     </div>
     ```
  2. Pertahankan tata letak rata tengah (*center-aligned*) simetris untuk logo, semboyan, dan judul "Masuk ke Akun Anda".
  3. Konfirmasikan bahwa paragraf pengantar sapaan yang berlebihan tetap terhapus bersih.

---

### KLASTER 2: Penguncian Peran Mutu & Isolasi Hak Pantau Ujian Guru
* **Target Berkas:**
  - `src/frontend/src/components/layout/app-shell.tsx`
  - `src/frontend/src/components/auth/login-form.tsx`
  - `src/frontend/src/app/teacher/exams/new/page.tsx`
  - `src/frontend/src/app/teacher/monitoring/page.tsx`
  - `src/frontend/src/app/teacher/exams/page.tsx`
* **Langkah Teknis:**
  1. **Eliminasi Kebocoran Peran:**
     - Di `app-shell.tsx`, hapus logika fallback `localStorage.getItem('eduji_current_role')` yang membaca sisa data role lama.
     - Sinkronisasikan role murni dari `authStore.getCurrentUser().role`. Jika peran adalah `TEACHER`, variabel `role` dikunci mutlak ke `'teacher'`.
     - Pasang proteksi redirect: jika akun guru aktif mencoba mengakses URL yang diawali `/admin/`, paksa redirect kembali ke `/teacher/dashboard`.
     - Di `login-form.tsx`, saat guru berhasil login, hapus sampah item role admin dari `localStorage` untuk mencegah tabrakan sesi.
  2. **Dinamisasi Identitas Pembuat Ujian (`teacher/exams/new/page.tsx`):**
     - Ganti nilai statis `'Ustadz Ahmad Fauzi, S.Pd.'` menjadi dinamis dari profil sesi aktif:
       ```ts
       teacherName: currentUser?.fullName || 'Guru Pengampu SDIT Al-Farih',
       createdBy: currentUser?.id,
       ```
  3. **Isolasi Kepemilikan Ujian Guru (Ownership Scoping):**
     - Di halaman Pemantauan Guru (`teacher/monitoring/page.tsx`) dan Daftar Ujian (`teacher/exams/page.tsx`):
       - Tambahkan filter kepemilikan:
         ```ts
         const teacherExams = allExams.filter(
           (exam) => exam.teacherName === currentUser.fullName || exam.createdBy === currentUser.id
         );
         ```
       - Guru Abdullah hanya melihat dan memantau ujian yang dia buat sendiri yang telah dibuka aksesnya oleh Admin. Ujian Guru Bambang tidak akan pernah muncul di dasbor Guru Abdullah.

---

### KLASTER 3: Editor Teks Kaya & Aksara Arab di Soal & Opsi Jawaban
* **Target Berkas:**
  - `src/frontend/src/components/exam-editor/exam-question-card.tsx`
  - `src/frontend/src/components/question-editor/rich-text-editor.tsx`
* **Langkah Teknis:**
  1. Di `exam-question-card.tsx`:
     - Ganti `<textarea>` pertanyaan dengan komponen `RichTextEditor`.
     - Sediakan toolbar pengeditan: Tebal (**B**), Miring (*I*), Garis Bawah (<u>U</u>), Ukuran Font per-blok kata (12px, 14px, 16px, 18px, 20px, 24px), font Arab (*Amiri/Sakkal Majalla*), dan tombol beralih perataan teks Kanan (RTL) / Kiri (LTR).
     - Ganti `<input type="text">` pada masing-masing opsi pilihan jawaban (A, B, C, D) dengan field yang mendukung format kata tebal, miring, dan toggle arah teks Arab RTL/LTR.
  2. Tampilkan harakat Arab dengan font *Amiri/Sakkal Majalla* dan line-height longgar (1.85) agar tidak bertumpuk.

---

### KLASTER 4: Perombakan Ergonomi Form Buat Ujian Baru (`teacher/exams/new`)
* **Target Berkas:** `src/frontend/src/app/teacher/exams/new/page.tsx`
* **Langkah Teknis:**
  1. **Hilangkan Bar Aksi Melayang:**
     - Ubah `className="sticky bottom-4 z-20 ..."` menjadi kontainer statis normal di bagian paling bawah halaman:
       ```tsx
       <div className="mt-8 pt-4 border-t border-[#E3E8F0] flex items-center justify-between flex-wrap gap-3">
       ```
     - Tombol `[Batal]`, `[Simpan draf]`, `[Pratinjau]`, dan `[Tandai siap digunakan]` kini berada di bawah konten secara alami tanpa melayang menutupi teks soal.
  2. **Tombol Tambah Soal di Bawah Daftar Soal:**
     - Duplikasikan toolbar tombol pembuat soal (`+ Pilihan Ganda`, `+ Esai`, `+ Benar/Salah`, `+ Jawaban Singkat`) tepat di bawah kartu soal terakhir.
     - Guru dapat langsung mengeklik tombol tambah soal setelah menyelesaikan butir soal tanpa perlu menggulir (*scroll*) kembali ke atas.
  3. **Hapus Dropdown Mata Pelajaran di Samping Judul Ujian:**
     - Ubah grid Judul & Mapel menjadi kolom tunggal Judul Ujian yang leluasa (`w-full`).
     - Hapus dropdown pilihan mata pelajaran dari antarmuka guru.
     - Di sistem backend/mock, kaitkan nilai `subject` secara otomatis dari kata kunci judul atau mapel default sekolah (Matematika) agar integritas foreign key database tetap aman.
  4. **Pengaturan Durasi & Toleransi Menjadi Checkbox Opsional:**
     - Pindahkan durasi dan toleransi ke dalam panel "Pengaturan Ujian" bersama pengacakan urutan soal.
     - Sediakan checkbox:
       - `[ ] Batasi durasi pengerjaan` $\rightarrow$ jika dicentang, tampilkan input angka menit. Jika tidak dicentang, input tersembunyi (durasi tidak dibatasi/dikirim 0 ke backend).
       - `[ ] Batasi toleransi keterlambatan` $\rightarrow$ jika dicentang, tampilkan input angka menit. Jika tidak dicentang, input tersembunyi (toleransi tidak dibatasi/dikirim 0 ke backend).
     - Menjawab pertanyaan pengguna: *Apakah nyambung ke backend?* Ya! Nilai ini langsung terikat ke kolom `duration_minutes` dan `late_tolerance_minutes` di tabel `exams`.
  5. **Pembersihan Breadcrumb & Perbaikan Tombol Kembali:**
     - Hapus baris breadcrumb navigasi `EdUji › Ujian & Soal › Buat Ujian Baru`.
     - Perbaiki tombol kembali panah ganda `← ← Kembali` menjadi:
       ```tsx
       <Link href="/teacher/exams" className="btn ghost inline-flex items-center gap-2">
         <ArrowLeft className="w-4 h-4" />
         <span>Kembali ke Daftar Ujian</span>
       </Link>
       ```

---

## 4. MATRIKS VERIFIKASI & QUALITY GATE (FASE D)

Setelah seluruh perubahan di atas diimplementasikan pada Fase C, sistem akan diuji melalui 6 gerbang mutu:
1. `npm run build` (Next.js): 43/43 halaman statis terkompilasi bersih (0 error).
2. `npm run test:api`: 24/24 PASS (100%).
3. `npm run test:e2e`: 53/53 PASS (100%).
4. `npm run test:resilience`: 17/17 PASS (100%).
5. `npx ts-node test/manual-pilot-test.ts`: 46/46 PASS (100%).
6. **Discrepancy Check Komparatif:** Audit visual dan baris kode sebelum konfirmasi Git Commit.

---

## 4. MATRIKS VERIFIKASI & QUALITY GATE (FASE D)

Setelah seluruh perubahan di atas diimplementasikan pada Fase C, sistem akan diuji melalui 6 gerbang mutu:
1. `npm run build` (Next.js): 43/43 halaman statis terkompilasi bersih (0 error).
2. `npm run test:api`: 24/24 PASS (100%).
3. `npm run test:e2e`: 53/53 PASS (100%).
4. `npm run test:resilience`: 17/17 PASS (100%).
5. `npx ts-node test/manual-pilot-test.ts`: 46/46 PASS (100%).
6. **Discrepancy Check Komparatif:** Audit visual dan baris kode sebelum konfirmasi Git Commit.
