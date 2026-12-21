// Utility to format ISO date strings (e.g. "2026-11-03")
// into Month Day highlighted (e.g. "NOVEMBER 3") and year in small (e.g. "2026")

export const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];

export function formatSectionDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    return { main: dateStr || '', year: '', full: dateStr || '', raw: dateStr || '' };
  }
  const parts = dateStr.trim().split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    const y = parseInt(year, 10);
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const monthName = MONTH_NAMES[m - 1] || `MONTH ${m}`;
      return {
        main: `${monthName} ${d}`,
        year: `${y}`,
        full: `${monthName} ${d}, ${y}`,
        raw: dateStr
      };
    }
  }
  return { main: dateStr, year: '', full: dateStr, raw: dateStr };
}

