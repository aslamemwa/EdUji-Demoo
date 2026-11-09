'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Trash2,
  Upload,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';

export type ImageAlignment = 'left' | 'center' | 'right';

export interface CanvaImageResizerProps {
  src: string;
  alt?: string;
  widthPct?: number; // 15..100
  align?: ImageAlignment;
  mode?: 'interactive' | 'readonly';
  targetType?: 'stem' | 'option';
  onChangeWidthPct?: (widthPct: number) => void;
  onChangeAlign?: (align: ImageAlignment) => void;
  onRemove?: () => void;
  onReplace?: () => void;
  className?: string;
}

export function CanvaImageResizer({
  src,
  alt = 'Gambar Soal',
  widthPct = 100,
  align = 'center',
  mode = 'interactive',
  targetType = 'stem',
  onChangeWidthPct,
  onChangeAlign,
  onRemove,
  onReplace,
  className = '',
}: CanvaImageResizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [currentPct, setCurrentPct] = useState<number>(widthPct);
  const [currentAlign, setCurrentAlign] = useState<ImageAlignment>(align);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragHandle, setDragHandle] = useState<'se' | 'sw' | 'ne' | 'nw' | null>(null);
  const [pixelWidth, setPixelWidth] = useState<number>(0);
  const [isSelected, setIsSelected] = useState<boolean>(false);

  // Sync state if props change from outside
  useEffect(() => {
    setCurrentPct(widthPct);
  }, [widthPct]);

  useEffect(() => {
    setCurrentAlign(align);
  }, [align]);

  // Update measured pixel width
  const updateMeasuredWidth = useCallback(() => {
    if (imageRef.current) {
      setPixelWidth(Math.round(imageRef.current.getBoundingClientRect().width));
    }
  }, []);

  useEffect(() => {
    updateMeasuredWidth();
    window.addEventListener('resize', updateMeasuredWidth);
    return () => window.removeEventListener('resize', updateMeasuredWidth);
  }, [updateMeasuredWidth, currentPct]);

  // Handle pointer down on corner drag handles
  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    handle: 'se' | 'sw' | 'ne' | 'nw',
  ) => {
    if (mode === 'readonly') return;
    e.preventDefault();
    e.stopPropagation();

    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    setIsDragging(true);
    setDragHandle(handle);
    setIsSelected(true);

    const startX = e.clientX;
    const parent = containerRef.current?.parentElement;
    const parentWidth = parent ? parent.getBoundingClientRect().width : 600;
    const startPct = currentPct;

    const handlePointerMove = (moveEvt: PointerEvent) => {
      const deltaX = moveEvt.clientX - startX;
      // Depending on the handle, moving right increases or decreases width
      let multiplier = 1;
      if (handle === 'nw' || handle === 'sw') {
        multiplier = currentAlign === 'right' ? -1 : 1;
      } else {
        multiplier = currentAlign === 'right' ? 1 : 1;
      }

      // Delta as percentage of parent container
      const deltaPct = (deltaX / parentWidth) * 100 * multiplier;
      let newPct = Math.round(startPct + deltaPct);

      // Clamp percentage between 15% and 100%
      if (newPct < 15) newPct = 15;
      if (newPct > 100) newPct = 100;

      setCurrentPct(newPct);
      if (imageRef.current) {
        setPixelWidth(Math.round((parentWidth * newPct) / 100));
      }
    };

    const handlePointerUp = (upEvt: PointerEvent) => {
      target.releasePointerCapture(upEvt.pointerId);
      setIsDragging(false);
      setDragHandle(null);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);

      // Final commit
      if (onChangeWidthPct) {
        onChangeWidthPct(currentPct);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const handleApplyPreset = (presetPct: number) => {
    setCurrentPct(presetPct);
    if (onChangeWidthPct) onChangeWidthPct(presetPct);
    updateMeasuredWidth();
  };

  const handleApplyAlign = (newAlign: ImageAlignment) => {
    setCurrentAlign(newAlign);
    if (onChangeAlign) onChangeAlign(newAlign);
  };

  // Alignment classes for outer wrapper
  const alignContainerClass =
    currentAlign === 'left'
      ? 'justify-start text-left'
      : currentAlign === 'right'
      ? 'justify-end text-right'
      : 'justify-center text-center';

  if (mode === 'readonly') {
    return (
      <div className={`w-full flex ${alignContainerClass} my-2 ${className}`}>
        <div style={{ width: `${currentPct}%` }} className="max-w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="w-full h-auto rounded-[6px] border border-[#E3E8F0] shadow-2xs object-contain"
            loading="lazy"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full flex flex-col ${alignContainerClass} my-2 select-none ${className}`}
      onClick={() => setIsSelected(true)}
    >
      {/* Quick Action Toolbar (Canva-like header bar) */}
      <div
        className={`flex items-center flex-wrap gap-1 mb-1.5 p-1 bg-white border border-[#CBD5E1] rounded-[6px] shadow-xs text-[11.5px] max-w-fit transition-opacity ${
          isSelected || isDragging ? 'opacity-100' : 'opacity-85 hover:opacity-100'
        }`}
        style={{
          alignSelf:
            currentAlign === 'left'
              ? 'flex-start'
              : currentAlign === 'right'
              ? 'flex-end'
              : 'center',
        }}
      >
        {/* Preset Percentage Buttons */}
        <div className="flex items-center gap-0.5 border-r border-[#E2E8F0] pr-1.5 mr-0.5">
          {[25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleApplyPreset(pct);
              }}
              className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-medium transition-colors ${
                currentPct === pct
                  ? 'bg-[#0D1526] text-white font-bold'
                  : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0D1526]'
              }`}
              title={`Atur ukuran ke ${pct}%`}
            >
              {pct}%
            </button>
          ))}
        </div>

        {/* Alignment Buttons */}
        <div className="flex items-center gap-0.5 border-r border-[#E2E8F0] pr-1.5 mr-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleApplyAlign('left');
            }}
            className={`p-1 rounded transition-colors ${
              currentAlign === 'left'
                ? 'bg-[#E2E8F0] text-[#0D1526]'
                : 'text-[#64748B] hover:text-[#0D1526] hover:bg-[#F1F5F9]'
            }`}
            title="Rata Kiri"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleApplyAlign('center');
            }}
            className={`p-1 rounded transition-colors ${
              currentAlign === 'center'
                ? 'bg-[#E2E8F0] text-[#0D1526]'
                : 'text-[#64748B] hover:text-[#0D1526] hover:bg-[#F1F5F9]'
            }`}
            title="Rata Tengah"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleApplyAlign('right');
            }}
            className={`p-1 rounded transition-colors ${
              currentAlign === 'right'
                ? 'bg-[#E2E8F0] text-[#0D1526]'
                : 'text-[#64748B] hover:text-[#0D1526] hover:bg-[#F1F5F9]'
            }`}
            title="Rata Kanan"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Replace Image Button */}
        {onReplace && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReplace();
            }}
            className="px-2 py-0.5 rounded text-[11px] font-medium text-[#2563EB] hover:bg-[#EFF6FF] transition-colors flex items-center gap-1"
            title="Ganti berkas gambar"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Ganti</span>
          </button>
        )}

        {/* Remove Image Button */}
        {onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1 rounded text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
            title="Hapus gambar ini"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Interactive Resizable Frame */}
      <div
        className={`relative inline-block max-w-full transition-all group ${
          isSelected ? 'ring-2 ring-[#2563EB] ring-offset-2' : 'hover:ring-1 hover:ring-[#94A3B8]'
        } rounded-[6px]`}
        style={{
          width: `${currentPct}%`,
          alignSelf:
            currentAlign === 'left'
              ? 'flex-start'
              : currentAlign === 'right'
              ? 'flex-end'
              : 'center',
        }}
      >
        {/* Dimension & Percentage Tooltip Badge */}
        {(isDragging || isSelected) && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[#0D1526] text-white text-[10px] font-mono px-2 py-0.5 rounded-full shadow-md pointer-events-none whitespace-nowrap z-30 flex items-center gap-1">
            <span>{pixelWidth > 0 ? `${pixelWidth}px` : ''}</span>
            <span>·</span>
            <span className="font-bold text-[#93C5FD]">{currentPct}%</span>
          </div>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          onLoad={updateMeasuredWidth}
          className="w-full h-auto rounded-[6px] border border-[#CBD5E1] shadow-2xs block pointer-events-none object-contain"
        />

        {/* 4 Corner Drag Handles (Canva Style) */}
        {/* Top Left (NW) */}
        <div
          onPointerDown={(e) => handlePointerDown(e, 'nw')}
          className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-white border-2 border-[#2563EB] rounded-full shadow-sm cursor-nwse-resize hover:scale-125 transition-transform z-20"
          title="Tarik untuk mengecilkan atau membesarkan gambar"
        />

        {/* Top Right (NE) */}
        <div
          onPointerDown={(e) => handlePointerDown(e, 'ne')}
          className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-white border-2 border-[#2563EB] rounded-full shadow-sm cursor-nesw-resize hover:scale-125 transition-transform z-20"
          title="Tarik untuk mengecilkan atau membesarkan gambar"
        />

        {/* Bottom Left (SW) */}
        <div
          onPointerDown={(e) => handlePointerDown(e, 'sw')}
          className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 bg-white border-2 border-[#2563EB] rounded-full shadow-sm cursor-nesw-resize hover:scale-125 transition-transform z-20"
          title="Tarik untuk mengecilkan atau membesarkan gambar"
        />

        {/* Bottom Right (SE) */}
        <div
          onPointerDown={(e) => handlePointerDown(e, 'se')}
          className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 bg-white border-2 border-[#2563EB] rounded-full shadow-sm cursor-nwse-resize hover:scale-125 transition-transform z-20"
          title="Tarik untuk mengecilkan atau membesarkan gambar"
        />
      </div>
    </div>
  );
}
