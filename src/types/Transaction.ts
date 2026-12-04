export type Category = 'Food' | 'Transport' | 'Books' | 'Entertainment' | 'Shopping' | 'Other';
export const CATEGORIES: Category[] = ['Food', 'Transport', 'Books', 'Entertainment', 'Shopping', 'Other'];

export interface Transaction {
  id: number;
  name: string;
  date: string; // yyyy-mm-dd
  category: Category;
  amount: number;
  details: string;
}

export type IncomeType = 'Job' | 'Scholarship' | 'Family support' | 'Freelance' | 'Other';
export const INCOME_TYPES: IncomeType[] = ['Job', 'Scholarship', 'Family support', 'Freelance', 'Other'];

export type IncomeRepeat = 'once' | 'weekly' | 'biweekly' | 'monthly';

export interface Income {
  id: number;
  name: string;
  type: IncomeType;
  amount: number;
  date: string; // first received / start date
  repeat: IncomeRepeat;
}

export type Page = 'transactions' | 'add' | 'edit' | 'reports' | 'income' | 'bank' | 'data';
