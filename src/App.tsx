import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Sparkles } from 'lucide-react';
import Sidebar from './components/Sidebar';
import TransactionModal from './components/TransactionModal';
import Transactions from './pages/Transactions';
import AddTransaction from './pages/AddTransaction';
import EditTransaction from './pages/EditTransaction';
import Reports from './pages/Reports';
import IncomePage from './pages/Income';
import BankSyncPage from './pages/BankSync';
import DataPage from './pages/DataPage';
import { loadDatabase, saveDatabase, type Database } from './lib/storage';
import { generateBankTransactions } from './lib/bank';
import { addDaysISO, todayISO } from './lib/dates';
import type { Income, Page, Transaction } from './types/Transaction';
import './styles.css';

const PAGE_LABELS: Record<Page, string> = {
  transactions: 'Transactions',
  add: 'Add transaction',
  edit: 'Edit transaction',
  reports: 'Spending report',
  income: 'Income',
  bank: 'Bank sync',
  data: 'Import / Export',
};

export default function App() {
  const [page, setPage] = useState<Page>('transactions');
  const [db, setDb] = useState<Database | null>(null);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  function showToast(msg: string) {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  }

  function apply(next: Database) {
    setDb(next);
    saveDatabase(next); // the JSON "database" updates on every change
  }

  useEffect(() => {
    loadDatabase().then(initial => {
      // Bank sync RQ2: automatically update the transaction list every day.
      const today = todayISO();
      if (initial.bank.bank && initial.bank.lastSync && initial.bank.lastSync < today) {
        const from = addDaysISO(initial.bank.lastSync, 1);
        const txns = generateBankTransactions(initial.bank.bank, from, today, Date.now());
        const next: Database = {
          ...initial,
          transactions: [...txns, ...initial.transactions].sort((a, b) => b.date.localeCompare(a.date)),
          bank: { ...initial.bank, lastSync: today },
        };
        apply(next);
        showToast(`Daily bank sync imported ${txns.length} new transaction${txns.length === 1 ? '' : 's'}.`);
      } else {
        apply(initial);
      }
    });
  }, []);

  // Transaction CRUD ----------------------------------------------------------

  function add(t: Transaction) {
    if (!db) return;
    apply({ ...db, transactions: [t, ...db.transactions] });
    showToast(`Added "${t.name}".`); // user stays on the Add page to record more
  }

  function update(t: Transaction) {
    if (!db) return;
    apply({ ...db, transactions: db.transactions.map(item => (item.id === t.id ? t : item)) });
    setEditing(null);
    setSelected(null);
    setPage('transactions'); // back to the transaction list after editing
  }

  function remove(t: Transaction) {
    if (!db) return;
    apply({ ...db, transactions: db.transactions.filter(item => item.id !== t.id) });
    setSelected(null);
    showToast(`Deleted "${t.name}".`);
  }

  function startEditing(t: Transaction) {
    setEditing(t);
    setSelected(null);
    setPage('edit');
  }

  // Spreadsheet ----------------------------------------------------------------

  function importTransactions(rows: Array<Omit<Transaction, 'id'>>) {
    if (!db) return;
    const txns = rows.map((r, i) => ({ ...r, id: Date.now() + i }));
    // Merge — never replace the existing history (Spreadsheet RQ4).
    apply({
      ...db,
      transactions: [...txns, ...db.transactions].sort((a, b) => b.date.localeCompare(a.date)),
    });
    showToast(`Imported ${txns.length} transaction${txns.length === 1 ? '' : 's'} from spreadsheet.`);
  }

  // Income -----------------------------------------------------------------------

  function addIncome(inc: Income) {
    if (!db) return;
    apply({ ...db, incomes: [...db.incomes, inc] });
    showToast(`Added income "${inc.name}".`);
  }

  // Bank sync ---------------------------------------------------------------------

  function connectBank(bank: string) {
    if (!db) return;
    apply({ ...db, bank: { ...db.bank, bank } });
    showToast(`Connected to ${bank} (demo).`);
  }

  function disconnectBank() {
    if (!db) return;
    apply({ ...db, bank: { bank: null, lastSync: null } });
    showToast('Bank disconnected.');
  }

  function syncBank() {
    if (!db || !db.bank.bank) return;
    const to = todayISO();
    const from = db.bank.lastSync ? addDaysISO(db.bank.lastSync, 1) : addDaysISO(to, -13);
    if (from > to) {
      showToast('Your bank is already up to date.');
      return;
    }
    const txns = generateBankTransactions(db.bank.bank, from, to, Date.now());
    apply({
      ...db,
      transactions: [...txns, ...db.transactions].sort((a, b) => b.date.localeCompare(a.date)),
      bank: { ...db.bank, lastSync: to },
    });
    showToast(
      txns.length
        ? `Synced ${txns.length} new transaction${txns.length === 1 ? '' : 's'} from ${db.bank.bank}.`
        : `No new transactions found at ${db.bank.bank}.`
    );
  }

  // Render ----------------------------------------------------------------------

  const items = db?.transactions ?? [];

  return (
    <div className="app-shell">
      <Sidebar page={page === 'edit' ? 'add' : page} onNavigate={p => { setEditing(null); setPage(p); }} />
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{PAGE_LABELS[page]}</strong></div>
          <div className="topbar-right"><span className="semester"><Sparkles size={14}/> Fall semester</span><button className="bell-button" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-user"><div className="avatar small-avatar">JS</div><ChevronDown size={15}/></div></div>
        </header>
        <div className="content">
          {toast && <div className="toast" role="status">{toast}</div>}
          {!db ? <div className="loading">Loading your transactions...</div>
            : page === 'transactions' ? <Transactions items={items} onSelect={setSelected} onAdd={() => { setEditing(null); setPage('add'); }} />
            : page === 'add' ? <AddTransaction onAdd={add}/>
            : page === 'edit' ? (editing
                ? <EditTransaction initial={editing} onUpdate={update}/>
                : <Transactions items={items} onSelect={setSelected} onAdd={() => { setEditing(null); setPage('add'); }}/>)
            : page === 'reports' ? <Reports items={items} incomes={db.incomes}/>
            : page === 'income' ? <IncomePage incomes={db.incomes} onAdd={addIncome}/>
            : page === 'bank' ? <BankSyncPage bank={db.bank.bank} lastSync={db.bank.lastSync} transactions={items} onConnect={connectBank} onDisconnect={disconnectBank} onSync={syncBank}/>
            : <DataPage transactions={items} onImport={importTransactions}/>}
        </div>
        <footer className="footer">Made for student life <span>·</span> Budgeting By prototype</footer>
      </main>
      {selected && db && (
        <TransactionModal
          item={selected}
          onClose={() => setSelected(null)}
          onEdit={() => startEditing(selected)}
          onDelete={() => remove(selected)}
        />
      )}
    </div>
  );
}
