import TransactionForm from '../components/TransactionForm';
import type { Transaction } from '../types/Transaction';

export default function EditTransaction({ initial, onUpdate }: { initial: Transaction; onUpdate: (t: Transaction) => void }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">UPDATE YOUR RECORD</span>
          <h1>Edit transaction</h1>
          <p>Change the details of this purchase. Saving returns you to your transaction list.</p>
        </div>
      </div>
      <TransactionForm initial={initial} submitLabel="Save changes" onAdd={onUpdate}/>
    </>
  );
}
