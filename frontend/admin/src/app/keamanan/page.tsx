'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { AdminLayout } from '@/components/layout/admin-layout';
import { apiClient } from '@/lib/api-client';
import { formatWitaDateTime } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';
import { SecurityEvent } from '@/types';
import { AlertTriangle, ShieldAlert, Eye, AlertCircle, Filter } from 'lucide-react';

export default function SecurityEventsPage() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEvents, setTotalEvents] = useState(0);
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Detail Modal
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const limit = 20;
      const offset = (page - 1) * limit;
      const params = new URLSearchParams();
      params.append('offset', offset.toString());
      params.append('limit', limit.toString());
      if (eventTypeFilter) params.append('event_type', eventTypeFilter);

      const res: any = await apiClient.get(`/security-events?${params.toString()}`);
      if (res?.success) {
        setEvents(res.data);
        const total = res.meta?.total ?? 0;
        setTotalEvents(total);
        setTotalPages(Math.max(1, Math.ceil(total / limit)));
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal memuat log insiden keamanan.');
    } finally {
      setIsLoading(false);
    }
  }, [page, eventTypeFilter]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Insiden Keamanan Siswa</h1>
        <p className="text-sm text-slate-500 mt-1">
          Pengawasan anomali integritas pengerjaan CBT: perpindahan aplikasi & pergantian perangkat (D-21)
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span className="font-medium">{errorMessage}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={eventTypeFilter}
            onChange={(e) => {
              setEventTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
          >
            <option value="">Semua Tipe Insiden</option>
            <option value="APP_SWITCH_DETECTED">Pindah Aplikasi (APP_SWITCH_DETECTED)</option>
            <option value="MULTIPLE_DEVICE_LOGIN">Multi-Perangkat (MULTIPLE_DEVICE_LOGIN)</option>
            <option value="DEVICE_LOCK_BREACH">Pelanggaran Kunci Layar (DEVICE_LOCK_BREACH)</option>
          </select>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          Total {totalEvents} Insiden Terdeteksi
        </div>
      </div>

      {/* Security Events Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="px-6 py-3.5">Waktu (WITA)</th>
                <th className="px-6 py-3.5">Identitas Siswa</th>
                <th className="px-6 py-3.5">Ujian</th>
                <th className="px-6 py-3.5">Tipe Anomali</th>
                <th className="px-6 py-3.5 text-right">Rincian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Memuat log insiden...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-slate-400">
                    Nihil insiden keamanan. Seluruh siswa mengerjakan dalam koridor integritas normal.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                      {formatWitaDateTime(ev.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 text-xs">{ev.student_name || 'Siswa'}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{ev.student_id} • Kelas {ev.class_name || '-'}</div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-800">
                      {ev.exam_title || 'Ujian CBT'}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        {ev.event_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedEvent(ev);
                          setIsDetailOpen(true);
                        }}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Lihat Detail Insiden"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <div>
            Menampilkan {events.length} dari {totalEvents} rekaman
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Sebelumnya
            </button>
            <span className="font-semibold text-slate-800">{page} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* Modal Detail Payload */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Rincian Telemetri Insiden Keamanan"
        maxWidth="lg"
      >
        {selectedEvent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-medium">Siswa & Kelas:</span>
                <p className="font-bold text-slate-900 mt-0.5">{selectedEvent.student_name} ({selectedEvent.student_id})</p>
                <p className="text-slate-500 mt-0.5">Kelas {selectedEvent.class_name}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-medium">Waktu Deteksi:</span>
                <p className="font-bold text-slate-900 mt-0.5">{formatWitaDateTime(selectedEvent.created_at)}</p>
                <p className="text-amber-700 font-semibold mt-0.5">{selectedEvent.event_type}</p>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-700 block mb-1">Rincian Perangkat & Event (JSON):</span>
              <pre className="p-4 bg-slate-900 text-amber-400 rounded-xl text-xs font-mono overflow-x-auto max-h-60">
                {JSON.stringify(selectedEvent.details, null, 2) || '{}'}
              </pre>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
}
