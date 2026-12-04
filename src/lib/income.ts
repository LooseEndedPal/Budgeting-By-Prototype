// ---------------------------------------------------------------------------
// Income occurrences: expand repeatable income into individual payments so
// the report can show received money AND projected payments one month ahead.
// ---------------------------------------------------------------------------

import { addDaysISO, addMonthsISO } from './dates';
import type { Income, IncomeRepeat } from '../types/Transaction';

export interface IncomeOccurrence {
  income: Income;
  date: string; // yyyy-mm-dd of this payment
  projected: boolean; // true when the payment date is in the future
}

function stepDate(iso: string, repeat: IncomeRepeat): string {
  if (repeat === 'weekly') return addDaysISO(iso, 7);
  if (repeat === 'biweekly') return addDaysISO(iso, 14);
  return addMonthsISO(iso, 1); // monthly
}

/** Every payment of every income source from its start date through `untilISO`. */
export function occurrencesThrough(incomes: Income[], untilISO: string, today: string): IncomeOccurrence[] {
  const out: IncomeOccurrence[] = [];
  for (const inc of incomes) {
    let d = inc.date;
    while (d <= untilISO) {
      out.push({ income: inc, date: d, projected: d > today });
      if (inc.repeat === 'once') break;
      d = stepDate(d, inc.repeat);
    }
  }
  return out;
}
