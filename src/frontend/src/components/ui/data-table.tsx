'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface DataTableProps {
  headers: (string | React.ReactNode)[];
  children: React.ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
  maxHeight?: string;
}

export function DataTable({
  headers,
  children,
  isEmpty = false,
  emptyMessage = 'Tidak ada data untuk ditampilkan.',
  className,
  maxHeight = 'max-h-[60vh]',
}: DataTableProps) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto overflow-y-auto touch-scroll border border-[#E3E8F0] rounded-[6px] bg-white shadow-xs relative',
        maxHeight,
        className
      )}
      tabIndex={0}
      role="region"
      aria-label="Tabel data"
    >
      <table className="w-full min-w-[760px] border-collapse text-left text-[13px] sm:text-[13.5px] leading-5">
        <thead className="sticky top-0 z-10 bg-[#F8FAFC] shadow-[0_1px_0_0_#E3E8F0]">
          <tr className="bg-[#F8FAFC]">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-3.5 py-2.5 text-[12px] font-semibold text-[#475569] tracking-[0.01em] whitespace-nowrap bg-[#F8FAFC]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E3E8F0]">
          {isEmpty ? (
            <tr>
              <td
                colSpan={headers.length}
                className="px-4 py-8 text-center text-[#64748B] text-[13px]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}
