import TransactionForm from '../components/TransactionForm';
import type { Transaction } from '../types/Transaction';

export default function AddTransaction({ onAdd }: { onAdd: (t: Transaction) => void }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">STAY ON TOP OF YOUR BUDGET</span>
          <h1>Add transaction</h1>
          <p>Enter the details of a purchase you've made. You'll stay on this page so you can record more.</p>
        </div>
      </div>
      <TransactionForm onAdd={onAdd}/>
    </>
  );
}
