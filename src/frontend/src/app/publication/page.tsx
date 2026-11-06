'use client';

import { useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';

function RedirectContent() {
  const router = useRouter();
  useEffect(() => {
    const search = window.location.search;
    router.replace(`/teacher/publication${search}`);
  }, [router]);
  return <div className="p-6 text-[13px] text-[#64748B]">Mengalihkan ke Publikasi Hasil...</div>;
}

export default function PublicationRedirectPage() {
  return (
    <Suspense fallback={null}>
      <RedirectContent />
    </Suspense>
  );
}
