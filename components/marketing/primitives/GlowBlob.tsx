"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlowBlobProps {
  variant?: "primary" | "accent" | "dual";
  className?: string;
}

export function GlowBlob({ variant = "dual", className }: GlowBlobProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      animate={
        reducedMotion
          ? undefined
          : {
              scale: [1, 1.08, 0.96, 1],
              x: [0, 18, -12, 0],
              y: [0, -14, 10, 0],
            }
      }
      transition={{
        duration: 18,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={cn(
        "pointer-events-none absolute rounded-full blur-3xl",
        variant === "primary" && "bg-primary/15",
        variant === "accent" && "bg-accent/15",
        variant === "dual" && "bg-gradient-to-br from-primary/15 via-accent/10 to-transparent",
        className,
      )}
    />
  );
}
