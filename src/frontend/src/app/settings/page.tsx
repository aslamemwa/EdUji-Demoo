'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SettingsCanonicalRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/admin/settings');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
      Mengalihkan ke Pengaturan Sesi &amp; Profil Sekolah (Layar W20)...
    </div>
  );
}