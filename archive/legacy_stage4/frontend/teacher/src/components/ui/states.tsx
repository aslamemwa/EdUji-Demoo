'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, Inbox, Loader2, RefreshCw, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// PAGE HEADER
// ============================================================================
export function PageHeader({
  code,
  title,
  description,
  actions,
}: {
  code?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div>
        {code && (
          <span className="mb-1.5 inline-block rounded bg-slate-100 border border-slate-300 px-1.5 py-0.5 text-[10.5px] font-mono font-semibold text-slate-600">
            {code}
          </span>
        )}
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

// ============================================================================
// 5 STATE GLOBAL (W24)
// ============================================================================
export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-4 w-4 animate-spin', className)} aria-hidden="true" />;
}

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton h-10 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mb-3 text-slate-400">{icon ?? <Inbox className="h-10 w-10" />}</div>
      <p className="font-medium text-slate-700">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
      <XCircle className="mb-2 h-8 w-8 text-rose-500" />
      <p className="text-sm text-rose-700">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" /> Coba Lagi
        </button>
      )}
    </div>
  );
}

// ============================================================================
// ALERT / NOTIFIKASI INLINE
// ============================================================================
type AlertVariant = 'success' | 'error' | 'info' | 'warning';

const ALERT_STYLES: Record<AlertVariant, string> = {
  success: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
  error: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  info: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  warning: 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
};

const ALERT_ICONS: Record<AlertVariant, React.ReactNode> = {
  success: <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />,
  error: <XCircle className="mt-0.5 h-4 w-4 shrink-0" />,
  info: <Info className="mt-0.5 h-4 w-4 shrink-0" />,
  warning: <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />,
};

export function Alert({
  variant = 'info',
  children,
  onClose,
  className,
}: {
  variant?: AlertVariant;
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-2 rounded-lg border px-4 py-3 text-sm', ALERT_STYLES[variant], className)}
    >
      {ALERT_ICONS[variant]}
      <div className="flex-1">{children}</div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Tutup pesan" className="opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

// ============================================================================
// BADGE
// ============================================================================
type BadgeTone = 'slate' | 'emerald' | 'amber' | 'rose' | 'sky' | 'indigo';

const BADGE_TONES: Record<BadgeTone, string> = {
  slate: 'bg-slate-100 text-slate-700 border border-slate-200',
  emerald: 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]',
  amber: 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]',
  rose: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]',
  sky: 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
  indigo: 'bg-slate-100 text-slate-800 border border-slate-300 font-semibold',
};

export function Badge({ tone = 'slate', children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return <span className={cn('badge', BADGE_TONES[tone])}>{children}</span>;
}

// ============================================================================
// MODAL
// ============================================================================
export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const width = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }[size];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true">
      <div className={cn('flex max-h-[90vh] w-full flex-col rounded-xl bg-white shadow-xl', width)}>
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
