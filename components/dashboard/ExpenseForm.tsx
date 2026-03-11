"use client";

import { useState, useRef } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { Category } from "@/types/expense";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, Utensils, Home, Book, Gamepad, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const CATEGORIES: { name: Category; icon: React.ReactNode }[] = [
    { name: "Food", icon: <Utensils className="w-3.5 h-3.5" /> },
    { name: "Rent", icon: <Home className="w-3.5 h-3.5" /> },
    { name: "Books", icon: <Book className="w-3.5 h-3.5" /> },
    { name: "Fun", icon: <Gamepad className="w-3.5 h-3.5" /> },
    { name: "Others", icon: <MoreHorizontal className="w-3.5 h-3.5" /> },
];

export default function ExpenseForm() {
    const { addExpense, baseCurrency, undoLastExpense } = useExpenseStore();

    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState<Category>("Food");
    const [note, setNote] = useState("");
    const amountRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!amount || isNaN(Number(amount))) return;

        addExpense({
            amount: Number(amount),
            category,
            note,
            date: new Date().toISOString(),
            originalCurrency: baseCurrency,
        });

        toast("Expense added", {
            description: `Logged ${baseCurrency} ${amount} for ${category}`,
            action: {
                label: "Undo",
                onClick: () => undoLastExpense(),
            },
        });

        setAmount("");
        setNote("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSubmit();
        }
    };

    const handleCategorySelect = (selectedCat: Category) => {
        setCategory(selectedCat);
        amountRef.current?.focus();
    };

    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="glass-card backdrop-blur-xl p-6 flex flex-col relative"
        >
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_60%)] opacity-30" />

            <div className="mb-5 relative z-10">
                <h2 className="text-[#9CA3AF] text-sm font-medium tracking-wide uppercase">New Log</h2>
            </div>

            {/* Quick Category Chips */}
            <div className="flex flex-wrap gap-2 mb-4 relative z-10">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.name}
                        type="button"
                        onClick={() => handleCategorySelect(cat.name)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50
              ${category === cat.name
                                ? "bg-indigo-500/20 text-indigo-400 shadow-md scale-105"
                                : "bg-white/5 text-[#9CA3AF] hover:bg-white/10"}`}
                    >
                        {cat.icon}
                        {cat.name}
                    </button>
                ))}
            </div>

            <div className="space-y-3 flex-1 relative z-10">
                <div>
                    <Input
                        ref={amountRef}
                        type="number"
                        step="0.01"
                        placeholder={`Amount (${baseCurrency})`}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-[#1A2235] border-white/5 text-[#F8FAFC] h-10 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500/50 placeholder:text-gray-500 text-base transition-all shadow-inner"
                        required
                        aria-label="Expense Amount"
                    />
                </div>

                <div>
                    <Input
                        type="text"
                        placeholder="Note (optional)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-[#1A2235] border-white/5 text-[#F8FAFC] h-10 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500/50 placeholder:text-gray-500 transition-all shadow-inner text-sm"
                        aria-label="Optional Note"
                    />
                </div>

                <div className="pt-2 mt-auto">
                    <Button
                        onClick={() => handleSubmit()}
                        className="w-full h-10 rounded-lg bg-[#6366F1] text-white hover:bg-indigo-600 font-medium tracking-wide transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.5)] active:scale-95"
                    >
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Quick Log
                    </Button>
                </div>
            </div>
        </motion.div>
    );
}
