'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ClassesCanonicalRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/classes');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Data Master Rombongan Belajar (Layar W19)...
    </div>
  );
}