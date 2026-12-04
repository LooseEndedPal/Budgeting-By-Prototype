import { LayoutDashboard, ReceiptText, ChartNoAxesCombined, GraduationCap, Wallet, Landmark, FileSpreadsheet } from 'lucide-react';
import type { Page } from '../types/Transaction';
export type { Page } from '../types/Transaction';

const items: Array<{ id: Page; label: string; icon: typeof ReceiptText }> = [
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'add', label: 'Add transaction', icon: LayoutDashboard },
  { id: 'reports', label: 'Spending report', icon: ChartNoAxesCombined },
  { id: 'income', label: 'Income', icon: Wallet },
  { id: 'bank', label: 'Bank sync', icon: Landmark },
  { id: 'data', label: 'Import / Export', icon: FileSpreadsheet },
];

export default function Sidebar({ page, onNavigate }: { page: Page; onNavigate: (p: Page) => void }) {
  return (
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><GraduationCap size={21}/></div><span>Budgeting<span className="brand-accent">By</span></span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{items.map(({ id, label, icon: Icon }) => (
        <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => onNavigate(id)}>
          <Icon size={18}/>{label}
        </button>
      ))}</nav>
      <div className="sidebar-bottom"><div className="avatar">JS</div><div><strong>Jamie Smith</strong><small>Student account</small></div><span className="dots">···</span></div>
    </aside>
  );
}
