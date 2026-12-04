// ---------------------------------------------------------------------------
// Client-side "database". The JSON files in /public act as the seed data; any
// change (add / edit / delete / import / bank sync) is written back to a JSON
// blob in localStorage so the whole app stays client-side with no server.
// ---------------------------------------------------------------------------

import type { Income, Transaction } from '../types/Transaction';

export interface BankState {
  bank: string | null;
  lastSync: string | null; // yyyy-mm-dd
}

export interface Database {
  transactions: Transaction[];
  incomes: Income[];
  bank: BankState;
}

const KEY = 'budgetingby-db-v1';

export async function loadDatabase(): Promise<Database> {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.incomes)) {
        return parsed;
      }
    }
  } catch {
    // Corrupt storage — fall through and reseed.
  }
  const [transactions, incomes] = await Promise.all([
    fetch('./transactions.json').then(r => r.json()).catch(() => [] as Transaction[]),
    fetch('./incomes.json').then(r => r.json()).catch(() => [] as Income[]),
  ]);
  return { transactions, incomes, bank: { bank: null, lastSync: null } };
}

export function saveDatabase(db: Database): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Storage unavailable (private mode etc.) — the app still works in memory.
  }
}
