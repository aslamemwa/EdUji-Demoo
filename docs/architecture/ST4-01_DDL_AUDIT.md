# ST4-01 — Audit Awal DDL PostgreSQL

Tanggal: 2026-11-02  
Branch: `stage4/st4-01-postgresql-ddl`  
Status: **DDL draft dibuat; audit statis awal; belum diterapkan ke database.**

## Artefak

- `database/schema/001_initial_schema.sql`
- Target: PostgreSQL 16.
- Cakupan: 17 entitas inti dari `DATA_MODEL.md`, ditambah tabel infrastruktur `idempotency_keys` yang dijelaskan terpisah dalam dokumen model data.

## Pemeriksaan statis yang dilakukan

- Primary key UUID dan default generator.
- Foreign key dan kebijakan penghapusan, khususnya riwayat siswa `ON DELETE RESTRICT` (D-62).
- Unique constraint untuk ID permanen siswa, urutan soal, akses ujian per kelas, percobaan siswa, dan jawaban per attempt.
- Check constraint untuk enum status, nilai nonnegatif, tipe soal, status remedial, dan konsistensi override manual.
- Relasi remedial diperketat: grant harus cocok dengan siswa dan ujian pada attempt yang menggunakannya.
- Pasangan attempt normal/remedial divalidasi: attempt pertama tanpa grant; attempt remedial dengan grant.
- Profil sekolah dan sesi operasional global dibatasi menjadi satu baris.
- Indeks pencarian, scheduler, penilaian, notifikasi, audit, keamanan, dan pembersihan idempotency.

## Keputusan terbuka yang tidak dikunci sepihak

- OQ-25: kolom `exam_questions.question_snapshot JSONB` belum dimasukkan sampai ada persetujuan pemilik.
- OQ-07: timeout login 10 jam idle / 7 hari absolut tetap konfigurasi aplikasi setelah persetujuan.
- OQ-20: RPO/RTO dan ambang SLA tetap target operasional, bukan constraint DDL.
- OQ-33: TTL pasti dan jadwal penghapusan idempotency belum dipatok; tabel menyimpan `expires_at` agar kebijakan dapat diterapkan oleh scheduler.
- OQ-27: rate limiting adalah kebijakan middleware/service; bukan tabel inti.
- OQ-19: dokumen arsitektur memantapkan NestJS + Express + PostgreSQL 16 sebagai rekomendasi implementasi. Status persetujuan eksplisit framework perlu tetap dibedakan dari rekomendasi; DDL ini hanya menargetkan PostgreSQL 16.

## Temuan / batas validasi

- Audit ini bersifat statis terhadap teks DDL dan model data.
- Lingkungan eksekusi saat ini tidak menyediakan `psql` atau `pg_format`; karena itu belum ada bukti eksekusi `CREATE TABLE` terhadap server PostgreSQL 16.
- Belum dilakukan pengujian migration up/down, seed, integrasi ORM, maupun uji transaksi aplikasi.
- Sebelum ST4-02/ST4-03, perlu verifikasi silang final atas relasi yang tidak dapat dijamin oleh FK sederhana (misalnya memastikan setiap jawaban merujuk soal yang memang termasuk ujian pada attempt terkait, serta aturan peran guru pada `graded_by`).

## Kesimpulan

ST4-01 **sudah dimulai** dan menghasilkan DDL awal di branch terpisah. Audit statis awal menemukan beberapa celah integritas yang telah diperbaiki pada branch ini. Artefak belum layak disebut migration produksi final sampai OQ-25 diputuskan dan DDL berhasil dijalankan serta diuji pada PostgreSQL 16.
