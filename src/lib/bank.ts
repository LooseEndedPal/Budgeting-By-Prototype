// ---------------------------------------------------------------------------
// Demo bank sync. This simulates importing transactions from a Canadian bank:
// no real bank is contacted, the transactions are generated deterministically
// per bank + day so repeated syncs of the same day are stable.
// ---------------------------------------------------------------------------

import type { Category, Transaction } from '../types/Transaction';
import { addDaysISO } from './dates';

export const BANKS = ['RBC Royal Bank', 'TD Canada Trust', 'Scotiabank', 'BMO', 'CIBC'];

const MERCHANTS: Array<{ name: string; category: Category; min: number; max: number }> = [
  { name: 'TIM HORTONS', category: 'Food', min: 2.5, max: 8 },
  { name: 'PRESTO FARE', category: 'Transport', min: 3.25, max: 5.5 },
  { name: 'METRO GROCERY', category: 'Food', min: 25, max: 80 },
  { name: 'AMAZON.CA', category: 'Shopping', min: 10, max: 60 },
  { name: 'UBER TRIP', category: 'Transport', min: 9, max: 24 },
  { name: 'CAMPUS CAFE', category: 'Food', min: 4, max: 9 },
  { name: 'NETFLIX.COM', category: 'Entertainment', min: 12, max: 18 },
  { name: 'DOLLARAMA', category: 'Shopping', min: 5, max: 25 },
];

function seedFrom(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Simulated transactions for every day between fromISO and toISO (inclusive). */
export function generateBankTransactions(bank: string, fromISO: string, toISO: string, startId: number): Transaction[] {
  const out: Transaction[] = [];
  let id = startId;
  let d = fromISO;
  while (d <= toISO) {
    const rng = mulberry32(seedFrom(bank + d));
    const count = Math.floor(rng() * 4); // 0–3 purchases per day
    for (let i = 0; i < count; i++) {
      const m = MERCHANTS[Math.floor(rng() * MERCHANTS.length)];
      const amount = Math.round((m.min + rng() * (m.max - m.min)) * 100) / 100;
      out.push({
        id: id++,
        name: `${m.name} ${d.slice(5).replace('-', '/')}`,
        date: d,
        category: m.category,
        amount,
        details: `Imported from ${bank} (demo sync)`,
      });
    }
    d = addDaysISO(d, 1);
  }
  return out;
}
