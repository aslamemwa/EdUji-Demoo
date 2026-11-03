# ST4-12 — AUDIT KESIAPAN & ANALISIS GAP PRA-KODING
## Web Portal Guru & Modul Penilaian (Fase 1 Verification)

> **Dokumen Identifikasi:** `docs/architecture/ST4_12_READINESS_AND_GAP_ANALYSIS.md`  
> **Status:** TERVERIFIKASI & MEMENUHI SYARAT (Kesiapan Masuk Fase 2 Coding)  
> **Tanggal:** 3 November 2026  
> **Cabang Git:** `stage4/st4-12-teacher-portal`  
> **Rujukan Utama:** [`ST4_12_API_CONTRACT.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_12_API_CONTRACT.md), [`ST4_12_PRE_CODING_HANDOFF.md`](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/docs/architecture/ST4_12_PRE_CODING_HANDOFF.md)

---

## 1. RINGKASAN EVALUASI KESIAPAN TEKNIS

Audit Fase 1 membuktikan bahwa seluruh prasyarat teknis, skema relasional database PostgreSQL 16, controller REST API backend, dan spesifikasi antarmuka web guru telah dianalisis secara menyeluruh. Seluruh informasi yang diperlukan telah dikristalkan ke dalam dokumen kontrak dan handoff teknis.

---

## 2. MATRIKS RESOLUSI GAP & KETERGANTUNGAN ST4-12

| No | Identifikasi Kebutuhan / Gap | Dampak Arsitektur | Status Awal | Resolusi Fase 1 & Rencana Eksekusi Fase 2 | Status Kesiapan |
|:---:|:---|:---|:---:|:---|:---:|
| 1 | **Media Storage Butir Soal (Selaras Batasan `D-37`)** | Guru membutuhkan lampiran gambar ilustrasi butir soal (W07) untuk mengisi `Question.attachment_ref`. | Entitas `FileAsset` ditunda per D-37. Belum ada helper upload multipart lokal. | Dispesifikasikan helper `MediaModule` (`POST /api/v1/media/upload`) dengan disk storage lokal `uploads/questions/` tanpa tabel `FileAsset`. | **TERRESOLUSI (AC-ST4-12-02)** |
| 2 | **Generator Ekspor Excel (`D-65`)** | Guru membutuhkan unduhan rekapitulasi nilai rapi (.xlsx). | Belum ada builder biner `exceljs`. | Dispesifikasikan `ExportModule` (`GET /api/v1/export/exams/:id/grades`) memformat 11 kolom data standar bersih. | **TERRESOLUSI (AC-ST4-12-06)** |
| 3 | **Read-Only Attempt Admin (`D-71`)** | Layar W13 Admin membutuhkan pemantauan tanpa hak penilaian. | Endpoint grading tertutup mutlak (`@Roles('TEACHER')`). | Dispesifikasikan endpoint read-only `GET /api/v1/exams/:id/monitoring` untuk peran `ADMIN` & `TEACHER`. | **TERRESOLUSI (AC-ST4-12-08)** |
| 4 | **Isolasi Lingkungan Portal Guru** | Menghindari benturan port dan dependensi dengan portal Admin. | Direktori `frontend/teacher` belum diinisialisasi. | Dibangun aplikasi terpisah `frontend/teacher` pada port `3002` (Admin `3001`, Backend `3000`). | **TERRESOLUSI** |
| 5 | **Kemandirian Koreksi Terlambat (`D-63`)** | Penilaian lembar jawaban `LATE` tidak lagi meminta izin ke Admin. | Menggantikan mekanisme lama `AnswerExceptionRequest`. | Input skor dan status koreksi esai terlambat dikendalikan 100% oleh diskresi Guru di W15. | **TERRESOLUSI (D-63)** |
| 6 | **Protokol Eksekusi Fase 2** | Menghindari pembacaan file atau branching di tengah coding. | Perlu pembekuan spesifikasi. | Seluruh tipe data, endpoint, layout, dan rute dibekukan di Fase 1. Fase 2 murni penulisan kode langsung. | **TERRESOLUSI** |

---

## 3. CHECKLIST KESIAPAN MEMASUKI FASE 2

- [x] **Branch Git Terisolasi:** Cabang `stage4/st4-12-teacher-portal` telah dibuat dan aktif.
- [x] **Kontrak API Definitif:** 40 endpoint (37 eksisting + 3 pelengkap) terdokumentasi lengkap di `ST4_12_API_CONTRACT.md`.
- [x] **Cetak Biru Handoff Frontend:** 12 rute halaman, arsitektur guard, dan komponen UI dibakukan di `ST4_12_PRE_CODING_HANDOFF.md`.
- [x] **Kepatuhan RBAC:** Hak akademik guru (D-50, D-63) dan pemisahan wewenang operasional (D-71) ditegakkan secara mutlak.
- [x] **Aturan Zero-Reading Fase 2:** Seluruh bahan referensi telah dibaca dan diteliti, siap untuk eksekusi penulisan kode langsung.

---
*Dokumen ini menutup Fase 1 ST4-12. Proyek dinyatakan siap memasuki Fase 2 (Implementasi Coding).*
