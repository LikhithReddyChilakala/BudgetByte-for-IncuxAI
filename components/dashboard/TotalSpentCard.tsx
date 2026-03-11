"use client";

import { useEffect, useMemo } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { formatCurrency, convertAmount } from "@/lib/currency";
import CurrencyToggle from "../layout/CurrencyToggle";
import { useMotionValue, useTransform, motion, useSpring } from "framer-motion";

export default function TotalSpentCard() {
    const { expenses, baseCurrency, rates } = useExpenseStore();

    const totalSpent = useMemo(() => {
        return expenses.reduce((sum, expense) => {
            const amountInBase = convertAmount(
                expense.amount,
                expense.originalCurrency,
                baseCurrency,
                rates
            );
            return sum + amountInBase;
        }, 0);
    }, [expenses, baseCurrency, rates]);

    const count = useMotionValue(0);
    const animatedCount = useSpring(count, { stiffness: 80, damping: 20 });
    const rounded = useTransform(animatedCount, (latest) => formatCurrency(latest, baseCurrency));

    useEffect(() => {
        count.set(totalSpent);
    }, [totalSpent, count]);

    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="md:col-span-2 glass-card backdrop-blur-xl p-6 md:p-8 flex flex-col justify-between"
        >
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_60%)] opacity-30" />

            <div className="flex justify-between items-start z-10">
                <div className="space-y-1">
                    <h2 className="text-[#9CA3AF] text-sm font-medium tracking-wide uppercase">
                        Total Spent
                    </h2>
                </div>

                <div className="z-20">
                    <CurrencyToggle />
                </div>
            </div>

            <div className="mt-8 z-10 relative">
                <div className="absolute inset-0 blur-2xl opacity-30 bg-indigo-500 rounded-full scale-110 pointer-events-none" />
                <motion.h1 className="relative font-[family-name:var(--font-outfit)] text-6xl font-semibold tracking-tight bg-gradient-to-r from-white via-indigo-300 to-white bg-clip-text text-transparent w-max">
                    {rounded}
                </motion.h1>
            </div>
        </motion.div>
    );
}
