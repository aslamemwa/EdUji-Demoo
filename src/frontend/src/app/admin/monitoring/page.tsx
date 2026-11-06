'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { DataTable } from '@/components/ui/data-table';
import { ExamAccessInfo, ExamItem, getMockExams } from '@/lib/mock-exams';
import {
  getParticipantsForExam,
  getAccessHistory,
  updateExamClassAccess,
  setExamSchedule,
  resetOverrideExamAccess,
  recordSpecialAudit,
  AccessHistoryEntry,
} from '@/lib/mock-monitoring';
import {
  CheckCircle2,
  History,
  Activity,
} from 'lucide-react';

const MASTER_CLASSES = ['3A', '3B', '4A', '4B', '5A', '5B', '6A', '6B'];

function AdminAccessControlInner() {
  const searchParams = useSearchParams();
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [historyList, setHistoryList] = useState<AccessHistoryEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [actionModal, setActionModal] = useState<{
    act: 'open' | 'close' | 'finish';
    exams: ExamItem[];
    ineligible: { exam: ExamItem; reason: string }[];
  } | null>(null);

  const [scheduleModal, setScheduleModal] = useState<{
    exam: ExamItem;
    autoOpen: string;
    autoClose: string;
    error?: string;
  } | null>(null);

  const [resetOverrideModal, setResetOverrideModal] = useState<ExamItem | null>(null);
  const [specialActionModal, setSpecialActionModal] = useState<{ exam: ExamItem; reason: string; error?: string } | null>(null);
  const [isHistModalOpen, setIsHistModalOpen] = useState(false);

  useEffect(() => {
    const cls = searchParams.get('class');
    if (cls && MASTER_CLASSES.includes(cls)) {
      setSelectedClass(cls);
    }
    setExams(getMockExams());
    setHistoryList(getAccessHistory());
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSelectClass = (c: string) => {
    setSelectedClass(c);
    setSelectedIds({});
  };

  const reloadData = () => {
    setExams(getMockExams());
    setHistoryList(getAccessHistory());
  };

  // Filter exams for selected class
  const classExams = selectedClass ? exams.filter((e) => e.classes.includes(selectedClass)) : [];
  const readyExams = classExams.filter((e) => e.prep === 'READY' && !e.archived);
  const draftExams = classExams.filter((e) => e.prep !== 'READY' && !e.archived);

  // ACT definition matching prototype lines 1018-1022
  const ACT = {
    open: { from: ['NOT_OPEN', 'ACCESS_CLOSED'], to: 'OPEN' as const, verb: 'Buka akses', ready: true },
    close: { from: ['OPEN'], to: 'ACCESS_CLOSED' as const, verb: 'Tutup akses', ready: false },
    finish: { from: ['OPEN', 'ACCESS_CLOSED'], to: 'COMPLETED' as const, verb: 'Selesaikan ujian', ready: false },
  };

  // Eligibility check sesuai prototype eligible(e, cls, act) (line 1032-1038)
  const checkEligibility = (e: ExamItem, cls: string, act: 'open' | 'close' | 'finish'): string => {
    const a = ACT[act];
    const r = e.accessMap[cls];
    if (!r) return 'Tidak ada untuk kelas ini';
    if (a.ready && e.prep !== 'READY') return 'Masih draf Guru';
    if (!a.from.includes(r.status)) {
      const map: Record<string, string> = {
        NOT_OPEN: 'belum dimulai',
        OPEN: 'sedang berlangsung',
        ACCESS_CLOSED: 'akses ditutup',
        COMPLETED: 'selesai',
      };
      return `Status saat ini: ${map[r.status] || r.status}`;
    }
    return '';
  };

  const selIds = Object.keys(selectedIds).filter((id) => selectedIds[id]);

  // Open Action Modal with Impact Check (accAsk lines 1040-1059)
  const openActionModal = (act: 'open' | 'close' | 'finish', examIds: string[]) => {
    if (!selectedClass) return;
    const eligibleList: ExamItem[] = [];
    const ineligibleList: { exam: ExamItem; reason: string }[] = [];

    examIds.forEach((id) => {
      const e = exams.find((x) => x.id === id);
      if (!e) return;
      const why = checkEligibility(e, selectedClass, act);
      if (why) {
        ineligibleList.push({ exam: e, reason: why });
      } else {
        eligibleList.push(e);
      }
    });

    setActionModal({
      act,
      exams: eligibleList,
      ineligible: ineligibleList,
    });
  };

  // Execute Action (accDo lines 1060-1072)
  const handleExecuteAction = () => {
    if (!actionModal || !selectedClass) return;
    const { act, exams: targetExams } = actionModal;
    const a = ACT[act];

    targetExams.forEach((e) => {
      if (checkEligibility(e, selectedClass, act)) return;
      updateExamClassAccess(e.id, selectedClass, a.to);
    });

    reloadData();
    setSelectedIds({});
    const count = targetExams.length;
    setActionModal(null);
    showToast(`SIMULASI: ${count} ujian diubah di Kelas ${selectedClass}. Perubahan hanya di memori.`);
  };

  const handleBulk = (act: 'open' | 'close') => {
    if (selIds.length === 0) {
      showToast('Pilih ujian terlebih dahulu.');
      return;
    }
    openActionModal(act, selIds);
  };

  const handleSelectAllReady = (checked: boolean) => {
    if (!selectedClass) return;
    if (checked) {
      const all: Record<string, boolean> = {};
      readyExams.forEach((e) => {
        if (e.accessMap[selectedClass]?.status !== 'COMPLETED') {
          all[e.id] = true;
        }
      });
      setSelectedIds(all);
    } else {
      setSelectedIds({});
    }
  };

  const hasSched = (r?: ExamAccessInfo) => !!(r && (r.autoOpen || r.autoClose));

  const fmtDt = (v?: string) => {
    if (!v) return '-';
    const d = new Date(v);
    return isNaN(d.getTime())
      ? v
      : d.toLocaleString('id-ID', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        });
  };

  const accTimeBase = (r?: ExamAccessInfo) => {
    if (!r || r.status === 'NOT_OPEN') {
      return <span className="text-[#64748B]">Dibuka manual oleh Admin</span>;
    }
    const map: Record<string, string> = {
      OPEN: 'Dibuka',
      ACCESS_CLOSED: 'Ditutup',
      COMPLETED: 'Diselesaikan',
    };
    return (
      <span className="text-[#64748B]">
        {map[r.status] || r.status} manual · {r.at || '—'}
      </span>
    );
  };

  const accTimeInfo = (r?: ExamAccessInfo) => {
    const base = accTimeBase(r);
    if (!r || r.status === 'COMPLETED' || !hasSched(r)) {
      return base;
    }
    return (
      <div className="space-y-0.5">
        <div>{base}</div>
        <div className="text-[11.5px] text-[#64748B]">
          Jadwal otomatis: buka {fmtDt(r.autoOpen)} - tutup {fmtDt(r.autoClose)}
        </div>
        {r.ov && (
          <div className="text-[11.5px] font-semibold text-[#B45309]">
            Override manual aktif ({r.ov === 'LOCKED_CLOSED' ? 'ditutup manual' : 'dibuka manual'}): jadwal otomatis tidak berjalan.
          </div>
        )}
      </div>
    );
  };

  const selectedCount = selIds.length;
  const openableCount = selectedClass
    ? readyExams.filter((e) => !checkEligibility(e, selectedClass, 'open')).length
    : 0;

  // Working students count for modal close notice
  const getWorkingStudentsCount = (targetExams: ExamItem[]) => {
    if (!selectedClass) return 0;
    let sum = 0;
    targetExams.forEach((e) => {
      const parts = getParticipantsForExam(e.id, selectedClass);
      sum += parts.filter((x) => x.status === 'IN_PROGRESS').length;
    });
    return sum;
  };

  return (
    <AppShell initialRole="admin" currentPath="/admin/monitoring">
      <div className="space-y-6">
        {toastMessage && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-[8px] bg-[#0D1526] text-white text-[13px] font-medium shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#BBF7D0]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Page Header (W11) - Prototype line 1184 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#E3E8F0] gap-3">
          <div>
            <div className="flex items-center gap-2 text-[12.5px] text-[#64748B] mb-1 font-medium">
              <Link href="/admin/dashboard" className="hover:text-[#0D1526]">EdUji</Link>
              <span className="text-[#CBD5E1]">›</span>
              <span className="text-[#0F172A] font-semibold">Kontrol Akses Ujian (W11)</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0D1526]">
              Kontrol Akses Ujian
            </h1>
            <p className="text-[13.5px] text-[#475569] mt-0.5">
              Pilih kelas, lalu atur akses ujian yang sudah disiapkan Guru <span className="sample-badge text-[10.5px] uppercase font-mono font-semibold px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">CONTOH VISUAL</span>
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Link
              href={`/teacher/monitoring?role=admin${selectedClass ? `&class=${selectedClass}` : ''}`}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>Buka Monitor Kelas</span>
            </Link>
          </div>
        </div>

        {/* Session Card Info D-46 - Prototype line 1185 */}
        <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] flex items-center justify-between flex-wrap gap-2 text-[12.5px] text-[#475569]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#0D1526] px-2 py-0.5 bg-white border border-[#CBD5E1] rounded text-[11.5px]">
              Sesi Pagi (07:30 – 12:30 WITA)
            </span>
            <span>Status akses kelas, sesi operasional, izin remedial, dan percobaan siswa dievaluasi terpisah (D-46).</span>
          </div>
        </div>

        {/* Selektor Kelas Chips - Prototype line 1186 & 1131-1135 */}
        <div>
          <div className="text-[12px] font-semibold text-[#64748B] mb-2 uppercase tracking-wider">
            Pilih Kelas
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih kelas">
            {MASTER_CLASSES.map((c) => {
              const isCurrent = c === selectedClass;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleSelectClass(c)}
                  className={`px-3.5 py-1.5 rounded-[6px] text-[13px] font-semibold transition-all border ${
                    isCurrent
                      ? 'bg-[#0D1526] text-white border-[#0D1526] shadow-xs'
                      : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                  aria-pressed={isCurrent}
                >
                  Kelas {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* State jika belum memilih kelas - Prototype line 1187 */}
        {!selectedClass ? (
          <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0] space-y-1">
            <h3 className="text-[14.5px] font-bold text-[#0D1526]">
              Pilih kelas untuk melihat ujiannya.
            </h3>
            <p className="text-[13px]">
              Admin tidak perlu memilih mata pelajaran. Ujian ditampilkan dengan judul dari Guru.
            </p>
          </div>
        ) : classExams.length === 0 ? (
          /* State jika tidak ada ujian untuk kelas ini - Prototype line 1190 */
          <div className="space-y-4">
            <div className="pb-2 border-b border-[#E3E8F0]">
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                Atur Akses Ujian — Kelas {selectedClass}
              </h2>
            </div>
            <div className="p-8 text-center text-[#64748B] bg-white rounded-[8px] border border-[#E3E8F0] space-y-1">
              <h3 className="text-[14.5px] font-bold text-[#0D1526]">
                Belum ada ujian untuk Kelas {selectedClass}.
              </h3>
              <p className="text-[13px]">
                Guru perlu menyiapkan ujian untuk kelas ini terlebih dahulu.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Context Bar - Prototype line 1189 */}
            <div className="pb-2 border-b border-[#E3E8F0]">
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                Atur Akses Ujian — Kelas {selectedClass}
              </h2>
            </div>

            {/* Bulk Action Bar - Prototype lines 1193-1195 */}
            {readyExams.length > 0 && (
              <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] rounded-[8px] flex items-center justify-between flex-wrap gap-2.5">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] font-semibold text-[#0D1526]">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua ujian siap pada kelas ini"
                      checked={
                        readyExams.length > 0 &&
                        selectedCount === readyExams.filter((e) => e.accessMap[selectedClass]?.status !== 'COMPLETED').length
                      }
                      onChange={(e) => handleSelectAllReady(e.target.checked)}
                      className="w-4 h-4 rounded border-[#CBD5E1] text-[#0D1526]"
                    />
                    <span>Pilih semua</span>
                  </label>
                  <span className="text-[12.5px] text-[#64748B]" id="selCount">
                    {selectedCount} dipilih
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleBulk('open')}
                    className="flex-1 sm:flex-initial px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors text-center"
                  >
                    Buka akses terpilih
                  </button>

                  <button
                    type="button"
                    onClick={() => handleBulk('close')}
                    className="flex-1 sm:flex-initial px-3 py-1.5 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors text-center"
                  >
                    Tutup akses terpilih
                  </button>

                  <button
                    type="button"
                    onClick={() => openActionModal('open', readyExams.map((e) => e.id))}
                    className="w-full sm:w-auto px-3.5 py-1.5 text-[12px] font-semibold text-white bg-[#0D1526] hover:bg-[#1E293B] rounded-[4px] transition-colors shadow-xs text-center"
                  >
                    Buka semua yang memenuhi syarat ({openableCount})
                  </button>
                </div>
              </div>
            )}

            {/* Tabel Ujian Siap untuk Kelas Ini (W11) - Prototype lines 1196-1202 */}
            {readyExams.length > 0 && (
              <DataTable
                headers={[
                  '',
                  'Ujian',
                  'Status akses',
                  'Waktu perubahan',
                  'Aksi',
                ]}
              >
                {readyExams.map((e) => {
                  const isChecked = !!selectedIds[e.id];
                  const acc = e.accessMap[selectedClass] || { status: 'NOT_OPEN' };
                  const isCompleted = acc.status === 'COMPLETED';

                  const participants = getParticipantsForExam(e.id, selectedClass);
                  const workingCount = participants.filter((p) => p.status === 'IN_PROGRESS').length;

                  let tone: 'neutral' | 'positive' | 'critical' | 'info' = 'neutral';
                  let statusLabel = 'Belum Dimulai';

                  if (acc.status === 'OPEN') {
                    tone = 'positive';
                    statusLabel = 'Sedang Berlangsung';
                  } else if (acc.status === 'ACCESS_CLOSED') {
                    tone = 'critical';
                    statusLabel = 'Akses Ditutup';
                  } else if (acc.status === 'COMPLETED') {
                    tone = 'info';
                    statusLabel = 'Selesai';
                  }

                  const showResetOverride = acc.ov && hasSched(acc);

                  return (
                    <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors">
                      {/* Checkbox */}
                      <td className="px-3.5 py-3.5 w-10">
                        <input
                          type="checkbox"
                          disabled={isCompleted}
                          checked={isChecked}
                          onChange={(evt) =>
                            setSelectedIds({ ...selectedIds, [e.id]: evt.target.checked })
                          }
                          aria-label={`Pilih ${e.title}`}
                          className="w-4 h-4 text-[#0D1526] rounded border-[#CBD5E1] disabled:opacity-30"
                        />
                      </td>

                      {/* Title & Teacher info */}
                      <td className="px-3.5 py-3.5 max-w-sm">
                        <div className="font-bold text-[13.5px] text-[#0D1526]">{e.title}</div>
                        <div className="text-[12px] text-[#64748B] flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span>Disiapkan {e.teacherName}</span>
                          <span>·</span>
                          <span>{e.created}</span>
                          {workingCount > 0 && (
                            <>
                              <span>·</span>
                              <span className="text-[#15803D] font-semibold">{workingCount} sedang mengerjakan</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Status Akses Badge */}
                      <td className="px-3.5 py-3.5 whitespace-nowrap">
                        <StatusBadge tone={tone} label={statusLabel} />
                      </td>

                      {/* Waktu Perubahan - accTimeInfo */}
                      <td className="px-3.5 py-3.5 whitespace-nowrap text-[12px]">
                        {accTimeInfo(acc)}
                      </td>

                      {/* Aksi Buttons - accButtons */}
                      <td className="px-3.5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {acc.status === 'NOT_OPEN' && (
                            <button
                              type="button"
                              onClick={() => openActionModal('open', [e.id])}
                              className="px-2.5 py-1 text-[12px] font-semibold text-white bg-[#0D1526] hover:bg-[#1E293B] rounded-[4px] shadow-xs transition-colors"
                            >
                              Buka akses
                            </button>
                          )}

                          {acc.status === 'OPEN' && (
                            <>
                              <button
                                type="button"
                                onClick={() => openActionModal('close', [e.id])}
                                className="px-2.5 py-1 text-[12px] font-semibold text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] rounded-[4px] transition-colors"
                              >
                                Tutup akses
                              </button>
                              <button
                                type="button"
                                onClick={() => openActionModal('finish', [e.id])}
                                className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                              >
                                Selesaikan…
                              </button>
                            </>
                          )}

                          {acc.status === 'ACCESS_CLOSED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => openActionModal('open', [e.id])}
                                className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                              >
                                Buka kembali
                              </button>
                              <button
                                type="button"
                                onClick={() => openActionModal('finish', [e.id])}
                                className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                              >
                                Selesaikan…
                              </button>
                            </>
                          )}

                          {acc.status === 'COMPLETED' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setIsHistModalOpen(true)}
                                className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                              >
                                Riwayat
                              </button>
                              <button
                                type="button"
                                onClick={() => setSpecialActionModal({ exam: e, reason: '' })}
                                className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                              >
                                Tindakan khusus…
                              </button>
                            </>
                          )}

                          {!isCompleted && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setScheduleModal({
                                    exam: e,
                                    autoOpen: acc.autoOpen || '',
                                    autoClose: acc.autoClose || '',
                                  })
                                }
                                className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                              >
                                Atur jadwal
                              </button>

                              {showResetOverride && (
                                <button
                                  type="button"
                                  onClick={() => setResetOverrideModal(e)}
                                  className="px-2.5 py-1 text-[12px] font-medium text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-[4px] transition-colors"
                                >
                                  Reset override
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </DataTable>
            )}

            {/* Section: Ujian Masih Draf (Belum bisa diatur) - Prototype lines 1204-1206 */}
            {draftExams.length > 0 && (
              <div className="space-y-2 pt-2">
                <h2 className="text-[15px] font-bold text-[#0D1526]">
                  Belum bisa diatur
                </h2>
                <div className="space-y-2">
                  {draftExams.map((de) => (
                    <div
                      key={de.id}
                      className="p-3 bg-white border border-[#E3E8F0] rounded-[6px] flex items-center justify-between flex-wrap gap-2 text-[13px]"
                    >
                      <div className="flex items-center gap-2">
                        <b>{de.title}</b>
                        <StatusBadge tone="neutral" label="Draf" />
                      </div>
                      <span className="text-[12px] text-[#64748B]">
                        Masih draf Guru. Akses baru bisa diatur setelah Guru menandainya siap digunakan.
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section: Riwayat Perubahan Akses - Prototype lines 1208 & 1126-1129 */}
            <div className="pt-2 space-y-2">
              <h2 className="text-[15px] font-bold text-[#0D1526]">
                Riwayat perubahan akses
              </h2>
              <div className="bg-white border border-[#E3E8F0] rounded-[8px] overflow-hidden">
                <DataTable
                  headers={['Waktu', 'Aktor', 'Tindakan', 'Alasan audit']}
                  isEmpty={historyList.length === 0}
                  emptyMessage="Belum ada perubahan akses pada sesi simulasi ini."
                >
                  {historyList.map((h, i) => (
                    <tr key={i} className="hover:bg-[#F8FAFC]">
                      <td className="px-3.5 py-2.5 text-[12px] text-[#64748B] whitespace-nowrap">{h.time}</td>
                      <td className="px-3.5 py-2.5 text-[12.5px] font-medium text-[#0D1526] whitespace-nowrap">{h.actor}</td>
                      <td className="px-3.5 py-2.5 text-[12.5px] text-[#334155]">{h.action}</td>
                      <td className="px-3.5 py-2.5 text-[12px] text-[#64748B] italic">{h.reason || '—'}</td>
                    </tr>
                  ))}
                </DataTable>
              </div>
            </div>
          </div>
        )}

        {/* Modal Dialog Tindakan Akses Berlapis (accAsk - Prototype lines 1040-1059) */}
        {actionModal && selectedClass && (
          <ModalDialog
            isOpen={true}
            onClose={() => setActionModal(null)}
            title={`${ACT[actionModal.act].verb}${actionModal.exams.length > 1 ? ` (${actionModal.exams.length} ujian)` : ''}`}
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              {actionModal.exams.length > 0 ? (
                <>
                  <p className="text-[13px] text-[#334155]">
                    {ACT[actionModal.act].verb} untuk <b>{actionModal.exams.length} ujian</b> di <b>Kelas {selectedClass}</b>:
                  </p>
                  <ul className="list-disc list-inside text-[12.5px] text-[#475569] space-y-0.5">
                    {actionModal.exams.map((e) => (
                      <li key={e.id}>{e.title}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-[13px] text-[#DC2626] font-semibold">
                  Tidak ada ujian terpilih yang memenuhi syarat untuk tindakan ini.
                </p>
              )}

              {actionModal.ineligible.length > 0 && (
                <div className="p-2.5 bg-[#F8FAFC] rounded-[6px] border border-[#CBD5E1] text-[12px] space-y-1">
                  <div className="font-semibold text-[#64748B]">Tidak ikut diproses ({actionModal.ineligible.length}):</div>
                  <ul className="list-disc list-inside text-[#64748B]">
                    {actionModal.ineligible.map((ie) => (
                      <li key={ie.exam.id}>
                        <b>{ie.exam.title}</b> · <span className="italic">{ie.reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Exact Meta text per action from prototype lines 1053-1055 */}
              {actionModal.act === 'open' && (
                <p className="text-[12px] text-[#64748B]">
                  Siswa tetap dievaluasi terhadap jam penguncian operasional (Sesi Pagi (07:30 – 12:30 WITA), contoh) dan aturan akses lainnya.
                </p>
              )}

              {actionModal.act === 'close' && (
                <p className="text-[12px] text-[#64748B]">
                  Siswa baru tidak bisa memulai.{' '}
                  {getWorkingStudentsCount(actionModal.exams) > 0
                    ? `${getWorkingStudentsCount(actionModal.exams)} siswa yang sedang mengerjakan `
                    : 'Siswa yang sedang mengerjakan '}
                  tidak diputus; jawaban lokal mereka tetap aman dan jawaban yang tiba setelah penutupan dicatat sebagai terlambat.
                </p>
              )}

              {actionModal.act === 'finish' && (
                <p className="text-[12px] text-[#64748B]">
                  Status menjadi <b>Selesai</b> dan tidak bisa dikembalikan lewat tombol biasa. Jawaban yang tiba setelahnya tetap disimpan untuk ditinjau lewat pengecualian.
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActionModal(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={actionModal.exams.length === 0}
                  onClick={handleExecuteAction}
                  className={`px-4 py-1.5 rounded-[6px] text-white text-[13px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed ${
                    actionModal.act === 'finish'
                      ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                      : actionModal.act === 'close'
                      ? 'bg-[#B45309] hover:bg-[#92400E]'
                      : 'bg-[#0D1526] hover:bg-[#1E293B]'
                  }`}
                >
                  {ACT[actionModal.act].verb}
                  {actionModal.exams.length > 1 ? ` (${actionModal.exams.length})` : ''}
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Jadwal Otomatis (accSched - Prototype lines 1097-1112) */}
        {scheduleModal && selectedClass && (
          <ModalDialog
            isOpen={true}
            onClose={() => setScheduleModal(null)}
            title="Atur jadwal otomatis"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                <b>{scheduleModal.exam.title}</b> - Kelas {selectedClass}
              </p>
              <div>
                <label className="text-[12px] font-semibold text-[#334155] block mb-1">
                  Buka otomatis (opsional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduleModal.autoOpen}
                  onChange={(e) =>
                    setScheduleModal({ ...scheduleModal, autoOpen: e.target.value, error: undefined })
                  }
                  className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px]"
                />
              </div>
              <div>
                <label className="text-[12px] font-semibold text-[#334155] block mb-1">
                  Tutup otomatis (opsional)
                </label>
                <input
                  type="datetime-local"
                  value={scheduleModal.autoClose}
                  onChange={(e) =>
                    setScheduleModal({ ...scheduleModal, autoClose: e.target.value, error: undefined })
                  }
                  className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px]"
                />
                {scheduleModal.error && (
                  <div className="text-[12px] text-[#DC2626] font-medium mt-1">
                    {scheduleModal.error}
                  </div>
                )}
              </div>
              <p className="text-[11.5px] text-[#64748B]">
                Waktu mengikuti zona waktu sekolah. Kosongkan kedua kolom untuk tanpa jadwal. Selama <b>override manual</b> aktif, jadwal tidak dijalankan. Ujian berstatus Selesai tidak dapat dijadwalkan.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setScheduleModal(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = setExamSchedule(
                      scheduleModal.exam.id,
                      selectedClass,
                      scheduleModal.autoOpen,
                      scheduleModal.autoClose
                    );
                    if (!res.success) {
                      setScheduleModal({ ...scheduleModal, error: res.error });
                      return;
                    }
                    reloadData();
                    setScheduleModal(null);
                    showToast('SIMULASI: jadwal disimpan. Penjalan jadwal otomatis berada di backend (Stage 4).');
                  }}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Simpan jadwal
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Reset Override Manual (accReset - Prototype lines 1113-1125) */}
        {resetOverrideModal && selectedClass && (
          <ModalDialog
            isOpen={true}
            onClose={() => setResetOverrideModal(null)}
            title="Reset override manual?"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                <b>{resetOverrideModal.title}</b> - Kelas {selectedClass}
              </p>
              <p className="text-[13px] text-[#334155]">
                Keputusan manual Admin dihapus dan status akses diperbarui mengikuti jadwal otomatis saat ini.
              </p>
              <p className="text-[11.5px] text-[#64748B]">
                Status Selesai tidak terpengaruh oleh reset override.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetOverrideModal(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetOverrideExamAccess(resetOverrideModal.id, selectedClass);
                    reloadData();
                    setResetOverrideModal(null);
                    showToast('SIMULASI: override dihapus. Status mengikuti jadwal.');
                  }}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Reset override
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Tindakan Khusus Admin pada Ujian Selesai (accSpecial - Prototype lines 1083-1095) */}
        {specialActionModal && selectedClass && (
          <ModalDialog
            isOpen={true}
            onClose={() => setSpecialActionModal(null)}
            title="Tindakan khusus pada ujian selesai"
            maxWidth="max-w-md"
          >
            <div className="space-y-3">
              <p className="text-[13px] text-[#334155]">
                <b>{specialActionModal.exam.title}</b> · Kelas {selectedClass}
              </p>
              <p className="text-[12px] text-[#64748B]">
                Khusus Admin (D-34). Wajib menyertakan alasan yang dicatat permanen di Audit Log. Prototipe hanya mencatat ke riwayat; status tidak diubah.
              </p>
              <div>
                <label className="text-[12px] font-semibold text-[#334155] block mb-1">
                  Alasan tindakan khusus (wajib)
                </label>
                <textarea
                  rows={3}
                  value={specialActionModal.reason}
                  onChange={(e) =>
                    setSpecialActionModal({
                      ...specialActionModal,
                      reason: e.target.value,
                      error: undefined,
                    })
                  }
                  placeholder="Tuliskan alasan operasional"
                  className="w-full px-3 py-1.5 text-[13px] border border-[#CBD5E1] rounded-[6px]"
                />
                {specialActionModal.error && (
                  <div className="text-[12px] text-[#DC2626] font-medium mt-1">
                    {specialActionModal.error}
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSpecialActionModal(null)}
                  className="px-3.5 py-1.5 rounded-[6px] border border-[#CBD5E1] bg-white text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = recordSpecialAudit(
                      specialActionModal.exam.id,
                      selectedClass,
                      specialActionModal.reason
                    );
                    if (!res.success) {
                      setSpecialActionModal({ ...specialActionModal, error: res.error });
                      return;
                    }
                    reloadData();
                    setSpecialActionModal(null);
                    showToast('SIMULASI: tindakan khusus dicatat. Status tidak diubah oleh prototipe.');
                  }}
                  className="px-4 py-1.5 rounded-[6px] bg-[#DC2626] text-white text-[13px] font-semibold hover:bg-[#B91C1C]"
                >
                  Konfirmasi dan catat audit
                </button>
              </div>
            </div>
          </ModalDialog>
        )}

        {/* Modal Riwayat Akses Lengkap (accHist - Prototype line 1126-1129) */}
        {isHistModalOpen && (
          <ModalDialog
            isOpen={true}
            onClose={() => setIsHistModalOpen(false)}
            title="Riwayat perubahan akses"
            maxWidth="max-w-2xl"
          >
            <div className="space-y-4">
              <DataTable
                headers={['Waktu', 'Aktor', 'Tindakan', 'Alasan audit']}
                isEmpty={historyList.length === 0}
                emptyMessage="Belum ada perubahan akses pada sesi simulasi ini."
              >
                {historyList.map((h, i) => (
                  <tr key={i} className="hover:bg-[#F8FAFC]">
                    <td className="px-3 py-2 text-[12px] text-[#64748B] whitespace-nowrap">{h.time}</td>
                    <td className="px-3 py-2 text-[12px] font-medium text-[#0D1526] whitespace-nowrap">{h.actor}</td>
                    <td className="px-3 py-2 text-[12.5px] text-[#334155]">{h.action}</td>
                    <td className="px-3 py-2 text-[12px] text-[#64748B] italic">{h.reason || '—'}</td>
                  </tr>
                ))}
              </DataTable>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setIsHistModalOpen(false)}
                  className="px-4 py-1.5 rounded-[6px] bg-[#0D1526] text-white text-[13px] font-semibold hover:bg-[#1E293B]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </ModalDialog>
        )}
      </div>
    </AppShell>
  );
}

export default function AdminAccessControlPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 text-[#64748B] text-[13px]">
          Memuat kontrol akses ujian...
        </div>
      }
    >
      <AdminAccessControlInner />
    </Suspense>
  );
}