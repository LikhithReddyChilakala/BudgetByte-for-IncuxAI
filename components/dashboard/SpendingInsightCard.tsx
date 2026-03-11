"use client";

import { useMemo } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateInsight } from "@/lib/insightEngine";

export default function SpendingInsightCard() {
    const expenses = useExpenseStore(state => state.expenses);
    const getCategoryTotals = useExpenseStore(state => state.getCategoryTotals);
    const totals = getCategoryTotals();
    const insightMessage = generateInsight(totals);

    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="glass-card backdrop-blur-xl bg-[#1A2235] p-5 flex items-center gap-4 group relative"
        >
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_60%)] opacity-30" />

            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-full group-hover:bg-indigo-500/20 transition-colors z-10 shrink-0">
                <Sparkles className="w-5 h-5" />
            </div>
            <div className="relative z-10 w-full overflow-hidden">
                <h3 className="text-sm font-medium text-[#F8FAFC] mb-0.5">Quick Insight</h3>
                <AnimatePresence mode="wait">
                    <motion.p
                        key={insightMessage}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className="text-sm text-gray-300"
                    >
                        {insightMessage}
                    </motion.p>
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
