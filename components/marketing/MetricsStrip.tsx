"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { METRICS_ITEMS, type MetricItem } from "@/lib/marketing-content";

function MetricCounter({ item }: { item: MetricItem }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reducedMotion = useReducedMotion();
  const motionVal = useMotionValue(0);
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    if (reducedMotion || !inView) return;

    const controls = animate(motionVal, item.target, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [inView, item.target, motionVal, reducedMotion]);

  const renderedValue = reducedMotion ? item.target : displayValue;

  return (
    <div
      ref={ref}
      className="rounded-[var(--radius-md)] border border-border bg-surface/60 px-5 py-4 backdrop-blur-md"
    >
      <div className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        {item.prefix ?? ""}
        {renderedValue}
        {item.suffix ?? ""}
      </div>
      <div className="mt-1 font-heading text-sm font-semibold text-foreground">{item.label}</div>
      <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
    </div>
  );
}

export function MetricsStrip() {
  return (
    <div
      className="mx-auto mt-12 grid max-w-[1440px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Key Structa capabilities in numbers"
    >
      {METRICS_ITEMS.map((item) => (
        <MetricCounter key={item.id} item={item} />
      ))}
    </div>
  );
}
