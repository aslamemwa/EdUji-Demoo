'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: string;
}

export function ModalDialog({
  isOpen,
  onClose,
  title,
  children,
  actions,
  maxWidth = 'max-w-[520px]',
}: ModalDialogProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          'w-full bg-white border border-[#CBD5E1] rounded-t-[14px] sm:rounded-[10px] shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[88vh] animate-in fade-in duration-150',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E3E8F0]">
          <h3 className="text-[14.5px] sm:text-[15px] font-semibold text-[#0D1526] tracking-tight truncate pr-2">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#0D1526] transition-colors p-1.5 rounded hover:bg-[#F1F5F9] shrink-0"
            aria-label="Tutup dialog"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-4 sm:p-5 overflow-y-auto max-h-[calc(90dvh-130px)] sm:max-h-[calc(85vh-120px)] text-[13.5px] text-[#334155] leading-relaxed touch-scroll">
          {children}
        </div>

        {/* Footer Aksi */}
        {actions && (
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5 px-4 sm:px-5 py-3 sm:py-3.5 bg-[#F8FAFC] border-t border-[#E3E8F0] pb-safe">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
