-- Migrasi Penambahan Metadata Tampilan Gambar Soal & Media Opsi Jawaban (Canva-like Resizer)
-- Sesuai Rencana Teknis: RENCANA_FITUR_GAMBAR_INTERAKTIF_CANVA_DAN_OPSI_SOAL.md

-- 1. Penambahan metadata display pada tabel questions
ALTER TABLE questions 
ADD COLUMN IF NOT EXISTS attachment_width_pct SMALLINT DEFAULT 100,
ADD COLUMN IF NOT EXISTS attachment_align VARCHAR(10) DEFAULT 'center';

-- 2. Penambahan media gambar dan metadata display pada tabel question_options
ALTER TABLE question_options 
ADD COLUMN IF NOT EXISTS image_url VARCHAR(255) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS image_width_pct SMALLINT DEFAULT 100,
ADD COLUMN IF NOT EXISTS image_align VARCHAR(10) DEFAULT 'center';

-- 3. Izinkan opsi murni gambar (content nullable atau kosong)
ALTER TABLE question_options 
ALTER COLUMN content DROP NOT NULL;
