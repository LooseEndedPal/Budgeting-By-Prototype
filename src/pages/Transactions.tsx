import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, ArrowUpRight, Plus } from 'lucide-react';
import { fmtMoney, monthLabel } from '../lib/dates';
import { CATEGORIES, type Transaction } from '../types/Transaction';

/**
 * Transaction list. Filters default to "no month or year" (All time) and
 * "All categories"; because this page unmounts on navigation, the search bar
 * and filters reset whenever the user moves to a different page.
 */
export default function Transactions({ items, onSelect, onAdd }: {
  items: Transaction[];
  onSelect: (t: Transaction) => void;
  onAdd: () => void;
}) {
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('all');
  const [category, setCategory] = useState('All categories');

  // Period options are derived from the data: years, then individual months.
  const monthKeys = useMemo(() => Array.from(new Set(items.map(t => t.date.slice(0, 7)))).sort().reverse(), [items]);
  const years = useMemo(() => Array.from(new Set(items.map(t => t.date.slice(0, 4)))).sort().reverse(), [items]);
  const periodLabel = period === 'all' ? 'All time'
    : period.length === 4 ? period
    : monthLabel(period);

  const filtered = useMemo(() => items
    .filter(t => {
      const matchesPeriod = period === 'all' || t.date.startsWith(period);
      const matchesCategory = category === 'All categories' || t.category === category;
      const q = search.trim().toLowerCase();
      const matchesSearch = !q || t.name.toLowerCase().includes(q) || (t.details ?? '').toLowerCase().includes(q);
      return matchesPeriod && matchesCategory && matchesSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date)),
    [items, period, category, search]);

  const total = filtered.reduce((s, t) => s + t.amount, 0);

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR MONEY, IN ONE PLACE</span>
          <h1>Transactions</h1>
          <p>Keep an eye on your spending, one transaction at a time.</p>
        </div>
        <button className="primary-button" onClick={onAdd}><Plus size={17}/> Add transaction</button>
      </div>

      <div className="stats-row">
        <div className="stat-card"><span className="stat-label">{periodLabel} transactions</span><strong>{filtered.length}</strong><small>Recorded purchases</small></div>
        <div className="stat-card"><span className="stat-label">Total spending</span><strong>{fmtMoney(total)}</strong><small>For selected period</small></div>
        <div className="stat-card"><span className="stat-label">Average purchase</span><strong>{fmtMoney(filtered.length ? total / filtered.length : 0)}</strong><small>Per transaction</small></div>
      </div>

      <section className="panel transactions-panel">
        <div className="panel-heading">
          <div><h3>Transaction history</h3><p>Click any transaction to see more details, edit, or delete.</p></div>
          <span className="count-pill">{filtered.length} records</span>
        </div>
        <div className="filters">
          <div className="search-box"><Search size={17}/><input placeholder="Search transactions..." value={search} onChange={e => setSearch(e.target.value)}/></div>
          <div className="filter-select"><SlidersHorizontal size={15}/>
            <select value={period} onChange={e => setPeriod(e.target.value)} aria-label="Period">
              <option value="all">All time</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
              {monthKeys.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
          </div>
          <select className="category-select" value={category} onChange={e => setCategory(e.target.value)} aria-label="Category">
            <option>All categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>TRANSACTION</th><th>DATE</th><th>CATEGORY</th><th className="align-right">AMOUNT</th><th></th></tr></thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id} onClick={() => onSelect(t)} className="transaction-row">
                  <td><div className="transaction-name">
                    <span className={`category-icon ${t.category.toLowerCase()}`}>{t.category === 'Food' ? '☕' : t.category === 'Transport' ? '↗' : t.category === 'Books' ? '▤' : t.category === 'Entertainment' ? '♫' : t.category === 'Shopping' ? '◇' : '＋'}</span>
                    <span><strong>{t.name}</strong><small>{t.details}</small></span>
                  </div></td>
                  <td>{new Date(t.date + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td><span className="category-pill">{t.category}</span></td>
                  <td className="align-right amount">-${t.amount.toFixed(2)}</td>
                  <td><ArrowUpRight size={16} className="row-arrow"/></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <div className="empty-state"><Search size={24}/><strong>No transactions found</strong><span>Try changing your search or filters.</span></div>}
        </div>
      </section>
    </>
  );
}
