import { useMemo, useState } from 'react';
import { MonthlyBars, CategoryDonut, IncomeVsExpenses } from '../components/SpendingCharts';
import { addDaysISO, addMonthsISO, fmtMoney, monthKeyOf, monthLabel, prevMonthKey, shortMonth, todayISO } from '../lib/dates';
import { occurrencesThrough } from '../lib/income';
import type { Income, Transaction } from '../types/Transaction';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Spending report. Every figure and chart is computed from the current
 * transaction + income data, so it updates whenever a transaction or income
 * source is added, edited, or deleted. Month and year selects drive both charts.
 */
export default function Reports({ items, incomes }: { items: Transaction[]; incomes: Income[] }) {
  const monthKeysWithData = useMemo(() => Array.from(new Set(items.map(t => monthKeyOf(t.date)))).sort().reverse(), [items]);
  const years = useMemo(() => Array.from(new Set(items.map(t => t.date.slice(0, 4)))).sort().reverse(), [items]);
  const latest = monthKeysWithData[0] ?? monthKeyOf(todayISO());

  const [year, setYear] = useState(latest.slice(0, 4));
  const [month, setMonth] = useState(latest.slice(5));
  const period = `${year}-${month}`;
  const today = todayISO();

  // --- Statistics -----------------------------------------------------------

  const monthTx = useMemo(() => items.filter(t => monthKeyOf(t.date) === period), [items, period]);
  const monthTotal = monthTx.reduce((s, t) => s + t.amount, 0);
  const yearTotal = items.filter(t => t.date.startsWith(year)).reduce((s, t) => s + t.amount, 0);

  const weekStart = addDaysISO(today, -6);
  const weekTotal = items.filter(t => t.date >= weekStart && t.date <= today).reduce((s, t) => s + t.amount, 0);

  const catTotals = useMemo(() => {
    const totals = new Map<string, number>();
    for (const t of monthTx) totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
    return Array.from(totals.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [monthTx]);
  const largest = catTotals[0];

  // --- Chart data -----------------------------------------------------------

  const windowKeys = useMemo(() => {
    const keys = [period];
    for (let i = 0; i < 5; i++) keys.unshift(prevMonthKey(keys[0]));
    return keys;
  }, [period]);
  const projectedKey = addMonthsISO(period + '-01', 1).slice(0, 7);

  const monthlyData = windowKeys.map(k => ({
    month: shortMonth(k),
    total: items.filter(t => monthKeyOf(t.date) === k).reduce((s, t) => s + t.amount, 0),
    highlight: k === period,
  }));

  const incomeData = useMemo(() => {
    const currentMonth = monthKeyOf(today);
    // Include future payments up to one month past the projected month.
    const horizon = addMonthsISO(projectedKey + '-01', 2);
    const occ = occurrencesThrough(incomes, horizon, today);
    return [...windowKeys, projectedKey].map(k => ({
      month: (k > currentMonth ? shortMonth(k) + ' *' : shortMonth(k)),
      income: occ.filter(o => monthKeyOf(o.date) === k).reduce((s, o) => s + o.income.amount, 0),
      expenses: items.filter(t => monthKeyOf(t.date) === k).reduce((s, t) => s + t.amount, 0),
      projected: k > currentMonth,
    }));
  }, [incomes, items, windowKeys, projectedKey, today]);

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">UNDERSTAND YOUR HABITS</span>
          <h1>Spending report</h1>
          <p>A clearer picture of where your student budget goes.</p>
        </div>
        <div className="report-controls">
          <select className="category-select" value={month} onChange={e => setMonth(e.target.value)} aria-label="Month">
            {MONTH_NAMES.map((m, i) => <option key={m} value={pad(i + 1)}>{m}</option>)}
          </select>
          <select className="category-select" value={year} onChange={e => setYear(e.target.value)} aria-label="Year">
            {(years.length ? years : [year]).map(y => <option key={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="report-summary">
        <div><span>{monthLabel(period).toUpperCase()} SPENDING</span><strong>{fmtMoney(monthTotal)}</strong><small>{monthTx.length} transactions</small></div>
        <div className="summary-divider"/>
        <div><span>{year} SPENDING</span><strong>{fmtMoney(yearTotal)}</strong><small>Across the whole year</small></div>
        <div className="summary-divider"/>
        <div><span>LARGEST CATEGORY</span><strong>{largest ? largest.name : '—'}</strong><small>{largest ? `${fmtMoney(largest.value)} this month` : 'No spending recorded'}</small></div>
        <div className="summary-divider"/>
        <div><span>AVG. SPEND, LATEST WEEK</span><strong>{fmtMoney(weekTotal / 7)}</strong><small>{fmtMoney(weekTotal)} over the last 7 days</small></div>
      </div>

      <div className="charts-grid">
        <MonthlyBars data={monthlyData}/>
        <CategoryDonut data={catTotals}/>
      </div>

      <IncomeVsExpenses data={incomeData}/>

      <div className="insight-card">
        <span className="insight-icon">✦</span>
        <div>
          <strong>Your spending insight</strong>
          <p>
            {largest
              ? `${largest.name} is your largest category this month at ${fmtMoney(largest.value)}. `
              + `Comparing it against your income in the chart above is the quickest way to see if your budget is on track.`
              : 'No spending was recorded for this month. Pick a different month or add a transaction to see your habits here.'}
          </p>
        </div>
      </div>
      <p className="prototype-note">All figures are calculated live from your transaction and income data.</p>
    </>
  );
}
