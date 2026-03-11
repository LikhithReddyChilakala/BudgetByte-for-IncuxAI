"use client";

import { useMemo } from "react";
import { useExpenseStore } from "@/store/useExpenseStore";
import { formatCurrency, convertAmount } from "@/lib/currency";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Label } from "recharts";
import { Receipt } from "lucide-react";
import { motion } from "framer-motion";

// Softened, calm Apple-like colors
const CATEGORY_COLORS: Record<string, string> = {
    Food: "#FF6B6B",
    Rent: "#4D96FF",
    Books: "#FFD166",
    Fun: "#9B5DE5",
    Others: "#94A3B8",
};

export default function CategoryChart() {
    const { expenses, baseCurrency, rates, hoveredCategory, setHoveredCategory } = useExpenseStore();

    const dataMap = useMemo(() => {
        return expenses.reduce((acc, expense) => {
            const amountInBase = convertAmount(
                expense.amount,
                expense.originalCurrency,
                baseCurrency,
                rates
            );
            acc[expense.category] = (acc[expense.category] || 0) + amountInBase;
            return acc;
        }, {} as Record<string, number>);
    }, [expenses, baseCurrency, rates]);

    const data = useMemo(() => {
        return Object.keys(dataMap).map((key) => ({
            name: key,
            value: dataMap[key],
            color: CATEGORY_COLORS[key],
        })).filter(item => item.value > 0);
    }, [dataMap]);

    const totalChartValue = useMemo(() => data.reduce((sum, item) => sum + item.value, 0), [data]);

    const renderTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-[#1A2235] border border-white/10 p-3 rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.5)] outline-none ring-0">
                    <p className="text-xs text-[#9CA3AF] uppercase tracking-wider mb-1">{payload[0].name}</p>
                    <p className="text-lg font-medium text-[#F8FAFC] font-[family-name:var(--font-outfit)]">
                        {formatCurrency(payload[0].value, baseCurrency)}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="md:col-span-2 glass-card backdrop-blur-xl p-6 relative overflow-hidden flex flex-col items-center w-full h-full min-h-[300px]"
        >
            {/* Chart Spotlight Layer */}
            <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(99,102,241,0.20),transparent)] opacity-40 pointer-events-none" />

            <h2 className="text-[#9CA3AF] text-sm font-medium tracking-wide uppercase mb-6 self-start w-full relative z-10">
                Visualizer
            </h2>

            {data.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-[#9CA3AF] text-sm animate-float-up relative z-10">
                    <Receipt className="w-10 h-10 mb-3 opacity-20" />
                    <p>No expenses yet.</p>
                    <p className="opacity-70 text-xs mt-1">Log your first expense to start tracking.</p>
                </div>
            ) : (
                <div className="flex-1 w-full min-h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={95}
                                paddingAngle={4}
                                dataKey="value"
                                stroke="rgba(255,255,255,0.1)"
                                strokeWidth={3}
                                isAnimationActive={true}
                                animationBegin={200}
                                animationDuration={600}
                                animationEasing="ease-out"
                                onMouseEnter={(_, index) => setHoveredCategory(data[index].name)}
                                onMouseLeave={() => setHoveredCategory(null)}
                            >
                                {data.map((entry, index) => {
                                    const isHovered = hoveredCategory === entry.name;
                                    const isAnotherHovered = hoveredCategory !== null && hoveredCategory !== entry.name;
                                    return (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.color}
                                            className="transition-all duration-300 outline-none"
                                            style={{
                                                opacity: isAnotherHovered ? 0.35 : 1,
                                                transform: isHovered ? "scale(1.03)" : "scale(1)",
                                                transformOrigin: "center",
                                                filter: isHovered ? "drop-shadow(0px 0px 6px rgba(99,102,241,0.6))" : "none",
                                                cursor: "pointer"
                                            }}
                                        />
                                    )
                                })}
                                <Label
                                    content={({ viewBox }) => {
                                        const { cx, cy } = viewBox as any;
                                        // If hovered, show hovered category name and value. Otherwise show total.
                                        const displayLabel = hoveredCategory || "Total";
                                        const displayValue = hoveredCategory
                                            ? data.find(d => d.name === hoveredCategory)?.value || 0
                                            : totalChartValue;

                                        return (
                                            <text x={cx} y={cy} fill="#F8FAFC" textAnchor="middle" dominantBaseline="central">
                                                <tspan x={cx} y={cy - 10} fontSize="12" fill="#9CA3AF" className="uppercase tracking-wider font-medium">
                                                    {displayLabel}
                                                </tspan>
                                                <tspan x={cx} y={cy + 14} fontSize="20" fontWeight="600" className="font-[family-name:var(--font-outfit)] fill-[#F8FAFC]">
                                                    {formatCurrency(displayValue, baseCurrency)}
                                                </tspan>
                                            </text>
                                        );
                                    }}
                                />
                            </Pie>
                            <Tooltip content={renderTooltip} cursor={false} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Custom Legend to sit below the chart cleanly */}
            {data.length > 0 && (
                <div className="mt-8 flex flex-wrap justify-center gap-4 relative z-10 w-full max-w-sm">
                    {["Food", "Rent", "Books", "Fun", "Others"].map((cat) => (
                        <button
                            key={cat}
                            onMouseEnter={() => setHoveredCategory(cat)}
                            onMouseLeave={() => setHoveredCategory(null)}
                            className="flex items-center gap-2 group transition-opacity"
                            style={{
                                opacity: hoveredCategory && hoveredCategory !== cat ? 0.4 : 1
                            }}
                        >
                            <span
                                className="w-2.5 h-2.5 rounded-full shadow-sm"
                                style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                            />
                            <span className="text-xs font-medium text-[#9CA3AF] group-hover:text-white transition-colors">
                                {cat}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
}
