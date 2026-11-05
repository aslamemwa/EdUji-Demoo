'use client';

import React from 'react';
import { Plus, Trash2, Info } from 'lucide-react';

interface ShortAnswerKeysProps {
  keys: string[];
  onChange: (keys: string[]) => void;
}

export function ShortAnswerKeys({ keys, onChange }: ShortAnswerKeysProps) {
  const currentKeys = keys && keys.length > 0 ? keys : [''];

  const handleKeyChange = (index: number, value: string) => {
    const updated = [...currentKeys];
    updated[index] = value;
    onChange(updated);
  };

  const handleAddKey = () => {
    onChange([...currentKeys, '']);
  };

  const handleRemoveKey = (index: number) => {
    if (currentKeys.length <= 1) return;
    const updated = currentKeys.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-[13px] font-semibold text-[#0D1526]">
          Kunci Jawaban &amp; Alternatif yang Diterima (D-64)
        </label>
        <span className="text-[11.5px] text-[#64748B]">
          {currentKeys.length} variasi kunci
        </span>
      </div>

      <div className="space-y-2">
        {currentKeys.map((keyVal, idx) => {
          const isPrimary = idx === 0;
          return (
            <div key={idx} className="flex items-center gap-2">
              <span
                className={`text-[11.5px] font-semibold px-2.5 py-1.5 rounded-[4px] border shrink-0 text-center min-w-[96px] ${
                  isPrimary
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
                }`}
              >
                {isPrimary ? 'Kunci Utama' : `Alternatif ${idx}`}
              </span>

              <input
                type="text"
                value={keyVal}
                onChange={(e) => handleKeyChange(idx, e.target.value)}
                placeholder={isPrimary ? 'Ketik jawaban baku utama...' : 'Ketik variasi penulisan alternatif...'}
                className="flex-1 px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] focus:ring-1 focus:ring-[#0D1526] font-medium"
              />

              {!isPrimary && (
                <button
                  type="button"
                  onClick={() => handleRemoveKey(idx)}
                  className="p-1.5 rounded-[4px] text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                  title="Hapus variasi kunci ini"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleAddKey}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[12.5px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
      >
        <Plus className="w-3.5 h-3.5 text-[#64748B]" />
        <span>+ Tambah Alternatif Jawaban</span>
      </button>

      <div className="p-3 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-[12px] text-[#475569] flex items-start gap-2">
        <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#0D1526]">Aturan Penilaian Otomatis (D-64):</span>
          <p className="mt-0.5 text-[#64748B]">
            Sistem membandingkan huruf kecil/besar tanpa spasi awal/akhir (<em>trim + case-insensitive</em>). Tanda baca dipertahankan. Jika jawaban siswa cocok dengan salah satu alternatif di atas, otomatis dinilai penuh. Jika tidak cocok, lembar masuk ke antrean verifikasi manual guru.
          </p>
        </div>
      </div>
    </div>
  );
}
