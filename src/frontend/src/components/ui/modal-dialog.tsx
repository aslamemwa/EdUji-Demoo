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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          'w-full bg-white border border-[#CBD5E1] rounded-[10px] shadow-lg overflow-hidden flex flex-col',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E3E8F0]">
          <h3 className="text-[15px] font-semibold text-[#0D1526] tracking-tight">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-[#64748B] hover:text-[#0D1526] transition-colors p-1 rounded hover:bg-[#F1F5F9]"
            aria-label="Tutup dialog"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-5 overflow-y-auto max-h-[calc(85vh-120px)] text-[13.5px] text-[#334155] leading-relaxed">
          {children}
        </div>

        {/* Footer Aksi */}
        {actions && (
          <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E3E8F0]">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
