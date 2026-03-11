"use client";

import { motion } from "framer-motion";

export default function Footer() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mt-16 pb-6 text-center text-xs text-white/40 max-w-6xl mx-auto"
        >
            Designed by Likhith · Implemented with vibe · Programmed with TypeScript & Next.js · Built as a task for IncuxAI Internship
        </motion.div>
    );
}
