'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type StatusTone = 'neutral' | 'positive' | 'caution' | 'info' | 'critical';

interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  icon?: React.ReactNode;
  className?: string;
}

export function StatusBadge({ tone, label, icon, className }: StatusBadgeProps) {
  const toneClasses: Record<StatusTone, string> = {
    neutral: 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0]',
    positive: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
    caution: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    info: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    critical: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  };

  const dotClasses: Record<StatusTone, string> = {
    neutral: 'bg-[#64748B]',
    positive: 'bg-[#15803D]',
    caution: 'bg-[#B45309]',
    info: 'bg-[#1D4ED8]',
    critical: 'bg-[#B91C1C]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border text-[12px] font-medium leading-4 select-none',
        toneClasses[tone],
        className
      )}
    >
      {icon ? (
        <span className="flex-none">{icon}</span>
      ) : (
        <span className={cn('w-1.5 h-1.5 rounded-full flex-none', dotClasses[tone])} />
      )}
      <span>{label}</span>
    </span>
  );
}
