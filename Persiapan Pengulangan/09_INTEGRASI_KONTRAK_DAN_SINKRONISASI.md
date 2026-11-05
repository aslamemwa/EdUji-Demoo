# 09 · INTEGRASI: HUBUNGAN FRONTEND, BACKEND, DATABASE & ANDROID
**Proyek: EdUji — Sistem Ujian Digital Sekolah (CBT SDIT Al-Farih)**  
**Lokasi Berkas: `Persiapan Pengulangan/09_INTEGRASI_KONTRAK_DAN_SINKRONISASI.md`**  
**Tanggal Pencatatan: 5 November 2026**  
**Status: Standar Resmi Integrasi Sistem (Single Source of Truth Matrix)**

---

## 1. KAMUS STANDAR IDENTITAS & PENAMAAN FIELD (THE CANONICAL GLOSSARY)

> [!IMPORTANT]
> **Aturan Mutlak Pengembang:**
> Seluruh penamaan field dan kolom di bawah ini **DIKUNCI 100% SERAGAM** di semua lapisan (Database PostgreSQL $\leftrightarrow$ Backend NestJS $\leftrightarrow$ Frontend Next.js / Tailwind $\leftrightarrow$ Android Kotlin / Room). Tidak diperbolehkan menggunakan singkatan liar di masa mendatang.

| Entitas Data | Kolom Database (PostgreSQL) | Field DTO Backend & Frontend | Tipe Data TypeScript | Format Android Room (Kotlin) | Makna Fungsional |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **ID Ujian** | `exam_id` | `exam_id` | `string` (UUID v4) | `examId: String` | Kunci unik paket wadah ujian |
| **ID Soal** | `question_id` | `question_id` | `string` (UUID v4) | `questionId: String` | Kunci butir soal di bank soal |
| **Tipe Soal** | `question_type` | `question_type` | `QuestionType` (Enum) | `questionType: QuestionType` | `MULTIPLE_CHOICE`, `TRUE_FALSE`, `SHORT_ANSWER`, `ESSAY` |
| **ID Siswa** | `student_id` | `student_id` | `string` (UUID v4) | `studentId: String` | Kunci unik akun peserta didik |
| **NIS Siswa** | `student_nis` | `student_nis` | `string` (misal: "SD-1001") | `studentNis: String` | Nomor Induk Siswa |
| **Nama Siswa**| `student_name` | `student_name` | `string` | `studentName: String` | Nama lengkap siswa |
| **ID Rombel** | `class_group_id`| `class_group_id` | `string` (UUID v4) | `classGroupId: String` | Rombel kelas (Kelas 3A s.d. 6B) |
| **Sesi Ujian** | `attempt_id` | `attempt_id` | `string` (UUID v4) | `attemptId: String` | Sesi lembar pengerjaan aktif siswa |
| **Pilihan Siswa**| `selected_option`| `selected_option` | `'A' \| 'B' \| 'C' \| 'D' \| null` | `selectedOption: String?` | Pilihan jawaban PG / Benar-Salah |
| **Jawaban Teks**| `text_answer` | `text_answer` | `string \| null` | `textAnswer: String?` | Jawaban isian singkat atau esai |
| **Skor Butir** | `score` | `score` | `number \| null` | `score: Double?` | Nilai hasil koreksi butir |
| **Kunci Guru** | `answer_key` | `answer_key` | `string \| null` | N/A (Tersembunyi di Siswa)| Pedoman jawaban rujukan guru |
| **Catatan Guru**| `teacher_notes` | `teacher_notes` | `string \| null` | `teacherNotes: String?` | Evaluasi guru pada jawaban esai |
| **Waktu Klien** | `client_updated_at`| `client_updated_at`| `string` (ISO 8601) | `clientUpdatedAt: String` | Timestamp klik jawaban di perangkat |

---

## 2. FORMAT DATA & KONTRAK API (API CONTRACT ENVELOPE)

Seluruh komunikasi REST API antara peramban web, aplikasi Android, dan backend NestJS wajib dibungkus dalam struktur amplop JSON standar yang konsisten:

