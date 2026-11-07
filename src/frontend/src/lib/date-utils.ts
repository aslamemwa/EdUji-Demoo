/**
 * Utility pemformatan tanggal resmi sekolah (SDIT Al-Farih / Waktu Indonesia Tengah - WITA)
 */

export function formatDateWita(dateInput?: string | Date | null): string {
  if (!dateInput) return '-';

  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    // Format tanggal Indonesia: 7 Nov 2026, 09:16 WITA
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];

    // Menggunakan offset WITA (UTC+8) jika valid
    // Menyesuaikan waktu lokal
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');

    return `${day} ${month} ${year}, ${hours}:${minutes} WITA`;
  } catch {
    return String(dateInput);
  }
}

export function formatDateOnlyWita(dateInput?: string | Date | null): string {
  if (!dateInput) return '-';

  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];

    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return String(dateInput);
  }
}
