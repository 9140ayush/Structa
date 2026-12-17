"use client";

import React from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { SPRING_PRESS } from "@/lib/marketing-motion";
import { cn } from "@/lib/utils";

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  accentTone?: "primary" | "accent" | "warning" | "danger";
}

export function BentoCard({ children, className, accentTone = "primary" }: BentoCardProps) {
  const reducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const glowColorVar =
    accentTone === "danger"
      ? "var(--danger)"
      : accentTone === "warning"
        ? "var(--warning)"
        : accentTone === "accent"
          ? "var(--accent)"
          : "var(--primary)";

  const spotlightBackground = useMotionTemplate`radial-gradient(360px circle at ${mouseX}px ${mouseY}px, color-mix(in srgb, ${glowColorVar} 14%, transparent), transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={reducedMotion ? undefined : { y: -3 }}
      transition={SPRING_PRESS}
      className={cn(
        "group relative overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface/65 p-6 backdrop-blur-md shadow-sm transition-colors duration-200 hover:border-primary/40 hover:shadow-md",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-foreground/15 before:to-transparent",
        className,
      )}
    >
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[var(--radius-md)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlightBackground }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
