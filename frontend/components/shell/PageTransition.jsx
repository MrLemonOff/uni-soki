"use client";
import { motion } from "motion/react";
import { spring } from "../../motion/springs";

export default function PageTransition({ children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={spring.iosSoft}>
      {children}
    </motion.div>
  );
}
