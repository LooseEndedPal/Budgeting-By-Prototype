import { useState } from 'react';
import { X, CalendarDays, Tag, Wallet, Pencil, Trash2 } from 'lucide-react';
import type { Transaction } from '../types/Transaction';

export default function TransactionModal({ item, onClose, onEdit, onDelete }: {
  item: Transaction;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section className="modal" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-head"><div><span className="eyebrow">TRANSACTION DETAILS</span><h2>{item.name}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X/></button></div>
        <div className="modal-amount">${item.amount.toFixed(2)}</div>
        <div className="detail-grid">
          <div><CalendarDays/><small>Date</small><strong>{new Date(item.date + 'T12:00:00').toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' })}</strong></div>
          <div><Tag/><small>Category</small><strong>{item.category}</strong></div>
          <div><Wallet/><small>Amount</small><strong>${item.amount.toFixed(2)}</strong></div>
        </div>
        <div className="notes"><small>NOTES</small><p>{item.details || 'No additional details provided.'}</p></div>
        {confirming ? (
          <div className="confirm-box" role="alertdialog" aria-label="Confirm delete">
            <p>Are you sure you want to delete this transaction? This cannot be undone.</p>
            <div className="confirm-actions">
              <button className="primary-button" onClick={onDelete}>Yes, delete</button>
              <button className="secondary-button" onClick={() => setConfirming(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="form-actions modal-actions">
            <button className="secondary-button" onClick={onEdit}><Pencil size={15}/> Edit</button>
            <button className="secondary-button delete-button" onClick={() => setConfirming(true)}><Trash2 size={15}/> Delete</button>
            <button className="primary-button" onClick={onClose}>Done</button>
          </div>
        )}
      </section>
    </div>
  );
}
