# ST4-11: LAPORAN REVIEW INDEPENDEN REMEDIASI T-01
**Lokasi Berkas:** `docs/architecture/ST4_11_T01_INDEPENDENT_REVIEW.md`  
**Subjek:** Evaluasi Audit dan Rencana Opsi B (Normalisasi API Client Frontend)  
**Fokus Utama:** Keamanan Arsitektur, Kontrak API, dan Proteksi Data Baseline  

---

## 1. Ringkasan Temuan
Berdasarkan tinjauan independen terhadap arsitektur backend NestJS dan frontend Next.js (berdasarkan *completion report* dan *baseline*), temuan *blocker* T-01 adalah valid. Masalah berakar dari fungsi `rewrites` Next.js yang bekerja sebagai *transparent proxy* (`/api/v1/:path*` -> `localhost:3000/api/v1/:path*`) tanpa kemampuan mengubah atau memotong string di dalam URL. 

Pendekatan remediasi **Opsi B (Menyesuaikan frontend ke rute backend yang ada)** secara konseptual adalah keputusan arsitektur yang paling tepat dan teraman, karena backend saat ini telah lulus 140/140 pengujian E2E regresi.

## 2. Temuan Antigravity yang Terkonfirmasi (Valid)
1. **API Path Mismatch (HTTP 404):** Frontend memanggil `/admin/classes`, `/admin/subjects`, dll., sedangkan NestJS mengikat *decorator* ke rute absolut tanpa prefiks admin (`@Controller('classes')`, dll.).
2. **Pengecualian Endpoint:** Keputusan Antigravity mempertahankan rute `/admin/users` dan `/admin/students` di frontend adalah **benar**. Kedua rute tersebut secara eksplisit terdaftar dengan prefiks admin di *controller* backend.
3. **Payload Mutasi Profil Sekolah (HTTP 400):** Backend menggunakan `class-validator` yang mewajibkan atribut `school_name`. Pengiriman `{ name: "..." }` dari frontend terkonfirmasi memicu *Bad Request*.
4. **Parameter Paginasi:** Rute backend untuk log audit mengandalkan query parametrik standar (`limit`, `offset`), sedangkan frontend mengirimkan `page`.

## 3. Temuan yang Keliru atau Belum Terbukti
1. **Rekomendasi Tipe Data Longgar (Keliru):** Antigravity mengusulkan perubahan tipe antarmuka `SchoolProfile` menjadi `school_name?: string; name?: string;`. Pendekatan ini keliru dan memicu *technical debt*. Antarmuka frontend wajib dibuat *strict* menyesuaikan balikan DTO backend secara absolut.
2. **Klaim Mutlak 11 File (Belum Terbukti):** Rencana yang merujuk pada jumlah pasti 11 file berbahaya. Tanpa pemindaian teks (*grep*) menyeluruh, selalu ada kemungkinan rute *hardcoded* tertinggal di dalam konfigurasi (*interceptor*), kaitan (*hooks*), atau komponen tak terduga lainnya.

## 4. Kekurangan Rencana Remediasi
1. **Tidak Adanya Protokol Isolasi Data:** Strategi untuk menguji ulang 34 endpoint secara bersamaan di lingkungan *live* sangat berisiko, terutama untuk aksi destruktif (`DELETE /classes/:id`). Pengujian akhir tidak boleh merusak pangkalan data.
2. **Kalkulasi Halaman Frontend:** Rencana hanya mengubah parameter kiriman (dari `page` ke `offset`), tetapi tidak menangani bagaimana komponen paginasi merender metadata balikan. Backend mengembalikan total baris (`res.meta.total`), sehingga klien harus mengalkulasi manual `totalPages = Math.ceil(res.meta.total / limit)`.

