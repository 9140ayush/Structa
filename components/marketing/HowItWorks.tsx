"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Cpu, GitBranch, MessageSquare, Network } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/lib/marketing-content";
import { SPRING_PANEL } from "@/lib/marketing-motion";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { cn } from "@/lib/utils";

const STEP_ICONS = [GitBranch, Cpu, Network, MessageSquare];

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const activeStep = HOW_IT_WORKS_STEPS[activeIndex];
  const ActiveIcon = STEP_ICONS[activeIndex] ?? GitBranch;

  return (
    <section id="how-it-works" className="relative py-20 sm:py-24" aria-labelledby="how-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Pipeline Architecture"
            headingId="how-heading"
            title="From repository URL to cited answers in four steps"
            subtitle="Deterministic parsing builds the dependency map first — AI summaries and Copilot layer on top without blocking first render."
            className="mb-14"
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Step selector with vertical progress rail */}
          <div
            className="relative space-y-3 lg:col-span-5"
            role="tablist"
            aria-label="Pipeline steps"
          >
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "w-full text-left rounded-[var(--radius-md)] border p-5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                    selected
                      ? "border-primary/50 bg-surface/90 shadow-md"
                      : "border-border bg-surface/40 hover:border-border/90 hover:bg-surface/65",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">
                      STEP {step.stepNumber}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {step.subtitle}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-heading text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky active step visual */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface/75 p-6 sm:p-8 backdrop-blur-xl shadow-md">
              <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                <span className="font-mono text-xs text-muted-foreground">
                  Step {activeStep.stepNumber} / 04 · {activeStep.title}
                </span>
                <div className="flex gap-1.5" aria-hidden="true">
                  {HOW_IT_WORKS_STEPS.map((s, idx) => (
                    <span
                      key={s.id}
                      className={cn(
                        "h-1.5 w-6 rounded-full transition-colors",
                        idx <= activeIndex ? "bg-primary" : "bg-border",
                      )}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
                  transition={SPRING_PANEL}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-primary/30 bg-primary/10 text-primary">
                      <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h4 className="font-heading text-xl font-bold text-foreground">
                        {activeStep.title} — {activeStep.subtitle}
                      </h4>
                      <p className="font-mono text-xs text-accent mt-0.5">{activeStep.codeHint}</p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {activeStep.description}
                  </p>

                  <ul className="space-y-2.5 border-t border-border/80 pt-5">
                    {activeStep.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-center gap-2.5 text-sm text-foreground"
                      >
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
