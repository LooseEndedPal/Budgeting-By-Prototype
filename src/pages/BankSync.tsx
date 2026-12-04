import { useMemo } from 'react';
import { Landmark, RefreshCw } from 'lucide-react';
import { BANKS } from '../lib/bank';
import { fmtMoney, formatDate } from '../lib/dates';
import type { Transaction } from '../types/Transaction';

/**
 * Demo bank sync. The user can "connect" a well-known Canadian bank, pull
 * transactions manually with Sync now, and the app automatically imports new
 * transactions once per day while connected. No real bank is contacted.
 */
export default function BankSyncPage({ bank, lastSync, transactions, onConnect, onDisconnect, onSync }: {
  bank: string | null;
  lastSync: string | null;
  transactions: Transaction[];
  onConnect: (bank: string) => void;
  onDisconnect: () => void;
  onSync: () => void;
}) {
  const recentImports = useMemo(
    () => transactions.filter(t => t.details.includes('(demo sync)')).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8),
    [transactions]
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">KEEP EVERYTHING IN ONE PLACE</span>
          <h1>Bank sync</h1>
          <p>Pull your everyday banking into Budgeting By.</p>
        </div>
      </div>

      <div className="demo-note">
        <span>DEMO</span>
        <p>This prototype simulates a bank connection so you can see how syncing would work. No real bank is contacted and no credentials are collected.</p>
      </div>

      {!bank ? (
        <>
          <p className="section-intro">Choose your bank to get started.</p>
          <div className="bank-grid">
            {BANKS.map(b => (
              <div className="bank-card" key={b}>
                <div className="bank-icon"><Landmark size={20}/></div>
                <strong>{b}</strong>
                <button className="secondary-button" onClick={() => onConnect(b)}>Connect</button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <section className="panel bank-status">
            <div className="bank-icon"><Landmark size={20}/></div>
            <div>
              <strong>{bank}</strong>
              <small>Last synced {lastSync ? formatDate(lastSync) : 'never — use Sync now to pull your first transactions'}</small>
            </div>
            <div className="bank-actions">
              <button className="primary-button" onClick={onSync}><RefreshCw size={15}/> Sync now</button>
              <button className="secondary-button" onClick={onDisconnect}>Disconnect</button>
            </div>
          </section>
          <p className="sync-note">While your bank is connected, Budgeting By checks for new transactions automatically once a day. Imported transactions appear in your list and spending report right away.</p>

          {recentImports.length > 0 && (
            <section className="panel">
              <div className="panel-heading">
                <div><h3>Recent bank imports</h3><p>Latest transactions pulled from {bank}</p></div>
                <span className="count-pill">{recentImports.length} recent</span>
              </div>
              <ul className="income-list">
                {recentImports.map(t => (
                  <li key={t.id}>
                    <span className="type-dot" style={{ background: '#7b8fce' }}/>
                    <div><strong>{t.name}</strong><small>{formatDate(t.date)} · {t.category}</small></div>
                    <strong className="income-amount">-{fmtMoney(t.amount)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
