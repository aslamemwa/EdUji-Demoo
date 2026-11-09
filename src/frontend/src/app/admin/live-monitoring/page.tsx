'use client';

import React, { Suspense } from 'react';
import { LiveMonitoringView } from '@/components/monitoring/live-monitoring-view';

export default function AdminLiveMonitoringPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
          Memuat pemantauan dan hasil ujian...
        </div>
      }
    >
      <LiveMonitoringView isAdmin={true} />
    </Suspense>
  );
}
