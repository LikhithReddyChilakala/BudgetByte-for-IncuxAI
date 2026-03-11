import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Expense } from "@/types/expense";
import { convertAmount } from "@/lib/currency";

interface ExpenseState {
    expenses: Expense[];
    baseCurrency: string;
    rates: Record<string, number>;
    ratesLastFetched: number | null;
    hoveredCategory: string | null;
    lastAddedExpense: Expense | null;
    addExpense: (expense: Omit<Expense, "id">) => void;
    removeExpense: (id: string) => void;
    setBaseCurrency: (currency: string) => void;
    setRates: (rates: Record<string, number>) => void;
    setHoveredCategory: (category: string | null) => void;
    undoLastExpense: () => void;
    getCategoryTotals: () => Record<string, number>;
}

export const useExpenseStore = create<ExpenseState>()(
    persist(
        (set, get) => ({
            expenses: [],
            baseCurrency: "INR",
            rates: {},
            ratesLastFetched: null,
            hoveredCategory: null,
            lastAddedExpense: null,

            addExpense: (expenseData) => set((state) => {
                const newExpense = {
                    ...expenseData,
                    id: crypto.randomUUID(),
                };
                return {
                    expenses: [newExpense, ...state.expenses],
                    lastAddedExpense: newExpense,
                };
            }),

            removeExpense: (id) => set((state) => ({
                expenses: state.expenses.filter((e) => e.id !== id),
            })),

            setBaseCurrency: (currency) => set({ baseCurrency: currency }),

            setRates: (rates) => set({
                rates,
                ratesLastFetched: Date.now()
            }),

            setHoveredCategory: (category) => set({ hoveredCategory: category }),

            undoLastExpense: () => set((state) => {
                if (!state.lastAddedExpense) return state;
                return {
                    expenses: state.expenses.filter((e) => e.id !== state.lastAddedExpense!.id),
                    lastAddedExpense: null,
                };
            }),

            getCategoryTotals: () => {
                const store = get();
                const totals: Record<string, number> = {};
                store.expenses.forEach((expense) => {
                    const amountInBase = convertAmount(
                        expense.amount,
                        expense.originalCurrency,
                        store.baseCurrency,
                        store.rates
                    );
                    totals[expense.category] = (totals[expense.category] || 0) + amountInBase;
                });
                return totals;
            },
        }),
        {
            name: "budgetbyte-storage",
        }
    )
);
