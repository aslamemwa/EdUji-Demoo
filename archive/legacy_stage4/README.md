# ARSIP DIBEKUKAN: IMPLEMENTASI STAGE 4 LAMA (ST4-01 S/D ST4-13)

**Tanggal Pembekuan:** 5 November 2026  
**Status:** DIBEKUKAN & DIARSIPKAN SECARA PERMANEN (FROZEN / READ-ONLY)  
**Git Tag Referensi:** `archive/legacy-stage4-st4-13`  
**Alasan Pembekuan:**
1. **Styling Drift:** Frontend lama dibangun dengan utility class Tailwind bebas tanpa mengimpor dan menyelaraskan CSS/HTML resmi Stage 3 Prototype (`tokens.css` dan `web.css`), sehingga tampilan visual melenceng dari desain yang sudah disetujui.
2. **Ketiadaan Kontrak Data Terpadu (MTADP):** Pengerjaan sebelumnya melompat langsung ke koding tanpa mengunci Canonical Glossary, kontrak REST API, dan matriks keterlacakan (*Master Traceability Matrix*).
3. **Pemisahan Frontend Ganda:** Sebelumnya frontend dipecah menjadi dua aplikasi terpisah (`frontend/admin` dan `frontend/teacher`), yang bertentangan dengan keputusan arsitektur hosting terpadu (*Unified Portal* pada domain/port tunggal `/login`).

---

## DAFTAR MODUL YANG DIARSIPKAN

Berkas-berkas di bawah ini disimpan murni untuk **rujukan historis** dan **tidak boleh lagi digunakan dalam proses produksi maupun diimpor ke kodingan baru**:

1. `frontend/admin/` & `frontend/teacher/`  
   Implementasi frontend lama yang mengalami styling drift dan inkonsistensi layout.
2. `backend/`  
   Implementasi backend NestJS lama sebelum adanya Canonical Glossary baku dan skema DDL 18 tabel final.
3. `android/`  
   Implementasi awal aplikasi Android siswa sebelum standarisasi Kiosk Lock-Task Mode dan skema Room DB `local_answers`.
4. `database/`  
   Skrip migrasi dan skema awal sebelum konsolidasi 18 tabel DDL resmi MTADP.
5. `FRONTEND_ALIGNMENT_LOG.md`  
   Catatan penyelarasan frontend lama.

---

## PROSEDUR REKONSTRUKSI BARU

Rekonstruksi sistem dimulai kembali dari:
1. **Prototype Stage 3** ([prototype/web/index.html](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/prototype/web/index.html)) sebagai **Golden Visual Source**.
2. **MTADP** ([Persiapan Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md](file:///c:/Users/Aslam%20Azlan/OneDrive/Documents/Proyek/Aplikasi/EduExamm/Persiapan%20Pengulangan/MASTER_TECHNICAL_ARCHITECTURE_AND_DELIVERY_PLAN.md)) sebagai **Single Source of Technical Truth**.
3. **Stage 4 Baru (Frontend Implementation):** Membangun satu aplikasi Next.js 14 terpadu yang 100% mereplikasi HTML/CSS Stage 3 dan dihubungkan ke Mock Data Provider sebelum masuk ke Backend (Stage 5).
