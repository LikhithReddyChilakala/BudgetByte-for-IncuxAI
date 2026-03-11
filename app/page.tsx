"use client";

import { motion } from "framer-motion";
import ExpenseForm from "@/components/dashboard/ExpenseForm";
import TotalSpentCard from "@/components/dashboard/TotalSpentCard";
import CategoryChart from "@/components/dashboard/CategoryChart";
import TransactionList from "@/components/dashboard/TransactionList";
import SpendingInsightCard from "@/components/dashboard/SpendingInsightCard";
import Footer from "@/components/layout/Footer"; // Added import for Footer

export default function Dashboard() {
  return (
    <div className="w-full h-full flex flex-col">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_40%)]" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_bottom,rgba(77,150,255,0.08),transparent_40%)]" />

      <header className="mb-10 mt-4 md:mt-8 space-y-1 relative z-10">
        <motion.h1
          initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-[family-name:var(--font-outfit)] font-semibold tracking-tight text-[#F8FAFC] flex items-center gap-3"
        >
          <span className="bg-[#6366F1] text-white px-2 py-0.5 rounded-md text-xl tracking-tighter">BB</span>
          BudgetByte
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="text-[#9CA3AF] text-sm tracking-wide"
        >
          Visually analyze where your money goes. No friction.
        </motion.p>
      </header>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.08
            }
          }
        }}
        className="flex flex-col gap-6"
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 12 },
            visible: { opacity: 1, y: 0 }
          }}
          transition={{ duration: 0.35 }}
          className="relative z-10 mb-2"
        >
          <SpendingInsightCard />
        </motion.div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-min">
          {/* Top Left: Input Hub */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.35 }}
            className="md:col-span-1 h-full"
          >
            <ExpenseForm />
          </motion.div>

          {/* Top Right: The Hero Metric */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.35 }}
            className="md:col-span-2 h-full"
          >
            <TotalSpentCard />
          </motion.div>

          {/* Bottom Left: The Visualizer */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.35 }}
            className="md:col-span-2 md:h-auto h-[400px]"
          >
            <CategoryChart />
          </motion.div>

          {/* Bottom Right: The Pulse */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0 }
            }}
            transition={{ duration: 0.35 }}
            className="md:col-span-1 md:h-auto h-[400px]"
          >
            <TransactionList />
          </motion.div>
        </div>
      </motion.div>

      <Footer /> {/* Added Footer component */}
    </div>
  );
}
