'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface DataTableProps {
  headers: (string | React.ReactNode)[];
  children: React.ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function DataTable({
  headers,
  children,
  isEmpty = false,
  emptyMessage = 'Tidak ada data untuk ditampilkan.',
  className,
}: DataTableProps) {
  return (
    <div
      className={cn(
        'w-full overflow-x-auto touch-scroll border border-[#E3E8F0] rounded-[6px] bg-white shadow-xs',
        className
      )}
      tabIndex={0}
      role="region"
      aria-label="Tabel data"
    >
      <table className="w-full min-w-[760px] border-collapse text-left text-[13px] sm:text-[13.5px] leading-5">
        <thead>
          <tr className="bg-[#F8FAFC] border-b border-[#E3E8F0]">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-3.5 py-2.5 text-[12px] font-medium text-[#475569] tracking-[0.01em] whitespace-nowrap"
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
