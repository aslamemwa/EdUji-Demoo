'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignRight, Type } from 'lucide-react';
import { isArabicText } from '@/lib/arabic';

interface RichOptionInputProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  isCorrect?: boolean;
}

export function RichOptionInput({
  value,
  onChange,
  placeholder = 'Teks pilihan jawaban...',
  className = '',
  isCorrect = false,
}: RichOptionInputProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const isInternalUpdate = useRef<boolean>(false);

  useEffect(() => {
    if (editorRef.current && !isInternalUpdate.current) {
      if (editorRef.current.innerHTML !== (value || '')) {
        editorRef.current.innerHTML = value || '';
      }
      const textOnly = editorRef.current.textContent || '';
      const detectedArabic = isArabicText(textOnly);
      if (detectedArabic && direction === 'ltr') {
        setDirection('rtl');
        editorRef.current.dir = 'rtl';
      }
    }
    isInternalUpdate.current = false;
  }, [value, direction]);

  const handleInput = useCallback(() => {
    if (!editorRef.current) return;
    isInternalUpdate.current = true;
    const html = editorRef.current.innerHTML;
    const textOnly = editorRef.current.textContent || '';
    const detectedArabic = isArabicText(textOnly);

    if (detectedArabic && direction === 'ltr') {
      setDirection('rtl');
      editorRef.current.dir = 'rtl';
    }

    onChange(html);
  }, [direction, onChange]);

  const execFormat = (command: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false);
    handleInput();
  };

  const applyFontSize = (sizePx: number) => {
    if (!editorRef.current) return;
    editorRef.current.focus();

    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) {
      alert('Pilih/blok kata terlebih dahulu untuk mengubah ukuran teks.');
      return;
    }

    const range = sel.getRangeAt(0);
    const span = document.createElement('span');
    span.style.fontSize = `${sizePx}px`;
    span.appendChild(range.extractContents());
    range.insertNode(span);

    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    sel.removeAllRanges();
    sel.addRange(newRange);

    handleInput();
  };

  const toggleDirection = () => {
    const nextDir = direction === 'ltr' ? 'rtl' : 'ltr';
    setDirection(nextDir);
    if (editorRef.current) {
      editorRef.current.dir = nextDir;
      editorRef.current.style.textAlign = nextDir === 'rtl' ? 'right' : 'left';
      if (nextDir === 'rtl') {
        editorRef.current.style.fontFamily = "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif";
        editorRef.current.style.fontSize = '17px';
      } else {
        editorRef.current.style.fontFamily = 'inherit';
        editorRef.current.style.fontSize = '13.5px';
      }
    }
    handleInput();
  };

  return (
    <div className={`relative flex-1 group ${className}`}>
      {/* Mini Format Toolbar - Muncul saat focus atau hover */}
      <div
        className={`absolute -top-7 right-0 z-20 flex items-center gap-0.5 bg-white border border-[#CBD5E1] rounded-[4px] px-1 py-0.5 shadow-sm transition-opacity ${
          isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto'
        }`}
      >
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); execFormat('bold'); }}
          className="p-1 rounded hover:bg-[#F1F5F9] text-[#334155] font-bold text-[11px]"
          title="Tebalkan kata terpilih (Ctrl+B)"
        >
          <Bold className="w-3 h-3" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); execFormat('italic'); }}
          className="p-1 rounded hover:bg-[#F1F5F9] text-[#334155] italic text-[11px]"
          title="Miringkan kata terpilih (Ctrl+I)"
        >
          <Italic className="w-3 h-3" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); execFormat('underline'); }}
          className="p-1 rounded hover:bg-[#F1F5F9] text-[#334155] text-[11px]"
          title="Garis bawahi kata terpilih (Ctrl+U)"
        >
          <Underline className="w-3 h-3" />
        </button>

        <span className="w-px h-3 bg-[#E2E8F0] mx-0.5" />

        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFontSize(18); }}
          className="px-1 py-0.5 rounded hover:bg-[#F1F5F9] text-[#334155] font-semibold text-[10px]"
          title="Perbesar kata terpilih (18px)"
        >
          A+
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFontSize(12); }}
          className="px-1 py-0.5 rounded hover:bg-[#F1F5F9] text-[#334155] text-[10px]"
          title="Perkecil kata terpilih (12px)"
        >
          A-
        </button>

        <span className="w-px h-3 bg-[#E2E8F0] mx-0.5" />

        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); toggleDirection(); }}
          className={`p-1 rounded hover:bg-[#F1F5F9] text-[#334155] ${direction === 'rtl' ? 'bg-[#EEF2FF] text-[#4F46E5]' : ''}`}
          title={direction === 'ltr' ? 'Ganti ke teks Arab Rata Kanan (RTL)' : 'Ganti ke teks Rata Kiri (LTR)'}
        >
          {direction === 'ltr' ? <AlignRight className="w-3 h-3" /> : <AlignLeft className="w-3 h-3" />}
        </button>
      </div>

      {/* ContentEditable Option Input */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        dir={direction}
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          handleInput();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault(); // Jangan izinkan baris baru di opsi jawaban
          }
        }}
        data-placeholder={placeholder}
        className={`w-full min-h-[34px] px-2.5 py-1.5 text-[13px] border rounded-[4px] focus:outline-none focus:border-[#0D1526] transition-colors empty:before:content-[attr(data-placeholder)] empty:before:text-[#94A3B8] empty:before:pointer-events-none ${
          isCorrect
            ? 'border-[#86EFAC] bg-[#F0FDF4] font-medium'
            : 'border-[#CBD5E1] bg-white'
        } ${direction === 'rtl' ? 'font-arabic text-right text-[16px] leading-relaxed' : 'text-left'}`}
      />
    </div>
  );
}
