'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Bold, Italic, Underline, AlignLeft, AlignRight, Type } from 'lucide-react';
import { isArabicText } from '@/lib/arabic';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Tuliskan pertanyaan dengan kalimat yang jelas untuk siswa SD…',
  minHeight = '130px',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
  const [selectedFontSize, setSelectedFontSize] = useState<string>('16');
  const [hasArabic, setHasArabic] = useState<boolean>(false);
  const isInternalUpdate = useRef<boolean>(false);

  // Sync value from props to editorRef only when external change occurs
  useEffect(() => {
    if (editorRef.current && !isInternalUpdate.current) {
      if (editorRef.current.innerHTML !== (value || '')) {
        editorRef.current.innerHTML = value || '';
      }
      const textOnly = editorRef.current.textContent || '';
      const detectedArabic = isArabicText(textOnly);
      setHasArabic(detectedArabic);
      if (detectedArabic && direction === 'ltr') {
        setDirection('rtl');
        editorRef.current.dir = 'rtl';
        editorRef.current.style.textAlign = 'right';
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
    setHasArabic(detectedArabic);

    // Auto switch direction to RTL if first Arabic character detected
    if (detectedArabic && direction === 'ltr') {
      setDirection('rtl');
      editorRef.current.dir = 'rtl';
      editorRef.current.style.textAlign = 'right';
    }

    onChange(html);
  }, [direction, onChange]);

  // Execute standard formatting commands (bold, italic, underline)
  const execFormat = (command: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false);
    handleInput();
  };

  // Apply custom font size (px) to selected text range
  const applyFontSize = (sizePx: number) => {
    if (!editorRef.current) return;
    editorRef.current.focus();

    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) {
      alert('Pilih/blok kata atau kalimat terlebih dahulu untuk mengubah ukuran teks.');
      return;
    }

    const range = sel.getRangeAt(0);
    const span = document.createElement('span');
    span.style.fontSize = `${sizePx}px`;
    span.appendChild(range.extractContents());
    range.insertNode(span);

    // Select the newly wrapped span
    const newRange = document.createRange();
    newRange.selectNodeContents(span);
    sel.removeAllRanges();
    sel.addRange(newRange);

    setSelectedFontSize(String(sizePx));
    handleInput();
  };

  // Increase or decrease selection font size by step
  const adjustFontSize = (delta: number) => {
    const current = parseInt(selectedFontSize, 10) || 16;
    const nextSize = Math.max(10, Math.min(48, current + delta));
    applyFontSize(nextSize);
  };

  // Apply Arabic font styling (Sakkal Majalla or Amiri) to selection or container
  const applyArabicFont = (fontFamily: 'sakkal' | 'amiri' | 'default') => {
    if (!editorRef.current) return;
    editorRef.current.focus();

    const sel = window.getSelection();
    if (sel && sel.rangeCount && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const span = document.createElement('span');
      if (fontFamily === 'default') {
        span.style.fontFamily = 'inherit';
      } else if (fontFamily === 'sakkal') {
        span.style.fontFamily = "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif";
        span.style.fontSize = '20px';
        span.style.lineHeight = '1.85';
        span.setAttribute('dir', 'rtl');
      } else if (fontFamily === 'amiri') {
        span.style.fontFamily = "Amiri, 'Sakkal Majalla', 'Noto Naskh Arabic', serif";
        span.style.fontSize = '20px';
        span.style.lineHeight = '1.85';
        span.setAttribute('dir', 'rtl');
      }
      span.appendChild(range.extractContents());
      range.insertNode(span);

      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(newRange);
    } else {
      // Apply to entire editor container
      if (fontFamily === 'default') {
        editorRef.current.style.fontFamily = '';
      } else if (fontFamily === 'sakkal') {
        editorRef.current.style.fontFamily = "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif";
        editorRef.current.style.lineHeight = '1.85';
      } else if (fontFamily === 'amiri') {
        editorRef.current.style.fontFamily = "Amiri, 'Sakkal Majalla', 'Noto Naskh Arabic', serif";
        editorRef.current.style.lineHeight = '1.85';
      }
    }
    handleInput();
  };

  // Toggle writing direction LTR / RTL
  const toggleDirection = (dir: 'ltr' | 'rtl') => {
    setDirection(dir);
    if (!editorRef.current) return;
    editorRef.current.dir = dir;
    editorRef.current.style.textAlign = dir === 'rtl' ? 'right' : 'left';
    if (dir === 'rtl') {
      editorRef.current.style.fontFamily = "'Sakkal Majalla', Amiri, 'Noto Naskh Arabic', serif";
      editorRef.current.style.lineHeight = '1.85';
    } else {
      editorRef.current.style.fontFamily = '';
      editorRef.current.style.lineHeight = '1.6';
    }
    handleInput();
  };

  return (
    <div className="w-full border border-[#CBD5E1] rounded-[8px] bg-white overflow-hidden shadow-2xs focus-within:border-[#0D1526] focus-within:ring-2 focus-within:ring-[#0D1526]/10 transition-all">
      {/* Toolbar Atas Berorientasi Responsif */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 sm:p-2 bg-[#F8FAFC] border-b border-[#E2E8F0] select-none text-[12px] text-[#334155]">
        {/* Grup 1: Format Dasar (B, I, U) */}
        <div className="inline-flex items-center gap-0.5 bg-white border border-[#CBD5E1] rounded-[5px] p-0.5">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('bold');
            }}
            title="Tebalkan kata yang diblok (Ctrl+B)"
            aria-label="Tebal"
            className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded hover:bg-[#F1F5F9] text-[#0D1526] transition-colors"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('italic');
            }}
            title="Miringkan kata yang diblok (Ctrl+I)"
            aria-label="Miring"
            className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded hover:bg-[#F1F5F9] text-[#0D1526] transition-colors"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('underline');
            }}
            title="Garis bawahi kata yang diblok (Ctrl+U)"
            aria-label="Garis Bawah"
            className="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded hover:bg-[#F1F5F9] text-[#0D1526] transition-colors"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grup 2: Ukuran Font + A+ / A- */}
        <div className="inline-flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-[5px] px-1 py-0.5">
          <Type className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
          <select
            value={selectedFontSize}
            onChange={(e) => {
              const sz = parseInt(e.target.value, 10);
              applyFontSize(sz);
            }}
            onMouseDown={(e) => e.stopPropagation()}
            title="Ukuran font"
            aria-label="Ukuran Font"
            className="h-6 sm:h-7 bg-transparent text-[11.5px] font-medium text-[#0D1526] focus:outline-none cursor-pointer"
          >
            <option value="12">12 px</option>
            <option value="14">14 px</option>
            <option value="16">16 px (Normal)</option>
            <option value="18">18 px</option>
            <option value="20">20 px (Besar)</option>
            <option value="24">24 px (Judul)</option>
            <option value="28">28 px</option>
            <option value="32">32 px (Sangat Besar)</option>
          </select>
          <div className="w-[1px] h-4 bg-[#E2E8F0] mx-0.5" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              adjustFontSize(2);
            }}
            title="Perbesar font (A+)"
            className="h-6 sm:h-7 px-1.5 rounded hover:bg-[#F1F5F9] text-[11px] font-bold text-[#0D1526] transition-colors"
          >
            A+
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              adjustFontSize(-2);
            }}
            title="Perkecil font (A-)"
            className="h-6 sm:h-7 px-1.5 rounded hover:bg-[#F1F5F9] text-[11px] font-bold text-[#0D1526] transition-colors"
          >
            A-
          </button>
        </div>

        {/* Grup 3: Font Arab Khusus */}
        <div className="inline-flex items-center gap-1 bg-white border border-[#CBD5E1] rounded-[5px] p-0.5">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyArabicFont('sakkal');
            }}
            title="Font Sakkal Majalla"
            className="h-6 sm:h-7 px-2 rounded hover:bg-[#F1F5F9] text-[11px] sm:text-[11.5px] font-semibold text-[#0D1526] transition-colors"
          >
            Sakkal Majalla
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              applyArabicFont('amiri');
            }}
            title="Font Amiri"
            className="h-6 sm:h-7 px-2 rounded hover:bg-[#F1F5F9] text-[11px] sm:text-[11.5px] font-semibold text-[#0D1526] transition-colors"
          >
            Amiri
          </button>
        </div>

        {/* Grup 4: Arah LTR / RTL */}
        <div className="inline-flex items-center gap-0.5 bg-white border border-[#CBD5E1] rounded-[5px] p-0.5">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleDirection('ltr');
            }}
            title="Rata Kiri (LTR)"
            aria-label="Arah LTR"
            className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded transition-colors ${
              direction === 'ltr'
                ? 'bg-[#E2E8F0] text-[#0D1526] font-bold'
                : 'text-[#64748B] hover:bg-[#F1F5F9]'
            }`}
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              toggleDirection('rtl');
            }}
            title="Rata Kanan (RTL)"
            aria-label="Arah RTL"
            className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded transition-colors ${
              direction === 'rtl'
                ? 'bg-[#E2E8F0] text-[#0D1526] font-bold'
                : 'text-[#64748B] hover:bg-[#F1F5F9]'
            }`}
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Indikator Aksara Arab Terdeteksi */}
        {hasArabic && (
          <span className="ml-auto px-2 py-0.5 rounded text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]">
            Arab Terdeteksi (RTL)
          </span>
        )}
      </div>

      {/* Area Mengetik (contentEditable) */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        style={{
          minHeight,
          lineHeight: direction === 'rtl' ? '1.85' : '1.6',
        }}
        className={`p-3 text-[14px] text-[#0D1526] outline-none transition-all ${
          direction === 'rtl' ? 'text-right font-serif' : 'text-left font-sans'
        }`}
        data-placeholder={placeholder}
      />
    </div>
  );
}
