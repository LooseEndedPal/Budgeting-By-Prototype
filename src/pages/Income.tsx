import { useMemo, useState } from 'react';
import { occurrencesThrough } from '../lib/income';
import { addDaysISO, fmtMoney, formatDate, monthKeyOf, todayISO } from '../lib/dates';
import { INCOME_TYPES, type Income, type IncomeRepeat, type IncomeType } from '../types/Transaction';

const REPEATS: Array<{ value: IncomeRepeat; label: string }> = [
  { value: 'once', label: 'Does not repeat' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Every 2 weeks' },
  { value: 'monthly', label: 'Monthly' },
];

const TYPE_COLORS: Record<IncomeType, string> = {
  Job: '#80b7a3',
  Scholarship: '#7b8fce',
  'Family support': '#e5b66c',
  Freelance: '#b49ad8',
  Other: '#a9b1bd',
};

/**
 * Income tracker: add income with a type and repeat setting, see payments
 * received so far, and see future payments one month out.
 */
export default function IncomePage({ incomes, onAdd }: { incomes: Income[]; onAdd: (i: Income) => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<IncomeType>('Job');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [repeat, setRepeat] = useState<IncomeRepeat>('monthly');
  const [error, setError] = useState('');

  const today = todayISO();
  const horizon = addDaysISO(today, 31); // "1 months time"

  const occ = useMemo(() => occurrencesThrough(incomes, horizon, today), [incomes, horizon, today]);
  const received = useMemo(() => occ.filter(o => o.date <= today).sort((a, b) => b.date.localeCompare(a.date)), [occ, today]);
  const upcoming = useMemo(() => occ.filter(o => o.date > today).sort((a, b) => a.date.localeCompare(b.date)), [occ, today]);

  const receivedThisMonth = received.filter(o => monthKeyOf(o.date) === monthKeyOf(today)).reduce((s, o) => s + o.income.amount, 0);
  const upcomingTotal = upcoming.reduce((s, o) => s + o.income.amount, 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError('Please give this income a name.');
    if (!amount || Number.isNaN(Number(amount)) || Number(amount) <= 0) return setError('Please enter an amount greater than zero.');
    setError('');
    onAdd({ id: Date.now(), name: name.trim(), type, amount: Math.round(Number(amount) * 100) / 100, date, repeat });
    setName('');
    setAmount('');
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">MONEY IN, NOT JUST OUT</span>
          <h1>Income</h1>
          <p>Track what's coming in alongside what goes out.</p>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card"><span className="stat-label">Received this month</span><strong>{fmtMoney(receivedThisMonth)}</strong><small>Payments so far</small></div>
        <div className="stat-card"><span className="stat-label">Expected next month</span><strong>{fmtMoney(upcomingTotal)}</strong><small>{upcoming.length} upcoming payment{upcoming.length === 1 ? '' : 's'}</small></div>
        <div className="stat-card"><span className="stat-label">Income sources</span><strong>{incomes.length}</strong><small>Jobs, scholarships, other</small></div>
      </div>

      <div className="income-layout">
        <form className="transaction-form" onSubmit={submit} noValidate>
          <label>Income name<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Part-time job at the library"/></label>
          <div className="form-row">
            <label>Type of income
              <select value={type} onChange={e => setType(e.target.value as IncomeType)}>
                {INCOME_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label>Amount (CAD)<div className="money-input"><span>$</span><input type="number" min="0.01" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00"/></div></label>
          </div>
          <div className="form-row">
            <label>First received<input type="date" value={date} onChange={e => setDate(e.target.value)}/></label>
            <label>Repeats
              <select value={repeat} onChange={e => setRepeat(e.target.value as IncomeRepeat)}>
                {REPEATS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button className="primary-button" type="submit">Add income <span>→</span></button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <p className="success-message">Repeatable income keeps generating payments — upcoming ones appear on the right and in your spending report.</p>
        </form>

        <div className="income-lists">
          <section className="panel">
            <div className="panel-heading">
              <div><h3>Income received</h3><p>Payments received up to today</p></div>
              <span className="count-pill">{received.length}</span>
            </div>
            <ul className="income-list">
              {received.slice(0, 12).map(o => (
                <li key={`${o.income.id}-${o.date}`}>
                  <span className="type-dot" style={{ background: TYPE_COLORS[o.income.type] }}/>
                  <div><strong>{o.income.name}</strong><small>{o.income.type} · {formatDate(o.date)}</small></div>
                  <strong className="income-amount">+{fmtMoney(o.income.amount)}</strong>
                </li>
              ))}
              {!received.length && <div className="empty-state"><strong>No income yet</strong><span>Add your first income source on the left.</span></div>}
            </ul>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div><h3>Upcoming payments</h3><p>Falling due within the next month</p></div>
              <span className="count-pill">{upcoming.length}</span>
            </div>
            <ul className="income-list">
              {upcoming.slice(0, 12).map(o => (
                <li key={`${o.income.id}-${o.date}`}>
                  <span className="type-dot" style={{ background: TYPE_COLORS[o.income.type] }}/>
                  <div><strong>{o.income.name}</strong><small>{o.income.type} · due {formatDate(o.date)}</small></div>
                  <strong className="income-amount">+{fmtMoney(o.income.amount)}</strong>
                </li>
              ))}
              {!upcoming.length && <div className="empty-state"><strong>No upcoming payments</strong><span>Add repeatable income to see future payments.</span></div>}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
