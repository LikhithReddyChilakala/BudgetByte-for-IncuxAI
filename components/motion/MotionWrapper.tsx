"use client";

import { motion } from "framer-motion";

export const fadeSlide = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.35, ease: "easeOut" }
};

export const MotionWrapper = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        initial="initial"
        animate="animate"
        variants={fadeSlide}
        className={className}
    >
        {children}
    </motion.div>
);
