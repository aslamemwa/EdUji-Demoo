import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AccessStatus, ArrivalStatus, QuestionType } from '@/types';

export const SCHOOL_TIMEZONE = 'Asia/Makassar';

/** Penggabung class Tailwind tanpa konflik. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ============================================================================
// ZONA WAKTU WITA (D-29)
// ============================================================================
function toValidDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Format tanggal + jam dalam WITA, contoh: "3 Nov 2026, 19.30 WITA". */
export function formatWita(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return '-';
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: SCHOOL_TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
  return `${formatted} WITA`;
}

/** Format tanggal saja dalam WITA, contoh: "3 November 2026". */
export function formatWitaDate(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: SCHOOL_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Format jam saja dalam WITA, contoh: "19.30 WITA". */
export function formatWitaTime(value: string | Date | null | undefined): string {
  const date = toValidDate(value);
  if (!date) return '-';
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: SCHOOL_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${formatted} WITA`;
}

/**
 * Konversi nilai input <input type="datetime-local"> yang diisi dalam WITA
 * (UTC+8, tanpa DST) menjadi string ISO-8601 UTC untuk dikirim ke server.
 */
export function witaLocalInputToIso(localValue: string): string | undefined {
  if (!localValue) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(localValue);
  if (!match) return undefined;
  const [, y, mo, d, h, mi] = match;
  const utcMs = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h) - 8, Number(mi));
  return new Date(utcMs).toISOString();
}

// ============================================================================
// NORMALISASI KUNCI ALTERNATIF ISIAN SINGKAT (D-64)
// ============================================================================
/**
 * Selaras dengan QuestionsService.normalizeAltKeys di backend:
 * trim tiap elemen, buang string kosong, dan hapus duplikat case-insensitive
 * dengan mempertahankan kemunculan pertama.
 */
export function normalizeAltKeys(keys?: Array<string | null | undefined> | null): string[] {
  if (!keys || !Array.isArray(keys)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of keys) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
  }
  return result;
}

// ============================================================================
// SKOR & ANGKA
// ============================================================================
export function toNumber(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : null;
}

/** Format skor dengan maksimal 2 desimal gaya Indonesia; null menjadi "-". */
export function formatScore(value: number | string | null | undefined): string {
  const num = toNumber(value);
  if (num === null) return '-';
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(num);
}

/** Validasi skor butir: 0 ≤ skor ≤ bobot. */
export function isValidScore(score: number, weight: number | string | null | undefined): boolean {
  const max = toNumber(weight);
  if (!Number.isFinite(score) || score < 0) return false;
  if (max === null) return true;
  return score <= max;
}

/** Jumlahkan bobot butir soal. */
export function sumWeights(items: Array<{ weight?: number | string | null }>): number {
  return items.reduce((total, item) => total + (toNumber(item.weight) ?? 0), 0);
}

// ============================================================================
// LABEL BAHASA INDONESIA
// ============================================================================
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: 'Pilihan Ganda',
  TRUE_FALSE: 'Benar/Salah',
  SHORT_ANSWER: 'Jawaban Singkat',
  ESSAY: 'Esai',
};

/** Istilah baku status akses kelas (D-48). */
export const ACCESS_STATUS_LABELS: Record<AccessStatus, string> = {
  NOT_OPEN: 'Belum Dibuka',
  OPEN: 'Sedang Dibuka',
  ACCESS_CLOSED: 'Akses Ditutup',
  COMPLETED: 'Selesai',
};

export function attemptStateLabel(state: string | null | undefined): string {
  switch (state) {
    case 'NOT_STARTED':
      return 'Belum Mulai';
    case 'IN_PROGRESS':
      return 'Sedang Mengerjakan';
    case 'SUBMITTED':
      return 'Sudah Dikirim';
    default:
      return state || '-';
  }
}

export function arrivalStatusLabel(status: ArrivalStatus | null | undefined): string {
  if (status === 'LATE') return 'Diterima Terlambat';
  if (status === 'TIMELY' || status === 'ON_TIME') return 'Tepat Waktu';
  return status || '-';
}

export function remedialStatusLabel(status: string | null | undefined): string {
  switch (status) {
    case 'ACTIVE':
      return 'Izin Aktif';
    case 'USED':
      return 'Sudah Digunakan';
    case 'REVOKED':
      return 'Dicabut';
    case 'EXPIRED':
      return 'Kedaluwarsa';
    default:
      return status || '-';
  }
}

// ============================================================================
// PENANGANAN GALAT
// ============================================================================
export function getErrorMessage(err: unknown, fallback = 'Terjadi kesalahan. Silakan coba lagi.'): string {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const message = (err as { message?: unknown }).message;
    if (Array.isArray(message)) return message.join(', ');
    if (typeof message === 'string' && message.trim()) return message;
  }
  return fallback;
}

/** Bangun query string dari objek, melewati nilai kosong. */
export function buildQuery(params: Record<string, string | number | boolean | null | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    search.append(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

// ============================================================================
// BATAS UKURAN & VALIDASI BERKAS GAMBAR (D-72)
// ============================================================================
export const MAX_MEDIA_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_MEDIA_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateMediaFile(file: { size: number; type: string }): { valid: boolean; error?: string } {
  if (!ALLOWED_MEDIA_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Format gambar harus JPG, PNG, atau WebP.' };
  }
  if (file.size > MAX_MEDIA_FILE_SIZE) {
    return { valid: false, error: 'Ukuran gambar maksimal 5 MB.' };
  }
  return { valid: true };
}
