// ---------------------------------------------------------------------------
// Date + money helpers shared across pages.
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Adds calendar months, clamping the day to the target month's length. */
export function addMonthsISO(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const total = y * 12 + (m - 1) + months;
  const yy = Math.floor(total / 12);
  const mm = (total % 12) + 1;
  const dim = new Date(yy, mm, 0).getDate();
  return `${yy}-${pad(mm)}-${pad(Math.min(d, dim))}`;
}

export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7);
}

export function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-CA', { month: 'long', year: 'numeric' });
}

export function shortMonth(key: string): string {
  const [, m] = key.split('-').map(Number);
  return new Date(2026, m - 1, 1).toLocaleDateString('en-CA', { month: 'short' });
}

export function prevMonthKey(key: string): string {
  return addMonthsISO(key + '-01', -1).slice(0, 7);
}

export function formatDate(iso: string): string {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-CA', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function fmtMoney(n: number): string {
  return n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
}
