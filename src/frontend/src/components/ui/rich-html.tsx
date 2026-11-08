'use client';

import React from 'react';

interface RichHtmlProps {
  content?: string | null;
  className?: string;
  dir?: 'ltr' | 'rtl';
  fallback?: string;
}

export function RichHtml({ content, className = '', dir, fallback = '…' }: RichHtmlProps) {
  if (!content || content.trim().length === 0) {
    return <span className={className}>{fallback}</span>;
  }

  // Cek apakah mengandung tag HTML
  const hasHtml = /<[a-z][\s\S]*>/i.test(content);
  if (!hasHtml) {
    return (
      <span className={className} dir={dir}>
        {content}
      </span>
    );
  }

  return (
    <span
      className={className}
      dir={dir}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