### A. Format Respons Berhasil (HTTP 200 / 201)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Data berhasil diproses",
  "data": {
    "exam_id": "8c044f1c-f4c7-427d-9640-05dcd787fe01",
    "title": "Penilaian Harian PAI Bab 1",
    "total_questions": 25
  },
  "timestamp": "2026-11-05T06:30:00.000Z"
}
```

### B. Format Respons Kesalahan (HTTP 400 / 401 / 403 / 404 / 500)
```json
{
  "success": false,
  "statusCode": 401,
  "error": "Unauthorized",
  "message": "Sesi Anda telah berakhir, silakan login kembali.",
  "timestamp": "2026-11-05T06:30:00.000Z"
}
```

---

## 3. AUTENTIKASI DAN OTORISASI (ROLE-BASED ACCESS CONTROL)

### A. Tiga Tingkat Otoritas Sistem:
1. **`ADMIN` (Administrator Sekolah):**
   * Mengatur data master sekolah (akun guru, rombel, roster siswa di W19).
   * Membuka dan menutup akses ujian per rombel kelas (W11).
   * Mengatur jam sesi operasional sekolah (W20) dan menginspeksi audit log (W21).
2. **`TEACHER` (Guru Pengampu):**
   * Mengelola bank soal (W06–W08) dan wadah ujian (W09–W10).
   * Memantau pengerjaan siswa secara langsung (*real-time* di W12).
   * Memeriksa dan memberi skor esai manual (W15).
   * Menerbitkan nilai resmi ke siswa (W17) dan memberikan izin remedial (W18).
3. **`STUDENT` (Peserta Ujian):**
   * Hanya bisa masuk menggunakan PIN dan NIS pada ujian yang status aksesnya sudah dibuka oleh Admin.
   * Tidak memiliki izin melihat kunci jawaban, skor orang lain, atau mengedit data master.

### B. Arsitektur Dual-Token yang Aman:
* **Access Token (JWT, 15 Menit):** Disimpan di memori aplikasi (*In-Memory Store*), disertakan pada header `Authorization: Bearer <token>`.
* **Refresh Token (7 Hari):** Disimpan dalam cookie browser dengan proteksi `HttpOnly`, `SameSite=Lax`, dan `Secure`.
* **Single-Flight Refresh:** Ketika masa aktif Access Token habis, sistem otomatis memperbaruinya di latar belakang tanpa membuat pengguna ter-logout tiba-tiba.

---

## 4. PENYIMPANAN JAWABAN OFFLINE (ROOM SQLITE DI ANDROID)

Mekanisme penyimpanan lokal agar ujian tidak terganggu walau sinyal internet/seluler siswa naik-turun:

```text
[Siswa Memilih Opsi / Mengetik Jawaban]
                   │
                   ▼ (Waktu eksekusi: 0.001 detik)
[Database Fisik HP: Room SQLite - Tabel StudentAnswers]
                   │
                   ├── status: "PENDING_SYNC"
                   ├── selected_option / text_answer tersimpan lokal
                   └── client_updated_at tercatat otomatis
```

* **Respon UI Instan:** Pilihan jawaban langsung berubah warna di layar siswa tanpa menunggu konfirmasi dari server internet (*Zero Typing Latency*).
* **Tahan Banting:** Jika baterai HP habis atau HP mendadak restart, seluruh jawaban dan progres pengerjaan tetap utuh di database lokal Room.

---

## 5. MEKANISME SINKRONISASI OTOMATIS (AUTO-SYNC ENGINE)

Alur kerja pengiriman jawaban ketika sinyal internet/Wi-Fi kembali terhubung:

1. **Pemantauan Status Koneksi (Connectivity Observer):**
   * Komponen background Android mendeteksi sinyal kembali aktif.
2. **Pengiriman Antrean Otomatis (Queue Dispatcher):**
   * Seluruh butir jawaban yang berstatus `PENDING_SYNC` dikirim secara terkompresi ke endpoint:  
     👉 `POST /api/v1/student-exam/sync-answers`
3. **Resolusi Konflik Timestamp (Last-Write-Wins):**
   * Backend NestJS membandingkan `client_updated_at`: hanya data dengan waktu klik terbaru yang disimpan, menjamin data tidak akan saling menimpa secara salah.
4. **Indikator Status Visual:**
   * Ikon Awan Hijau ($\checkmark$): *Tersinkronisasi penuh ke server.*
   * Ikon Awan Oranye ($\uparrow$): *Tersimpan di HP, proses sinkronisasi berjalan.*

---

*Catatan: Dokumen nomor 09 ini menjadi pedoman mutlak seluruh tim pengembang di masa depan agar penambahan fitur dan pembaruan visual Tailwind/shadcn/ui tetap sinkron 100% tanpa risiko data korup.*
