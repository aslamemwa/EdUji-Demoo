'use client';

import React, { useRef, useState } from 'react';
import { QuestionItem, QuestionType, SUBJECT_OPTIONS } from '@/types/question';
import { ShortAnswerKeys } from './short-answer-keys';
import { QuestionPreviewModal } from './question-preview-modal';
import { isArabicText } from '@/lib/arabic';
import { Image as ImageIcon, Trash2, Plus, Eye } from 'lucide-react';

interface QuestionFormProps {
  question: Partial<QuestionItem>;
  onChange: (updated: Partial<QuestionItem>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isEdit?: boolean;
}

export function QuestionForm({
  question,
  onChange,
  onSubmit,
  onCancel,
  isEdit = false,
}: QuestionFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const currentType = question.type || 'pg';
  const isArabic = isArabicText(question.text || '');
  const optLetters = ['A', 'B', 'C', 'D', 'E'];

  const handleTypeChange = (newType: QuestionType) => {
    const updated: Partial<QuestionItem> = {
      ...question,
      type: newType,
      points: newType === 'es' ? 10 : (question.points || 5),
    };

    if (newType === 'pg' && (!question.options || question.options.length < 2)) {
      updated.options = ['', '', '', ''];
      updated.correctOptionIndex = 0;
    } else if (newType === 'bs' && question.correctBool === undefined) {
      updated.correctBool = true;
    } else if (newType === 'js' && (!question.keys || question.keys.length === 0)) {
      updated.keys = [''];
    }

    onChange(updated);
  };

  const handleOptionChange = (idx: number, val: string) => {
    const opts = [...(question.options || ['', '', '', ''])];
    opts[idx] = val;
    onChange({ ...question, options: opts });
  };

  const handleAddOption = () => {
    const opts = [...(question.options || [])];
    if (opts.length < 5) {
      opts.push('');
      onChange({ ...question, options: opts });
    }
  };

  const handleRemoveOption = (idx: number) => {
    const opts = [...(question.options || [])];
    if (opts.length <= 2) return;
    opts.splice(idx, 1);

    let key = question.correctOptionIndex ?? 0;
    if (key === idx) {
      key = 0;
    } else if (key > idx) {
      key -= 1;
    }

    onChange({ ...question, options: opts, correctOptionIndex: key });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    // Validasi ukuran berkas 5 MB (Baseline D-72)
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran berkas melebihi batas 5 MB (Baseline D-72). Silakan gunakan gambar yang lebih kecil.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      onChange({ ...question, attachmentRef: event.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    onChange({ ...question, attachmentRef: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white border border-[#E3E8F0] rounded-[10px] shadow-xs p-5 space-y-5">
      {/* 1. Baris Pemilihan Tipe Soal (Radio Group W07) */}
      <div className="pb-3 border-b border-[#E3E8F0]">
        <label className="f" style={{ marginTop: 0 }}>
          Tipe Soal
        </label>
        <div className="flex flex-wrap items-center gap-6 pt-1">
          {[
            { id: 'pg', label: 'Pilihan Ganda' },
            { id: 'bs', label: 'Benar/Salah' },
            { id: 'js', label: 'Jawaban Singkat' },
            { id: 'es', label: 'Esai' },
          ].map((t) => (
            <label
              key={t.id}
              className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] font-medium text-[#0D1526]"
            >
              <input
                type="radio"
                name="questionType"
                value={t.id}
                checked={currentType === t.id}
                onChange={() => handleTypeChange(t.id as QuestionType)}
                className="w-4 h-4 text-[#0D1526] accent-[#0D1526] focus:ring-0"
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 2. Baris Metadata: Mata Pelajaran, Bobot Nilai, Wajib Diisi */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] max-w-xs">
          <label className="f" htmlFor="qsubj" style={{ marginTop: 0 }}>
            Mata Pelajaran (Kanonis)
          </label>
          <select
            id="qsubj"
            value={question.subject || 'Matematika'}
            onChange={(e) => onChange({ ...question, subject: e.target.value })}
            className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] bg-white focus:outline-none focus:border-[#0D1526] font-medium"
          >
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="w-28">
          <label className="f" htmlFor="qw" style={{ marginTop: 0 }}>
            Poin
          </label>
          <input
            id="qw"
            type="number"
            min={1}
            max={100}
            value={question.points ?? 5}
            onChange={(e) => onChange({ ...question, points: Math.max(1, parseInt(e.target.value) || 1) })}
            className="w-full px-3 py-1.5 border border-[#CBD5E1] rounded-[6px] text-[13px] font-mono focus:outline-none focus:border-[#0D1526]"
          />
        </div>

        <div className="pt-5">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] font-medium text-[#334155]">
            <input
              type="checkbox"
              checked={question.required !== false}
              onChange={(e) => onChange({ ...question, required: e.target.checked })}
              className="w-4 h-4 rounded text-[#0D1526] accent-[#0D1526]"
            />
            <span>Wajib diisi siswa</span>
          </label>
        </div>
      </div>

      {/* 3. Teks Pertanyaan (dengan auto-detect RTL Arab) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="f m-0" htmlFor="qtext">
            Teks Pertanyaan
          </label>
          {isArabic && (
            <span className="text-[11.5px] font-semibold text-[#15803D]">
              Aksara Arab Terdeteksi (RTL)
            </span>
          )}
        </div>
        <textarea
          id="qtext"
          rows={3}
          dir={isArabic ? 'rtl' : 'ltr'}
          value={question.text || ''}
          onChange={(e) => onChange({ ...question, text: e.target.value })}
          placeholder="Tuliskan pertanyaan dengan kalimat yang jelas untuk siswa SD…"
          className={`w-full p-3 text-[13.5px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] ${
            isArabic ? 'font-serif text-[16px] leading-[28px]' : ''
          }`}
          required
        />
      </div>

      {/* 4. Lampiran Gambar (D-18 / D-72) */}
      <div className="space-y-2">
        <label className="f m-0">
          Lampiran Gambar Stimulus (Opsional)
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            id="qImgFile"
          />
          <label
            htmlFor="qImgFile"
            className="btn ghost text-[12.5px] h-[32px] cursor-pointer inline-flex items-center gap-1.5"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Pilih Berkas…</span>
          </label>

          <button
            type="button"
            onClick={() => setUploadError('Gambar belum terunggah. Periksa koneksi jaringan lalu coba lagi. (simulasi)')}
            className="btn ghost text-[12.5px] h-[32px]"
          >
            Simulasi gagal unggah
          </button>

          {question.attachmentRef && (
            <button
              type="button"
              onClick={handleRemoveImage}
              className="btn ghost text-[12.5px] h-[32px] text-[#B91C1C] inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Gambar</span>
            </button>
          )}

          <span className="meta">
            Maks. 5 MB (D-72). Disimpan di media storage; database hanya menyimpan referensi (D-18).
          </span>
        </div>

        {uploadError && (
          <div className="err text-[12.5px] text-[#B91C1C] font-medium pt-1" role="alert">
            {uploadError}
          </div>
        )}

        {question.attachmentRef && (
          <div className="p-2 border border-[#CBD5E1] rounded-[6px] bg-[#F8FAFC] max-w-xs mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.attachmentRef}
              alt="Lampiran Soal"
              className="max-h-36 w-full object-contain rounded"
            />
          </div>
        )}
      </div>

      {/* 5. Bagian Spesifik Sesuai Tipe Soal */}
      <div className="pt-2 border-t border-[#F1F5F9]">
        {/* PILIHAN GANDA (pg) */}
        {currentType === 'pg' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="f m-0">
                Pilihan Jawaban (Tandai satu kunci jawaban yang benar)
              </label>
              {(question.options || []).length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="btn ghost text-[12px] h-[28px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Opsi ({optLetters[(question.options || []).length]})</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {(question.options || ['', '', '', '']).map((opt, idx) => {
                const letter = optLetters[idx];
                const isKey = question.correctOptionIndex === idx;
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <label
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border cursor-pointer select-none font-mono text-[12.5px] font-bold ${
                        isKey
                          ? 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]'
                          : 'bg-[#F8FAFC] text-[#64748B] border-[#CBD5E1]'
                      }`}
                      title={`Tandai ${letter} sebagai kunci jawaban`}
                    >
                      <input
                        type="radio"
                        name="correctKey"
                        checked={isKey}
                        onChange={() => onChange({ ...question, correctOptionIndex: idx })}
                        className="w-3.5 h-3.5 text-[#15803D] accent-[#15803D]"
                      />
                      <span>{letter}</span>
                    </label>

                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Teks pilihan ${letter}…`}
                      className="flex-1 px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
                    />

                    {(question.options || []).length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(idx)}
                        className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded"
                        title="Hapus pilihan ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BENAR / SALAH (bs) */}
        {currentType === 'bs' && (
          <div className="space-y-2">
            <label className="f m-0">
              Kunci Jawaban Benar / Salah
            </label>
            <div className="flex items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] font-semibold text-[#0D1526]">
                <input
                  type="radio"
                  name="bs_correct"
                  checked={question.correctBool === true}
                  onChange={() => onChange({ ...question, correctBool: true })}
                  className="w-4 h-4 text-[#0D1526] accent-[#0D1526]"
                />
                <span>Benar</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13.5px] font-semibold text-[#0D1526]">
                <input
                  type="radio"
                  name="bs_correct"
                  checked={question.correctBool === false}
                  onChange={() => onChange({ ...question, correctBool: false })}
                  className="w-4 h-4 text-[#0D1526] accent-[#0D1526]"
                />
                <span>Salah</span>
              </label>
            </div>
          </div>
        )}

        {/* JAWABAN SINGKAT (js) */}
        {currentType === 'js' && (
          <ShortAnswerKeys
            keys={question.keys || ['']}
            onChange={(newKeys) => onChange({ ...question, keys: newKeys })}
          />
        )}

        {/* ESAI (es) */}
        {currentType === 'es' && (
          <div className="space-y-2">
            <label className="f m-0" htmlFor="qrubric">
              Pedoman Penilaian Esai (Opsional · Khusus Guru)
            </label>
            <textarea
              id="qrubric"
              rows={2}
              value={question.rubric || ''}
              onChange={(e) => onChange({ ...question, rubric: e.target.value })}
              placeholder="Pokok jawaban yang diharapkan atau rubrik penskoran…"
              className="w-full p-2.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526]"
            />
            <p className="meta">
              Jawaban esai diperiksa manual oleh Guru tanpa penilaian AI (D-16).
            </p>
          </div>
        )}
      </div>

      {/* 6. Catatan Keamanan Server */}
      <p className="meta pt-2 border-t border-[#F1F5F9]">
        Kunci jawaban dilindungi di server dan tidak pernah dikirim ke aplikasi Android siswa.
      </p>

      {/* 7. Tombol Aksi Bawah */}
      <div className="pt-3 border-t border-[#E3E8F0] flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="btn"
        >
          Batal
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="btn ghost inline-flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Pratinjau</span>
          </button>

          <button
            type="button"
            onClick={onSubmit}
            className="btn primary"
          >
            {isEdit ? 'Simpan Perubahan Soal' : 'Simpan Soal'}
          </button>
        </div>
      </div>

      {/* Modal Pratinjau W08 */}
      <QuestionPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        question={question}
      />
    </div>
  );
}
