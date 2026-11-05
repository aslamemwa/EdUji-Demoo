import { formatWitaDateTime, formatWitaTime, cn } from './utils';

describe('Frontend Utils', () => {
  it('combines css class names cleanly with cn()', () => {
    expect(cn('px-2', 'py-1', { 'bg-emerald-500': true, 'text-white': false })).toBe(
      'px-2 py-1 bg-emerald-500',
    );
  });

  it('formats date and time accurately into WITA (Asia/Makassar)', () => {
    const utcString = '2026-11-03T08:00:00.000Z'; // 08:00 UTC = 16:00 WITA
    const formatted = formatWitaDateTime(utcString);
    expect(formatted).toContain('WITA');
    expect(formatted).toContain('16.00'); // ID format uses dot or colon
  });

  it('returns "-" for null or undefined dates', () => {
    expect(formatWitaDateTime(null)).toBe('-');
    expect(formatWitaTime(undefined)).toBe('-');
  });
});
