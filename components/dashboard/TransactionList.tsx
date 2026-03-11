"use client";

import { useExpenseStore } from "@/store/useExpenseStore";
import { formatCurrency, convertAmount } from "@/lib/currency";
import { formatDistanceToNow } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Utensils, Home, Book, Gamepad, Receipt, MoreHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORY_COLORS: Record<string, string> = {
    Food: "#FF6B6B",
    Rent: "#4D96FF",
    Books: "#FFD166",
    Fun: "#9B5DE5",
    Others: "#94A3B8",
};

export default function TransactionList() {
    const { expenses, baseCurrency, rates, removeExpense, setHoveredCategory } = useExpenseStore();

    const getCategoryIcon = (cat: string) => {
        switch (cat) {
            case "Food": return <Utensils className="w-4 h-4" />;
            case "Rent": return <Home className="w-4 h-4" />;
            case "Books": return <Book className="w-4 h-4" />;
            case "Fun": return <Gamepad className="w-4 h-4" />;
            case "Others": return <MoreHorizontal className="w-4 h-4" />
            default: return null;
        }
    };

    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="glass-card backdrop-blur-xl p-6 flex flex-col h-full md:max-h-full max-h-[400px] relative"
        >
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_60%)] opacity-30" />

            <div className="mb-6 flex justify-between items-center relative z-10">
                <h2 className="text-[#9CA3AF] text-sm font-medium tracking-wide uppercase">The Pulse</h2>
                <span className="text-xs text-[#9CA3AF]/60">{expenses.length} Total Logs</span>
            </div>

            <ScrollArea className="flex-1 -mx-2 px-2 relative z-10">
                <AnimatePresence initial={false}>
                    {expenses.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center text-center text-[#9CA3AF] text-sm py-12"
                        >
                            <Receipt className="w-8 h-8 mb-3 opacity-20" />
                            <p>No activity yet.</p>
                            <p className="opacity-70 text-xs mt-1">Expenses will appear here.</p>
                        </motion.div>
                    ) : (
                        <div className="space-y-3 pb-2">
                            {expenses.map((expense) => {
                                const amountInBase = convertAmount(
                                    expense.amount,
                                    expense.originalCurrency,
                                    baseCurrency,
                                    rates
                                );

                                return (
                                    <motion.div
                                        key={expense.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2 }}
                                        onMouseEnter={() => setHoveredCategory(expense.category)}
                                        onMouseLeave={() => setHoveredCategory(null)}
                                        className="group relative flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 hover:shadow-sm transition-all overflow-hidden pl-4 border border-transparent hover:border-white/10"
                                    >
                                        {/* Category Color Bar Indicator */}
                                        <div
                                            className="absolute left-0 top-0 bottom-0 w-1 transition-transform group-hover:scale-y-110"
                                            style={{ backgroundColor: CATEGORY_COLORS[expense.category] }}
                                        />

                                        <div className="flex items-center gap-3">
                                            <div
                                                className="p-1.5 rounded-md text-white/90"
                                                style={{ backgroundColor: CATEGORY_COLORS[expense.category] }}
                                            >
                                                {getCategoryIcon(expense.category)}
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-sm text-[#F8FAFC] font-medium leading-none">
                                                    {expense.category}
                                                </span>
                                                <span className="text-xs text-[#9CA3AF] mt-1 line-clamp-1 max-w-[120px]">
                                                    {expense.note || formatDistanceToNow(new Date(expense.date), { addSuffix: true })}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-medium text-[#F8FAFC] font-[family-name:var(--font-outfit)] tracking-tight">
                                                {formatCurrency(amountInBase, baseCurrency)}
                                            </span>

                                            <button
                                                onClick={() => removeExpense(expense.id)}
                                                className="text-white/20 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                aria-label="Remove Expense"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </AnimatePresence>
            </ScrollArea>
        </motion.div>
    );
}
