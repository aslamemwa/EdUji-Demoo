import React from 'react';
import { cn } from '@/lib/utils';
import { AccessStatus, ManualOverrideStatus } from '@/types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variantStyles = {
    default: 'bg-slate-100 text-slate-800 border-slate-200',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
    neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  }[variant];

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border',
        variantStyles,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function AccessStatusBadge({ status }: { status: AccessStatus }) {
  switch (status) {
    case 'OPEN':
      return <Badge variant="success">Sedang Dibuka</Badge>;
    case 'ACCESS_CLOSED':
      return <Badge variant="warning">Akses Ditutup</Badge>;
    case 'COMPLETED':
      return <Badge variant="neutral">Selesai</Badge>;
    case 'NOT_OPEN':
    default:
      return <Badge variant="info">Belum Dibuka</Badge>;
  }
}

export function OverrideBadge({ status }: { status: ManualOverrideStatus | null }) {
  if (!status) return null;
  if (status === 'FORCE_OPEN') {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
        OVERRIDE: PAKSA BUKA
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
      OVERRIDE: KUNCI TUTUP
    </span>
  );
}
