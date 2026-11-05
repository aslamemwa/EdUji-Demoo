'use client';

import React, { useRef } from 'react';
import { QuestionItem, QuestionType, QUESTION_TYPE_LABELS, SUBJECT_OPTIONS } from '@/types/question';
import { ShortAnswerKeys } from './short-answer-keys';
import { isArabicText } from '@/lib/arabic';
import { Image as ImageIcon, Trash2, Plus, AlertCircle, Sparkles } from 'lucide-react';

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
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    // Validasi ganda ukuran 5 MB (D-72, D-37)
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
    <div className="bg-white border border-[#E3E8F0] rounded-[10px] p-5 shadow-xs space-y-5">
      {/* 1. Pemilihan Tipe Soal */}
      <div className="pb-4 border-b border-[#E3E8F0]">
        <label className="text-[13px] font-bold text-[#0D1526] block mb-2">
          Tipe Butir Soal:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((t) => {
            const isSelected = currentType === t;
            return (
              <label
                key={t}
                className={`flex items-center gap-2 p-2.5 rounded-[6px] border cursor-pointer transition-all select-none ${
                  isSelected
                    ? 'border-[#0D1526] bg-[#0D1526] text-white font-semibold shadow-xs'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <input
                  type="radio"
                  name="qtype"
                  value={t}
                  checked={isSelected}
                  onChange={() => handleTypeChange(t)}
                  className="sr-only"
                />
                <span
                  className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-white bg-white' : 'border-[#94A3B8]'
                  }`}
                >
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#0D1526]" />}
                </span>
                <span className="text-[12.5px] leading-tight">{QUESTION_TYPE_LABELS[t]}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Metadata: Mata Pelajaran, Bobot Poin & Wajib Diisi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#E3E8F0]">
        <div>
          <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
            Mata Pelajaran
          </label>
          <select
            value={question.subject || 'Matematika'}
            onChange={(e) => onChange({ ...question, subject: e.target.value })}
            className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] bg-white font-medium"
          >
            {SUBJECT_OPTIONS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[12.5px] font-semibold text-[#0D1526] block mb-1">
            Bobot Nilai (Poin)
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={question.points ?? 5}
            onChange={(e) => onChange({ ...question, points: Math.max(1, parseInt(e.target.value) || 1) })}
            className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] font-mono font-bold"
          />
        </div>

        <div className="flex items-end pb-1.5">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] text-[#334155] font-medium">
            <input
              type="checkbox"
              checked={question.required !== false}
              onChange={(e) => onChange({ ...question, required: e.target.checked })}
              className="w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526] focus:ring-[#0D1526]"
            />
            <span>Wajib diisi siswa</span>
          </label>
        </div>
      </div>

      {/* 3. Teks Pertanyaan */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[13px] font-semibold text-[#0D1526]">
            Teks Pertanyaan Soal
          </label>
          {isArabic && (
            <span className="text-[11.5px] font-semibold text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
              Aksara Arab Terdeteksi (Mode RTL Aktif)
            </span>
          )}
        </div>

        <textarea
          rows={3}
          dir={isArabic ? 'rtl' : 'ltr'}
          value={question.text || ''}
          onChange={(e) => onChange({ ...question, text: e.target.value })}
          placeholder="Tuliskan pertanyaan dengan kalimat yang jelas untuk siswa tingkat sekolah dasar..."
          className={`w-full p-3 text-[14px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] focus:ring-1 focus:ring-[#0D1526] ${
            isArabic ? 'font-serif text-[17px] leading-[30px]' : ''
          }`}
        />
      </div>

      {/* 4. Lampiran Gambar (Batas 5 MB lokal D-72) */}
      <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[12.5px] font-semibold text-[#0D1526] flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-[#64748B]" />
            <span>Lampiran Gambar Soal (Opsional · Maks 5 MB)</span>
          </label>
          <span className="text-[11px] text-[#64748B]">Baseline D-72 / D-37</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleImageUpload}
          className="hidden"
        />

        {question.attachmentRef ? (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.attachmentRef}
              alt="Lampiran"
              className="w-16 h-16 object-cover rounded border border-[#CBD5E1]"
            />
            <div className="flex-1 text-[12px] text-[#475569]">
              <span className="font-semibold text-[#0D1526]">Gambar berhasil diunggah</span>
              <p className="text-[11.5px] text-[#64748B]">Disimpan lokal pada storage server (database hanya menyimpan referensi).</p>
            </div>
            <button
              type="button"
              onClick={handleRemoveImage}
              className="px-2.5 py-1.5 text-[12px] text-[#DC2626] border border-[#FCA5A5] rounded-[4px] hover:bg-[#FEF2F2] transition-colors"
            >
              Hapus Gambar
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#64748B]" />
              <span>Pilih Berkas Gambar...</span>
            </button>
            <span className="text-[11.5px] text-[#64748B]">PNG, JPG, WebP (maksimal 5 MB)</span>
          </div>
        )}
      </div>

      {/* 5. Kontrol Jawaban Dinamis Sesuai Tipe */}
      <div className="pt-2">
        {/* TIPE PILIHAN GANDA */}
        {currentType === 'pg' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-semibold text-[#0D1526]">
                Pilihan Jawaban (Tandai satu lingkaran sebagai kunci jawaban):
              </label>
              <span className="text-[11.5px] text-[#64748B]">
                {(question.options || []).length} pilihan
              </span>
            </div>

            <div className="space-y-2.5">
              {(question.options || ['', '', '', '']).map((opt, i) => {
                const isKey = question.correctOptionIndex === i;
                const optIsArabic = isArabicText(opt);
                return (
                  <div key={i} className="flex items-center gap-2.5">
                    <label
                      title={`Tandai ${optLetters[i]} sebagai kunci jawaban`}
                      className="cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="pg_key"
                        checked={isKey}
                        onChange={() => onChange({ ...question, correctOptionIndex: i })}
                        className="sr-only"
                      />
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                          isKey
                            ? 'border-[#15803D] bg-[#15803D] text-white font-bold'
                            : 'border-[#CBD5E1] bg-white text-[#64748B] hover:border-[#0D1526]'
                        }`}
                      >
                        {isKey ? '✓' : optLetters[i]}
                      </span>
                    </label>

                    <input
                      type="text"
                      dir={optIsArabic ? 'rtl' : 'ltr'}
                      value={opt}
                      onChange={(e) => handleOptionChange(i, e.target.value)}
                      placeholder={`Teks pilihan jawaban ${optLetters[i]}...`}
                      className={`flex-1 px-3 py-1.5 text-[13px] border rounded-[6px] focus:outline-none ${
                        isKey
                          ? 'border-[#15803D] bg-[#F0FDF4]/40 font-medium'
                          : 'border-[#CBD5E1] bg-white'
                      } ${optIsArabic ? 'font-serif text-[15px]' : ''}`}
                    />

                    {(question.options || []).length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(i)}
                        className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded transition-colors"
                        title={`Hapus pilihan ${optLetters[i]}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {(question.options || []).length < 5 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Tambah Pilihan ({optLetters[(question.options || []).length]})</span>
              </button>
            )}
          </div>
        )}

        {/* TIPE BENAR / SALAH */}
        {currentType === 'bs' && (
          <div className="space-y-2">
            <label className="text-[13px] font-semibold text-[#0D1526] block">
              Kunci Jawaban Benar / Salah:
            </label>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="radio"
                  name="bs_key"
                  checked={question.correctBool === true}
                  onChange={() => onChange({ ...question, correctBool: true })}
                  className="w-4 h-4 text-[#15803D] focus:ring-[#15803D]"
                />
                <span className="text-[13.5px] font-semibold text-[#0D1526]">Benar</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="radio"
                  name="bs_key"
                  checked={question.correctBool === false}
                  onChange={() => onChange({ ...question, correctBool: false })}
                  className="w-4 h-4 text-[#15803D] focus:ring-[#15803D]"
                />
                <span className="text-[13.5px] font-semibold text-[#0D1526]">Salah</span>
              </label>
            </div>
          </div>
        )}

        {/* TIPE JAWABAN SINGKAT / ISIAN */}
        {currentType === 'js' && (
          <ShortAnswerKeys
            keys={question.keys || ['']}
            onChange={(newKeys) => onChange({ ...question, keys: newKeys })}
          />
        )}

        {/* TIPE ESAI */}
        {currentType === 'es' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-semibold text-[#0D1526] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#B45309]" />
                <span>Pedoman Penilaian Esai / Rubrik (Opsional · Khusus Guru):</span>
              </label>
              <span className="text-[11px] text-[#64748B]">D-16 Koreksi Manual</span>
            </div>
            <textarea
              rows={3}
              value={question.rubric || ''}
              onChange={(e) => onChange({ ...question, rubric: e.target.value })}
              placeholder="Tuliskan pokok-pokok jawaban yang diharapkan atau rubrik penskoran untuk mempermudah pemeriksaan guru..."
              className="w-full p-3 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] focus:ring-1 focus:ring-[#0D1526]"
            />
            <p className="text-[12px] text-[#64748B]">
              Jawaban esai diperiksa 100% secara manual oleh Guru tanpa penilaian otomatis atau AI (Baseline D-16).
            </p>
          </div>
        )}
      </div>

      {/* 6. Tombol Aksi Bawah */}
      <div className="pt-4 border-t border-[#E3E8F0] flex items-center justify-between">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
        >
          Batal
        </button>

        <button
          type="button"
          onClick={onSubmit}
          className="px-5 py-2 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B] transition-colors shadow-xs"
        >
          {isEdit ? 'Perbarui Soal' : 'Simpan ke Bank Soal'}
        </button>
      </div>
    </div>
  );
}
