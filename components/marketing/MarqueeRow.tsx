"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  BookOpen,
  Box,
  BrainCircuit,
  Compass,
  Cpu,
  CreditCard,
  Database,
  FileCode2,
  Flame,
  Gauge,
  HeartPulse,
  Layers,
  Mail,
  Orbit,
  Puzzle,
  Search,
  ShieldCheck,
  Sparkles,
  Triangle,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { MarqueeItem } from "@/lib/marketing-content";

const ICON_MAP: Record<string, LucideIcon> = {
  AlertTriangle,
  BookOpen,
  Box,
  BrainCircuit,
  Compass,
  Cpu,
  CreditCard,
  Database,
  FileCode2,
  Flame,
  Gauge,
  HeartPulse,
  Layers,
  Mail,
  Orbit,
  Puzzle,
  Search,
  ShieldCheck,
  Sparkles,
  Triangle,
  Workflow,
  Zap,
};

interface MarqueeRowProps {
  items: readonly MarqueeItem[];
  direction?: "left" | "right";
  durationSeconds?: number;
  variant?: "pill" | "tech";
  label: string;
}

export function MarqueeRow({
  items,
  direction = "left",
  durationSeconds = 36,
  variant = "pill",
  label,
}: MarqueeRowProps) {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  const renderItem = (item: MarqueeItem, keyPrefix: string) => {
    const Icon = ICON_MAP[item.iconName] ?? Box;

    if (variant === "tech") {
      return (
        <div
          key={`${keyPrefix}-${item.id}`}
          className="inline-flex shrink-0 items-center gap-2.5 rounded-[var(--radius-sm)] border border-border/70 bg-surface/60 px-4 py-2 backdrop-blur-sm"
        >
          <Icon className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
          <span className="font-heading text-sm font-semibold tracking-tight text-foreground">
            {item.label}
          </span>
        </div>
      );
    }

    return (
      <div
        key={`${keyPrefix}-${item.id}`}
        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface/75 px-4 py-2 backdrop-blur-sm shadow-sm"
      >
        <Icon className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
        <span className="font-mono text-xs text-foreground">{item.label}</span>
      </div>
    );
  };

  if (reducedMotion) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 px-4" aria-label={label}>
        {items.map((item) => renderItem(item, "static"))}
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label={label}
    >
      <motion.div
        className="flex w-max items-center gap-4 pr-4"
        animate={
          paused ? undefined : direction === "left" ? { x: ["0%", "-50%"] } : { x: ["-50%", "0%"] }
        }
        transition={{
          duration: durationSeconds,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {items.map((item) => renderItem(item, "a"))}
        {items.map((item) => renderItem(item, "b"))}
      </motion.div>
    </div>
  );
}
