"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { ANNOUNCEMENT_MESSAGES } from "@/lib/marketing-content";

export function AnnouncementTicker() {
  const [dismissed, setDismissed] = useState(false);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  if (dismissed) return null;

  return (
    <div
      className="relative z-50 border-b border-border/70 bg-surface/90 backdrop-blur-md text-xs"
      role="region"
      aria-label="Product announcements"
    >
      <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {reducedMotion ? (
          <div className="flex flex-1 flex-wrap items-center justify-center gap-x-6 gap-y-1 overflow-hidden py-1 font-mono text-[11px] text-muted-foreground">
            {ANNOUNCEMENT_MESSAGES.slice(0, 2).map((msg) => (
              <span key={msg} className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
                <span>{msg}</span>
              </span>
            ))}
          </div>
        ) : (
          <div
            className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <motion.div
              className="flex w-max items-center gap-8 whitespace-nowrap font-mono text-[11px] text-muted-foreground"
              animate={paused ? undefined : { x: ["0%", "-50%"] }}
              transition={{
                duration: 34,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              {[...ANNOUNCEMENT_MESSAGES, ...ANNOUNCEMENT_MESSAGES].map((msg, idx) => (
                <span key={`${idx}-${msg}`} className="inline-flex items-center gap-2">
                  <Sparkles className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
                  <span>{msg}</span>
                  <span className="ml-4 text-border" aria-hidden="true">
                    /
                  </span>
                </span>
              ))}
            </motion.div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement bar"
          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
