// ---------------------------------------------------------------------------
// Spreadsheet import/export (CSV). Exports use the system headings; imports
// are validated against them and merged into the history (never replacing it).
// ---------------------------------------------------------------------------

import { CATEGORIES, type Category, type Transaction } from '../types/Transaction';

export const CSV_HEADERS = ['name', 'date', 'category', 'amount', 'details'] as const;

const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function transactionsToCsv(rows: Transaction[]): string {
  const lines = [CSV_HEADERS.join(',')];
  for (const t of rows) {
    lines.push([esc(t.name), t.date, t.category, t.amount.toFixed(2), esc(t.details ?? '')].join(','));
  }
  return lines.join('\n');
}

/** Minimal CSV parser that honours quoted fields. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some(f => f !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(f => f !== '')) rows.push(row);
  return rows;
}

export interface CsvImportResult {
  imported: Array<Omit<Transaction, 'id'>>;
  skipped: number;
  error: string | null;
}

export function parseTransactionsCsv(text: string): CsvImportResult {
  const rows = parseCsv(text.trim());
  if (!rows.length) return { imported: [], skipped: 0, error: 'The file appears to be empty.' };

  const header = rows[0].map(h => h.trim().toLowerCase());
  const idx = (k: string) => header.indexOf(k);
  const iName = idx('name');
  const iDate = idx('date');
  const iAmount = idx('amount');
  const iCategory = idx('category');
  const iDetails = idx('details');

  if (iName < 0 || iDate < 0 || iAmount < 0) {
    return { imported: [], skipped: 0, error: 'Missing required headings: name, date, amount.' };
  }

  const imported: Array<Omit<Transaction, 'id'>> = [];
  let skipped = 0;
  for (const r of rows.slice(1)) {
    const name = (r[iName] ?? '').trim();
    const date = (r[iDate] ?? '').trim();
    const amount = Number((r[iAmount] ?? '').replace(/[$,\s]/g, ''));
    if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !isFinite(amount) || amount <= 0) {
      skipped++;
      continue;
    }
    const rawCategory = iCategory >= 0 ? (r[iCategory] ?? '').trim() : 'Other';
    const category = (CATEGORIES.includes(rawCategory as Category) ? rawCategory : 'Other') as Category;
    imported.push({
      name,
      date,
      category,
      amount: Math.round(amount * 100) / 100,
      details: iDetails >= 0 ? (r[iDetails] ?? '').trim() : '',
    });
  }
  return { imported, skipped, error: null };
}
