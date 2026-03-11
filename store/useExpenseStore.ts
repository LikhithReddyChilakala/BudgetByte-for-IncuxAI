import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Expense } from "@/types/expense";

interface ExpenseState {
    expenses: Expense[];
    baseCurrency: string;
    rates: Record<string, number>;
    ratesLastFetched: number | null;
    addExpense: (expense: Omit<Expense, "id">) => void;
    removeExpense: (id: string) => void;
    setBaseCurrency: (currency: string) => void;
    setRates: (rates: Record<string, number>) => void;
}

export const useExpenseStore = create<ExpenseState>()(
    persist(
        (set) => ({
            expenses: [],
            baseCurrency: "USD",
            rates: {},
            ratesLastFetched: null,

            addExpense: (expenseData) => set((state) => ({
                expenses: [
                    {
                        ...expenseData,
                        id: crypto.randomUUID(),
                    },
                    ...state.expenses,
                ],
            })),

            removeExpense: (id) => set((state) => ({
                expenses: state.expenses.filter((e) => e.id !== id),
            })),

            setBaseCurrency: (currency) => set({ baseCurrency: currency }),

            setRates: (rates) => set({
                rates,
                ratesLastFetched: Date.now()
            }),
        }),
        {
            name: "budgetbyte-storage",
        }
    )
);
