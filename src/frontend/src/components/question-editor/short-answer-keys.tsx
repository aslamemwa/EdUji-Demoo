'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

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
        <label className="f m-0" htmlFor="qjs">
          Jawaban singkat yang diterima (D-64)
        </label>
        <span className="meta">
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
                id={isPrimary ? 'qjs' : undefined}
                type="text"
                value={keyVal}
                onChange={(e) => handleKeyChange(idx, e.target.value)}
                placeholder={isPrimary ? 'Ketik jawaban baku utama...' : 'Ketik variasi penulisan alternatif...'}
                className="flex-1 px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px] focus:outline-none focus:border-[#0D1526] font-medium"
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
        className="btn ghost text-[12.5px] h-[32px]"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>+ Tambah variasi</span>
      </button>

      {/* Catatan Terbuka / Regulasi D-64 */}
      <div className="open">
        <b className="t">TERBUKA / BASELINE · D-64</b>
        Penilaian otomatis menggunakan normalisasi <em>trim + case-insensitive</em> dengan tanda baca dipertahankan. Guru dapat memasukkan beberapa alternatif jawaban benar (D-64). Jawaban yang tidak cocok masuk ke antrean pemeriksaan guru.
      </div>
    </div>
  );
}
