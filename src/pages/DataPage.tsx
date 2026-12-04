import { useMemo, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { CSV_HEADERS, parseTransactionsCsv, transactionsToCsv } from '../lib/csv';
import { monthLabel } from '../lib/dates';
import type { Transaction } from '../types/Transaction';

/**
 * Spreadsheet import/export. Exports use the system headings below; imports
 * are validated against them and merged into the history — never replacing it.
 */
export default function DataPage({ transactions, onImport }: {
  transactions: Transaction[];
  onImport: (rows: Array<Omit<Transaction, 'id'>>) => void;
}) {
  const [range, setRange] = useState('all');
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);

  const monthKeys = useMemo(() => Array.from(new Set(transactions.map(t => t.date.slice(0, 7)))).sort().reverse(), [transactions]);
  const years = useMemo(() => Array.from(new Set(transactions.map(t => t.date.slice(0, 4)))).sort().reverse(), [transactions]);

  function doExport() {
    const rows = range === 'all'
      ? transactions
      : transactions.filter(t => t.date.startsWith(range));
    if (!rows.length) { setMessage('There are no transactions to export for this range.'); return; }
    const csv = transactionsToCsv(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budgetingby-${range === 'all' ? 'all-transactions' : range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage(`Exported ${rows.length} transaction${rows.length === 1 ? '' : 's'} to ${a.download}.`);
  }

  async function doImport(file: File) {
    const text = await file.text();
    const { imported, skipped, error } = parseTransactionsCsv(text);
    if (error) { setMessage(error); return; }
    if (!imported.length) { setMessage('No valid rows were found in this file.'); return; }
    onImport(imported);
    setMessage(`Imported ${imported.length} transaction${imported.length === 1 ? '' : 's'}${skipped ? `, skipped ${skipped} invalid row${skipped === 1 ? '' : 's'}` : ''}. Your existing history was kept.`);
    if (fileInput.current) fileInput.current.value = '';
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR DATA, YOURS TO MOVE</span>
          <h1>Import / Export</h1>
          <p>Move your transaction history in and out of Budgeting By as a spreadsheet.</p>
        </div>
      </div>

      <div className="data-grid">
        <section className="panel data-panel">
          <div className="panel-heading"><div><h3>Export to spreadsheet</h3><p>Download your transactions as a CSV file</p></div></div>
          <label className="field-label-block">Range to export
            <select className="category-select" value={range} onChange={e => setRange(e.target.value)}>
              <option value="all">All time</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
              {monthKeys.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
          </label>
          <button className="primary-button" onClick={doExport}><Download size={15}/> Export CSV</button>
          <p className="data-note">Exports use the system headings shown on the right, so exported files can be re-imported later.</p>
        </section>

        <section className="panel data-panel">
          <div className="panel-heading"><div><h3>Import from spreadsheet</h3><p>Upload a CSV using the system headings</p></div></div>
          <table className="csv-headings">
            <thead><tr>{CSV_HEADERS.map(h => <th key={h}>{h.toUpperCase()}</th>)}</tr></thead>
            <tbody><tr><td>Lunch at campus cafe</td><td>2026-10-08</td><td>Food</td><td>11.75</td><td>Student centre food court</td></tr></tbody>
          </table>
          <label className="file-label">
            <Upload size={15}/> Choose CSV file…
            <input ref={fileInput} type="file" accept=".csv,text/csv" hidden onChange={e => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
            }}/>
          </label>
          <p className="data-note">Imported transactions are added to your history — your existing transactions are never replaced or removed.</p>
        </section>
      </div>
      {message && <p className="data-message" role="status">{message}</p>}
    </>
  );
}
