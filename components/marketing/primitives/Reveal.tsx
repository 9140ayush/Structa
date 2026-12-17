"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { createRevealVariants, VIEWPORT_ONCE } from "@/lib/marketing-motion";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reducedMotion = useReducedMotion();
  const variants = createRevealVariants(reducedMotion, delay);

  return (
    <motion.div
      variants={variants}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
