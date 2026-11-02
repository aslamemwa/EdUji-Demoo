# ST4-02 — Laporan Verifikasi Fisik Gate Check Database PostgreSQL 16 & Lingkungan Runtime

**Tanggal:** 2026-11-02  
**Branch:** [`stage4/st4-02-backend-init`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/)  
**Penanggung Jawab:** Antigravity (AI Coding Assistant)  
**Status Gate Check:** **LULUS 100% (PASS)**

---

## 1. Lingkungan Runtime & Database Terpasang

Pemeriksaan fisik terhadap lingkungan eksekusi lokal pada sistem operasi Windows:

| Komponen | Versi Terdeteksi | Status |
| :--- | :--- | :---: |
| **Node.js Runtime** | `v26.13.0` (LTS) | **AKTIF** |
| **Node Package Manager (npm)** | `11.20.0` | **AKTIF** |
| **Database Engine** | PostgreSQL `16.15` (Visual C++ 64-bit) | **AKTIF (Service Running)** |
| **CLI Tool** | `psql` (PostgreSQL 16.15) | **TERHUBUNG** |
| **Port Database** | `127.0.0.1:5432` | **TERBUKA** |
| **Database Aplikasi** | `eduji_db` | **TERBENTUK** |

---

## 2. Hasil Eksekusi DDL ST4-01 (`database/schema.sql`)

Skrip DDL [`database/schema.sql`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/database/schema.sql) telah dieksekusi secara nyata pada instance database `eduji_db`. Seluruh 18 tabel inti dan infrastruktur berhasil dibuat tanpa kesalahan (*zero syntax/constraint errors*):

1. `school_profile` (Singleton)
2. `users`
3. `class_groups`
4. `students`
5. `subjects`
6. `questions`
7. `question_options`
8. `exams`
9. `exam_questions`
10. `exam_class_accesses`
11. `operational_sessions` (Singleton)
12. `remedial_grants`
13. `exam_attempts`
14. `answers`
15. `audit_logs`
16. `security_events`
17. `notifications`
18. `idempotency_keys`

**Total Relasi & Indeks:**
- 29 Foreign Key (termasuk composite FK untuk integritas riwayat siswa D-62 & remedial grant scope D-42).
- 28 Indeks B-Tree (termasuk partial indexes untuk active attempts, scheduler query D-59, dan idempotency lookup).

---

## 3. Hasil Pemisahan Role & Pengujian Keamanan Fisik (D-50)

Skrip [`database/00_init_roles_and_permissions.sql`](file:///C:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/database/00_init_roles_and_permissions.sql) telah dieksekusi oleh superuser `postgres`.

### A. Konfigurasi Role
- **`eduji_db_owner`**:
  - `rolsuper`: `false` (Bukan Superuser)
  - `rolcanlogin`: `true`
  - Kepemilikan: Pemilik skema `public` dan seluruh 18 tabel.
- **`eduji_app_user`**:
  - `rolsuper`: `false` (Bukan Superuser)
  - `rolcanlogin`: `true`
  - Anggota role owner: `false` (Terpisah secara mutlak)
  - Hak akses: `SELECT, INSERT, UPDATE, DELETE` pada tabel operasional biasa.

### B. Bukti Pengujian Keamanan Append-Only pada `audit_logs` (Runtime `eduji_app_user`)
Pengujian dilakukan langsung menggunakan koneksi `eduji_app_user`:

| Operasi SQL | Perintah Uji | Hasil Eksekusi Engine | Status Keamanan |
| :--- | :--- | :--- | :---: |
| **SELECT** | `SELECT COUNT(*) FROM audit_logs;` | Berhasil dieksekusi (mengembalikan baris data) | **LULUS** |
| **INSERT** | `INSERT INTO audit_logs (...)` | Berhasil menyisipkan catatan audit baru | **LULUS** |
| **UPDATE** | `UPDATE audit_logs SET reason = 'hack';` | `ERROR: permission denied for table audit_logs` | **LULUS (Ditolak)** |
| **DELETE** | `DELETE FROM audit_logs;` | `ERROR: permission denied for table audit_logs` | **LULUS (Ditolak)** |

---

## 4. Kesimpulan & Kelayakan

Pemisahan role dan proteksi fisik tabel `audit_logs` **terbukti efektif pada level database engine**. Tidak ada celah bagi pengguna runtime backend untuk memanipulasi riwayat audit secara sepihak.

**Gerbang Validasi Database (Gate Check ST4-02):** **LULUS (PASS)**.  
Lingkungan kerja sekarang **100% SIAP** untuk tahap penulisan kode backend (Scaffolding NestJS, Connection Pool, dan Health Check).
