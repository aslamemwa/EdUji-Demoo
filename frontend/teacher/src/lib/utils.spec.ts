import {
  cn,
  formatScore,
  formatWita,
  formatWitaDate,
  formatWitaTime,
  isValidScore,
  normalizeAltKeys,
  sumWeights,
  validateMediaFile,
  witaLocalInputToIso,
  MAX_MEDIA_FILE_SIZE,
} from './utils';

describe('Utils Specification (ST4-12 Teacher Portal)', () => {
  describe('Lokalisasi Waktu WITA Asia/Makassar (D-29)', () => {
    it('memformat timestamp UTC ke dalam teks berlabel WITA', () => {
      // 2026-11-03T02:00:00.000Z adalah jam 10:00 WITA (+8)
      const iso = '2026-11-03T02:00:00.000Z';
      const formatted = formatWita(iso);
      expect(formatted).toContain('WITA');
      expect(formatted).toContain('2026');
    });

    it('mengembalikan tanda strip untuk nilai tanggal kosong', () => {
      expect(formatWita(null)).toBe('-');
      expect(formatWita(undefined)).toBe('-');
      expect(formatWita('')).toBe('-');
    });

    it('memformat tanggal saja dengan format Indonesia', () => {
      const iso = '2026-11-03T02:00:00.000Z';
      const dateText = formatWitaDate(iso);
      expect(dateText).toContain('3');
      expect(dateText).toContain('November');
      expect(dateText).toContain('2026');
    });

    it('memformat jam saja dengan format WITA', () => {
      const iso = '2026-11-03T02:30:00.000Z';
      const timeText = formatWitaTime(iso);
      expect(timeText).toContain('10');
      expect(timeText).toContain('30');
      expect(timeText).toContain('WITA');
    });

    it('mengonversi datetime-local WITA ke format UTC ISO-8601 secara akurat', () => {
      // Input 17:00 WITA di tanggal 4 Nov 2026 -> 09:00 UTC
      const localInput = '2026-11-04T17:00';
      const iso = witaLocalInputToIso(localInput);
      expect(iso).toBe('2026-11-04T09:00:00.000Z');
    });
  });

  describe('Normalisasi Kunci Jawaban Singkat alt_keys (D-64)', () => {
    it('membuang string kosong, spasi berlebih, dan menduplikasi secara case-insensitive', () => {
      const raw = ['  Mataram  ', 'mataram', '', '   ', 'Bima', 'BIMA', 'bima', ' Lombok Tengah '];
      const normalized = normalizeAltKeys(raw);
      expect(normalized).toEqual(['Mataram', 'Bima', 'Lombok Tengah']);
    });

    it('menangani input array null atau undefined dengan aman', () => {
      expect(normalizeAltKeys(null)).toEqual([]);
      expect(normalizeAltKeys(undefined)).toEqual([]);
      expect(normalizeAltKeys([])).toEqual([]);
    });
  });

  describe('Validasi Skor & Kalkulasi Bobot Ujian', () => {
    it('memvalidasi skor butir tidak melebihi bobot maksimum', () => {
      expect(isValidScore(5, 10)).toBe(true);
      expect(isValidScore(10, 10)).toBe(true);
      expect(isValidScore(0, 10)).toBe(true);
      expect(isValidScore(11, 10)).toBe(false);
      expect(isValidScore(-1, 10)).toBe(false);
    });

    it('menghitung akumulasi total bobot butir soal ujian', () => {
      const items = [{ weight: 2 }, { weight: '2.5' }, { weight: 3 }, { weight: null }];
      const total = sumWeights(items);
      expect(total).toBe(7.5);
    });

    it('memformat angka skor ke format desimal lokal', () => {
      expect(formatScore(85.5)).toBe('85,5');
      expect(formatScore(100)).toBe('100');
      expect(formatScore(null)).toBe('-');
    });
  });

  describe('Penggabung Kelas Tailwind cn()', () => {
    it('menggabungkan class dan menyelesaikan konflik tailwind', () => {
      const result = cn('px-2 py-1', 'bg-red-500', 'bg-emerald-600', false && 'hidden');
      expect(result).toBe('px-2 py-1 bg-emerald-600');
    });
  });

  describe('Validasi Batas Ukuran & Format Berkas Media Gambar (D-72)', () => {
    it('menerima berkas gambar dengan ukuran di bawah 5 MB', () => {
      const file = { size: 2 * 1024 * 1024, type: 'image/png' };
      const res = validateMediaFile(file);
      expect(res.valid).toBe(true);
      expect(res.error).toBeUndefined();
    });

    it('menerima berkas gambar dengan ukuran tepat 5 MB (boundary 5 * 1024 * 1024 byte)', () => {
      const file = { size: 5 * 1024 * 1024, type: 'image/jpeg' };
      const res = validateMediaFile(file);
      expect(res.valid).toBe(true);
      expect(res.error).toBeUndefined();
    });

    it('menolak berkas gambar dengan ukuran di atas 5 MB (D-72 limit)', () => {
      const file = { size: 5 * 1024 * 1024 + 1, type: 'image/png' };
      const res = validateMediaFile(file);
      expect(res.valid).toBe(false);
      expect(res.error).toBe('Ukuran gambar maksimal 5 MB.');
    });

    it('menolak format berkas selain JPG, PNG, atau WebP', () => {
      const file = { size: 1024, type: 'image/gif' };
      const res = validateMediaFile(file);
      expect(res.valid).toBe(false);
      expect(res.error).toBe('Format gambar harus JPG, PNG, atau WebP.');
    });
  });
});
