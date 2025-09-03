
export type TransactionType = "income" | "expense";

export interface Transaction {
  id: string;
  date: string; // ISO string
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Budget {
  overallBudget: number;
  categoryBudgets: Record<string, number>; // categoryId -> budgetAmount
}

export interface AppData {
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-food", name: "Food" },
  { id: "cat-rent", name: "Rent" },
  { id: "cat-travel", name: "Travel" },
  { id: "cat-utilities", name: "Utilities" },
  { id: "cat-misc", name: "Miscellaneous" },
];

export const DEFAULT_BUDGETS: Budget = {
  overallBudget: 1000,
  categoryBudgets: {},
};
