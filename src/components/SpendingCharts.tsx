import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { fmtMoney } from '../lib/dates';
import type { Category } from '../types/Transaction';

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#7b8fce',
  Transport: '#80b7a3',
  Books: '#e5b66c',
  Entertainment: '#b49ad8',
  Shopping: '#e58f83',
  Other: '#a9b1bd',
};

/** Bar graph of monthly spending (last 6 months ending at the selected month). */
export function MonthlyBars({ data }: { data: Array<{ month: string; total: number; highlight?: boolean }> }) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading"><div><h3>Monthly spending</h3><p>Spending over the last six months</p></div><span className="chart-note">CAD</span></div>
      <div className="bar-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4"/>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8992a2', fontSize: 12 }}/>
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8992a2', fontSize: 11 }} tickFormatter={v => `$${v}`}/>
            <Tooltip formatter={v => [fmtMoney(Number(v)), 'Spent']}/>
            <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={38}>
              {data.map((d, i) => <Cell key={i} fill={d.highlight ? '#7185c3' : '#aab6dd'}/>)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

/** Donut of spending by category for the selected month. */
export function CategoryDonut({ data }: { data: Array<{ name: string; value: number }> }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <section className="panel chart-panel">
      <div className="panel-heading"><div><h3>Spending by category</h3><p>Category breakdown for the selected month</p></div></div>
      <div className="donut-wrap">
        <div className="donut">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3} stroke="none">
                {data.map(c => <Cell key={c.name} fill={CATEGORY_COLORS[c.name as Category] ?? '#a9b1bd'}/>)}
              </Pie>
              <Tooltip formatter={v => fmtMoney(Number(v))}/>
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center"><strong>{fmtMoney(total)}</strong><small>Total spent</small></div>
        </div>
        <div className="legend">
          {data.map(c => (
            <div key={c.name}>
              <span><i style={{ background: CATEGORY_COLORS[c.name as Category] ?? '#a9b1bd' }}/>{c.name}</span>
              <strong>{fmtMoney(c.value)}</strong>
            </div>
          ))}
          {!data.length && <p className="legend-empty">No spending recorded for this month.</p>}
        </div>
      </div>
    </section>
  );
}

/** Income received vs expenses made, including projected income one month forward. */
export function IncomeVsExpenses({ data }: { data: Array<{ month: string; income: number; expenses: number; projected?: boolean }> }) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading"><div><h3>Income vs expenses</h3><p>Money in and out over the last six months — plus projected income one month ahead</p></div></div>
      <div className="bar-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4"/>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8992a2', fontSize: 12 }}/>
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8992a2', fontSize: 11 }} tickFormatter={v => `$${v}`}/>
            <Tooltip formatter={(v, name) => [fmtMoney(Number(v)), String(name)]}/>
            <Legend wrapperStyle={{ fontSize: 11 }}/>
            <Bar dataKey="income" name="Income" fill="#80b7a3" radius={[5, 5, 0, 0]} maxBarSize={22}/>
            <Bar dataKey="expenses" name="Expenses" fill="#e58f83" radius={[5, 5, 0, 0]} maxBarSize={22}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="chart-footnote">* Months in the future show projected income payments based on your repeat settings.</p>
    </section>
  );
}
