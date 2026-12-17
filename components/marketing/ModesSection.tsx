"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Globe, Lock } from "lucide-react";
import { MODES_CONTENT } from "@/lib/marketing-content";
import { SPRING_PANEL } from "@/lib/marketing-motion";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { cn } from "@/lib/utils";

export function ModesSection() {
  const [activeMode, setActiveMode] = useState<"workspace" | "explorer">("workspace");
  const reducedMotion = useReducedMotion();
  const data = activeMode === "workspace" ? MODES_CONTENT.workspace : MODES_CONTENT.explorer;

  return (
    <section id="modes" className="relative py-20 sm:py-24" aria-labelledby="modes-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={MODES_CONTENT.eyebrow}
            headingId="modes-heading"
            title={MODES_CONTENT.title}
            subtitle={MODES_CONTENT.subtitle}
            className="mb-10"
          />
        </Reveal>

        <div className="mx-auto max-w-4xl">
          {/* Segmented switch */}
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Structa operating modes"
              className="inline-flex rounded-full border border-border bg-surface p-1 shadow-sm"
            >
              {(["workspace", "explorer"] as const).map((mode) => {
                const isSelected = activeMode === mode;
                const Icon = mode === "workspace" ? Lock : Globe;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveMode(mode)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-5 py-2 font-sans text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                      isSelected
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{mode === "workspace" ? "Workspace Mode" : "Explorer Mode"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface/75 p-6 sm:p-8 backdrop-blur-xl shadow-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMode}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={SPRING_PANEL}
                className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center"
              >
                <div className="md:col-span-5 space-y-4">
                  <span className="inline-block rounded-full border border-accent/30 bg-accent/15 px-3 py-1 font-mono text-xs text-accent">
                    {data.badge}
                  </span>
                  <h3 className="font-heading text-2xl font-bold text-foreground">{data.label}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{data.tagline}</p>
                  <Link
                    href={activeMode === "workspace" ? "/sign-up" : "/explorer"}
                    className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-primary px-4 py-2.5 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>
                      {activeMode === "workspace" ? "Connect workspace repo" : "Open Explorer"}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <ul className="space-y-3 md:col-span-7 md:border-l md:border-border md:pl-8">
                  {data.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
