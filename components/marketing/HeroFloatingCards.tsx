"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, FileCode2 } from "lucide-react";

export function HeroFloatingCards() {
  const reducedMotion = useReducedMotion();

  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const scorePercent = 0.86;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 hidden sm:block select-none"
      aria-hidden="true"
    >
      {/* Top-right floating mini health score ring */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -6, 0] }}
        transition={
          reducedMotion
            ? undefined
            : {
                opacity: { duration: 0.5, delay: 0.4 },
                y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="absolute right-4 top-4 flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-surface/80 px-3.5 py-2.5 backdrop-blur-xl shadow-md"
      >
        <div className="relative flex h-11 w-11 items-center justify-center">
          <svg className="-rotate-90 h-11 w-11" viewBox="0 0 44 44">
            <circle
              cx="22"
              cy="22"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-border"
            />
            <motion.circle
              cx="22"
              cy="22"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              className="text-primary"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - scorePercent) }}
              transition={{ duration: 1.1, delay: 0.5, ease: "easeOut" }}
            />
          </svg>
          <span className="absolute font-mono text-[11px] font-bold text-foreground">86</span>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Health Score
          </p>
          <p className="font-sans text-xs font-semibold text-primary">Healthy Topology</p>
        </div>
      </motion.div>

      {/* Mid-left citation pill */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, x: -12 }}
        animate={reducedMotion ? { opacity: 1, x: 0 } : { opacity: 1, y: [0, 5, 0] }}
        transition={
          reducedMotion
            ? undefined
            : {
                opacity: { duration: 0.5, delay: 0.55 },
                y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="absolute left-4 bottom-24 flex items-center gap-2 rounded-full border border-accent/35 bg-accent/15 px-3 py-1.5 backdrop-blur-md shadow-sm"
      >
        <FileCode2 className="h-3.5 w-3.5 text-accent" />
        <span className="font-mono text-[11px] text-accent">lib/repo-auth.ts</span>
        <span className="font-mono text-[10px] text-muted-foreground">cited</span>
      </motion.div>

      {/* Bottom-left cycle warning chip */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -5, 0] }}
        transition={
          reducedMotion
            ? undefined
            : {
                opacity: { duration: 0.5, delay: 0.7 },
                y: { duration: 6.5, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="absolute left-4 bottom-4 flex items-center gap-2 rounded-[var(--radius-sm)] border border-danger/40 bg-surface/85 px-3 py-2 backdrop-blur-xl shadow-glow-danger"
      >
        <AlertTriangle className="h-3.5 w-3.5 text-danger shrink-0" />
        <span className="font-mono text-[11px] text-danger">Cycle detected: A → B → A</span>
      </motion.div>

      {/* Bottom-right complexity legend */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="absolute right-4 bottom-4 flex items-center gap-2.5 rounded-[var(--radius-sm)] border border-border bg-surface/80 px-3 py-1.5 backdrop-blur-xl"
      >
        <span className="font-mono text-[10px] text-muted-foreground">Complexity:</span>
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="text-foreground">Low</span>
          <span className="h-2 w-2 rounded-full bg-warning ml-1" />
          <span className="text-foreground">Med</span>
          <span className="h-2 w-2 rounded-full bg-danger ml-1" />
          <span className="text-foreground">High</span>
        </div>
      </motion.div>
    </div>
  );
}
