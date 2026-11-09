/**
 * Mock Dataset & State Manager untuk Layar Sistem Administrasi (W20, W21, W22, W04, W05)
 * Kepatuhan Arsitektur:
 * - D-07, D-43: Penguncian sesi operasional otomatis (default 16.00 WITA) tidak memutus ujian berjalan.
 * - D-39, D-59: Kendali status akses ujian per rombel kelas dikendalikan Admin secara sentral.
 * - D-10: Server time stamp authority untuk security events & audit logs.
 * - R-08: Format notifikasi sistem terpadu peran Guru vs Admin.
 */

export interface NotificationItem {
  id: string;
  roles: ('teacher' | 'admin')[];
  kind: 'Jawaban dikirim' | 'Perlu diperiksa' | 'Aktivitas ujian' | 'Jawaban terlambat' | 'Remedial' | 'Keamanan' | 'Akses ujian';
  read: boolean;
  t: string; // Title
  d: string; // Detail
  time: string;
  to: string; // Target URL
}

export interface AuditLogItem {
  id: string;
  serverTime: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
}

export interface SecurityEventItem {
  id: string;
  receivedTime: string;
  student: string;
  classGroup: string;
  examTitle: string;
  event: string;
  tone: 'caution' | 'critical' | 'neutral';
  note: string;
}

export interface SystemSettings {
  sessionStatus: 'OPEN' | 'LOCKED_MANUAL' | 'LOCKED_AUTO';
  lockTime: string;
  schoolName: string;
  timezone: string;
  schoolLogo: string | null;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    roles: ['teacher'],
    kind: 'Jawaban dikirim',
    read: false,
    t: 'Siswa mengirim jawaban',
    d: 'Fathir Ahmad Pratama · Kelas 4A · Latihan Matematika Bab Pecahan',
    time: 'Hari ini 09.12 WITA',
    to: '/teacher/monitoring',
  },
  {
    id: 'n2',
    roles: ['teacher'],
    kind: 'Perlu diperiksa',
    read: false,
    t: 'Jawaban menunggu pemeriksaan',
    d: 'Kelas 5A · Ulangan IPAS Siklus Air · 5 jawaban esai',
    time: 'Hari ini 08.47 WITA',
    to: '/teacher/grading',
  },
  {
    id: 'n3',
    roles: ['admin'],
    kind: 'Aktivitas ujian',
    read: true,
    t: 'Jawaban terlambat diterima server (LATE)',
    d: 'Dzaki Al-Fatih · Kelas 5A · dicatat dengan timestamp server',
    time: 'Kemarin 14.20 WITA',
    to: '/admin/audit',
  },
  {
    id: 'n3t',
    roles: ['teacher'],
    kind: 'Jawaban terlambat',
    read: false,
    t: 'Jawaban terlambat diterima server (LATE)',
    d: 'Dzaki Al-Fatih · Kelas 5A · 1 butir esai perlu diperiksa',
    time: 'Kemarin 14.20 WITA',
    to: '/teacher/grading',
  },
  {
    id: 'n4',
    roles: ['teacher'],
    kind: 'Remedial',
    read: true,
    t: 'Izin remedial dibuat',
    d: 'Cut Nyak Fakhira · Latihan Matematika Bab Pecahan',
    time: 'Kemarin 10.05 WITA',
    to: '/teacher/remedial',
  },
  {
    id: 'n5',
    roles: ['teacher'],
    kind: 'Keamanan',
    read: true,
    t: 'Indikasi perpindahan aplikasi',
    d: 'Fathir Ahmad Pratama · Kelas 4A · bukan bukti pasti kecurangan',
    time: 'Hari ini 09.03 WITA',
    to: '/teacher/monitoring',
  },
  {
    id: 'n8',
    roles: ['admin'],
    kind: 'Keamanan',
    read: true,
    t: 'Peristiwa keamanan ujian tercatat',
    d: 'Kelas 4A · Latihan Matematika Bab Pecahan · 1 indikasi',
    time: 'Hari ini 09.03 WITA',
    to: '/admin/audit',
  },
  {
    id: 'n6',
    roles: ['teacher'],
    kind: 'Akses ujian',
    read: false,
    t: 'Akses ujian berubah',
    d: 'Kelas 5A · Ulangan IPAS Siklus Air → Akses ditutup oleh Admin',
    time: 'Kemarin 15.30 WITA',
    to: '/teacher/exams',
  },
  {
    id: 'n7',
    roles: ['admin'],
    kind: 'Akses ujian',
    read: true,
    t: 'Ujian baru siap dibuka',
    d: 'Evaluasi Bahasa Indonesia · Kelas 3A · disiapkan Guru Contoh',
    time: '2 hari lalu',
    to: '/exams/access',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'a1',
    serverTime: 'Hari ini 08.31 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Konfigurasi jam penguncian operasional',
    entity: 'OperationalSession',
    detail: 'Penyesuaian jam penguncian 16.00 WITA (D-07)',
  },
  {
    id: 'a2',
    serverTime: 'Hari ini 09.00 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Buka akses ujian kelas',
    entity: 'ExamClassAccess',
    detail: 'Ujian Latihan Matematika Bab Pecahan dibuka untuk Kelas 4A',
  },
  {
    id: 'a3',
    serverTime: 'Hari ini 09.45 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Pemindahan rombel siswa (T-04)',
    entity: 'Student',
    detail: 'Pemindahan siswa Ahmad Fauzi dari Kelas 3A ke 3B',
  },
  {
    id: 'a4',
    serverTime: 'Hari ini 11.20 WITA',
    actor: 'Admin Sekolah (Ust. Aslam)',
    action: 'Penerbitan akun guru baru',
    entity: 'User (Teacher)',
    detail: 'Akun guru Ustadzah Halimah dibuat dengan sandi sementara (R-07)',
  },
  {
    id: 'a5',
    serverTime: 'Hari ini 14.45 WITA',
    actor: 'Ustadzah Fatimah, S.Pd.',
    action: 'Pemeriksaan & simpan skor esai',
    entity: 'Answer',
    detail: 'Pemeriksaan manual soal nomor #15 lembar jawaban Dzaki Al-Fatih',
  },
];

export const INITIAL_SECURITY_EVENTS: SecurityEventItem[] = [
  {
    id: 's1',
    receivedTime: 'Hari ini 09.03 WITA',
    student: 'Fathir Ahmad Pratama',
    classGroup: '4A',
    examTitle: 'Latihan Matematika Bab Pecahan',
    event: 'Perpindahan Aplikasi',
    tone: 'caution',
    note: 'Indikasi perpindahan fokus layar, bukan bukti pasti kecurangan',
  },
  {
    id: 's2',
    receivedTime: 'Kemarin 14.20 WITA',
    student: 'Dzaki Al-Fatih',
    classGroup: '5A',
    examTitle: 'Ulangan IPAS Siklus Air',
    event: 'Jawaban Terlambat (LATE)',
    tone: 'neutral',
    note: 'Jawaban diterima server setelah akses ditutup (14.20 WITA). Diskresi penilaian Guru (D-10)',
  },
];

export const INITIAL_SETTINGS: SystemSettings = {
  sessionStatus: 'OPEN',
  lockTime: '16.00',
  schoolName: 'SDIT AL-FARIH TANJUNG SELOR',
  timezone: 'Asia/Makassar (WITA — UTC+8)',
  schoolLogo: null,
};