## 5. File dan Endpoint yang Benar-Benar Perlu Diperbaiki
Perubahan wajib dilakukan minimal pada berkas berikut, ditambah file lain yang mungkin ditemukan lewat pencarian global:
- `src/types/index.ts`: Revisi interface profil sekolah.
- `src/app/profil-sekolah/page.tsx`: Hapus `/admin` di URL, ubah payload dan rujukan `name` menjadi `school_name`.
- `src/app/rombel/page.tsx` & `src/app/rombel/[id]/page.tsx`: Hapus `/admin`.
- `src/app/mata-pelajaran/page.tsx`: Hapus `/admin`.
- `src/app/sesi-operasional/page.tsx`: Hapus `/admin`, perbaiki rute ke `/scheduler/run-evaluations`.
- `src/app/audit-log/page.tsx` & `src/app/keamanan/page.tsx`: Hapus `/admin`, terapkan rumus `offset = (page - 1) * limit`, sesuaikan metadata kalkulasi `totalPages`.
- `src/app/page.tsx` (Dashboard) & `src/app/siswa/page.tsx`: Perbarui panggilan rute agregasi master data.

## 6. Strategi Pengujian yang Aman dan Memadai
*   **Aman dari Mutasi:** Dilarang menguji *Endpoint* destruktif (`DELETE`, `PATCH`) secara manual di pangkalan data *baseline*. Pengujian untuk ini disubstitusi melalui validasi *Unit Test* tipe data, atau menggunakan *Mock Adapter* Axios/tes E2E terisolasi.
*   **Build Test:** Kriteria sukses pertama adalah `npm run build` di frontend berjalan tanpa peringatan TypeScript yang putus akibat modifikasi antarmuka `SchoolProfile`.
*   **Read-Only Test:** Khusus metode GET (`/classes`, `/subjects`, dll.) dapat diverifikasi secara *live* dengan memastikan respons 200 OK dan komponen tabel memuat data.

## 7. Blocker ST4-11 Lainnya
Berdasarkan `ST4_11_COMPLETION_REPORT.md` dan prasyarat dasar RBAC, **tidak ditemukan *blocker* tambahan**.
Otorisasi (proteksi berbasis token dan *role-based access* untuk Administrator dan Guru), fitur zona waktu, dan manajemen *state* pelindung klien telah memenuhi syarat serah terima yang ditargetkan pada dokumen pra-pemrograman. 

## 8. Rekomendasi
Rencana **Opsi B DISETUJUI DENGAN REVISI KETAT**. Opsi B harus dilaksanakan, namun agen pelaksana harus mengabaikan beberapa detail teknis keliru dari Antigravity (seperti deklarasi tipe `name?: string`) dan wajib mengikuti instruksi final di bawah.

## 9. Instruksi Implementasi Final
**PERINGATAN UNTUK AGEN: BACA INSTRUKSI INI DENGAN SAKSAMA. JANGAN LAKUKAN COMMIT ATAU PUSH SETELAH SELESAI.**

1. **Persiapan Pencarian Global:** Jalankan pemindaian global untuk memastikan tidak ada berkas di luar estimasi yang tertinggal.
2. **Revisi Tipe:** Perbarui `SchoolProfile` di `src/types/index.ts` menjadi *Strict Type*. Wajibkan `school_name: string` dan **hapus properti `name` secara permanen**.
3. **Pembersihan Rujukan Objek:** Di dalam UI Profil Sekolah (dan halaman lain jika ada), ubah secara menyeluruh setiap pembacaan data `profile.name` menjadi `profile.school_name`. Dilarang menggunakan pola pembantu longgar seperti `profile.school_name || profile.name`.
4. **Pembaruan URL:** Ubah semua path klien yang mengarah ke `classes`, `subjects`, `school-profile`, `operational-session`, `audit-logs`, dan `scheduler/run-evaluations` dengan **menghapus prefiks `/admin`**.
5. **Pertahankan Pengecualian:** **JANGAN MENGUBAH** rute yang menunjuk ke `/admin/users` dan `/admin/students`.
6. **Implementasi Kalkulasi Paginasi:** Pada *Audit Logs* dan *Security Events*, konversikan variabel `page` sebelum di-kueri dengan `offset = (page - 1) * limit`. Hitung kembali variabel navigasi antarmuka klien menggunakan rumusan `totalPages = Math.ceil(res.meta.total / limit)`.
7. **Batas Akhir (Stop Condition):** Jalankan `npm run build` pada direktori frontend untuk memastikan tidak ada kesalahan *type checking*. Dilarang menjalankan pengujian kueri mutasi secara *live* pada pangkalan data berjalan. Hentikan eksekusi setelah skrip tersimpan dan kompilasi berhasil.
