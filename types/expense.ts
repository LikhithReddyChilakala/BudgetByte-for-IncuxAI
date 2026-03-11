export type Category = "Food" | "Rent" | "Books" | "Fun" | "Others";

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note?: string;
  date: string;
  originalCurrency: string;
}

export interface CurrencyRates {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}
