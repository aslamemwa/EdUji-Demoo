'use client';

import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  AlertCircle,
  Circle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatusTone = 'neutral' | 'positive' | 'caution' | 'info' | 'critical';

interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  icon?: React.ReactNode;
  className?: string;
  note?: string;
}

/**
 * StatusBadge (Format Asli Prototype Stage 3: .st)
 * Kepatuhan: "Status .st tetap [ikon SVG] + teks tanpa kotak/border"
 * Anti-AI Slop: Menghilangkan border kotak tebal dan titik bulat generik.
 */
export function StatusBadge({ tone, label, icon, className, note }: StatusBadgeProps) {
  const toneIconColors: Record<StatusTone, string> = {
    neutral: 'text-[#64748B]',
    positive: 'text-[#15803D]',
    caution: 'text-[#B45309]',
    info: 'text-[#1D4ED8]',
    critical: 'text-[#B91C1C]',
  };

  const defaultIcons: Record<StatusTone, React.ReactNode> = {
    neutral: <Circle className="w-3.5 h-3.5" />,
    positive: <CheckCircle2 className="w-3.5 h-3.5" />,
    caution: <AlertTriangle className="w-3.5 h-3.5" />,
    info: <Info className="w-3.5 h-3.5" />,
    critical: <AlertCircle className="w-3.5 h-3.5" />,
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[13px] font-medium leading-[18px] text-[#0F172A] whitespace-nowrap select-none',
        className
      )}
    >
      <span
        className={cn(
          'flex-none inline-flex items-center justify-center',
          toneIconColors[tone]
        )}
      >
        {icon ?? defaultIcons[tone]}
      </span>
      <span>{label}</span>
      {note && (
        <small className="text-[#64748B] text-[11.5px] font-normal leading-none ml-0.5">
          {note}
        </small>
      )}
    </span>
  );
}

// Alias untuk kompatibilitas pemanggilan komponen status
export const StatusIndicator = StatusBadge;
