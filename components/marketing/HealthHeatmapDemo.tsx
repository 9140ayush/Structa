"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, Flame } from "lucide-react";
import { HEATMAP_SAMPLES, type HeatmapModuleSample } from "@/lib/marketing-content";
import { SPRING_PRESS } from "@/lib/marketing-motion";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { cn } from "@/lib/utils";

function getTileClasses(
  item: HeatmapModuleSample,
  mode: "complexity" | "cycles",
  selected: boolean,
) {
  const baseRing = selected ? "ring-2 ring-foreground/60 scale-[1.02]" : "";

  if (mode === "cycles") {
    if (item.inCycle) {
      return cn("border-danger/60 bg-danger/15 text-danger shadow-glow-danger", baseRing);
    }
    return cn("border-border bg-surface/60 text-muted-foreground", baseRing);
  }

  if (item.severity === "high") {
    return cn("border-danger/50 bg-danger/15 text-danger", baseRing);
  }
  if (item.severity === "moderate") {
    return cn("border-warning/50 bg-warning/15 text-warning", baseRing);
  }
  return cn("border-primary/40 bg-primary/10 text-primary", baseRing);
}

export function HealthHeatmapDemo() {
  const reducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<"complexity" | "cycles">("complexity");
  const [activeId, setActiveId] = useState<string>(HEATMAP_SAMPLES[1].id);

  const selectedModule = HEATMAP_SAMPLES.find((m) => m.id === activeId) ?? HEATMAP_SAMPLES[0];

  return (
    <section id="health-demo" className="relative py-20 sm:py-24" aria-labelledby="heatmap-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Health & Risk Diagnostics"
            headingId="heatmap-heading"
            title="Spot brittle hotspots and circular loops immediately"
            subtitle="Hover or focus any module tile to inspect LOC, complexity score, incoming dependents, and Tarjan cycle detection status."
            className="mb-10"
          />
        </Reveal>

        <div className="mx-auto max-w-5xl rounded-[var(--radius-lg)] border border-border bg-surface/75 p-6 sm:p-8 backdrop-blur-xl shadow-md">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <span className="font-mono text-xs text-muted-foreground">
              Interactive Heatmap Sample (Keyboard & Pointer)
            </span>

            <div
              role="group"
              aria-label="Heatmap overlay mode"
              className="inline-flex rounded-full border border-border bg-background/80 p-1"
            >
              <button
                type="button"
                aria-pressed={viewMode === "complexity"}
                onClick={() => setViewMode("complexity")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs transition-colors cursor-pointer",
                  viewMode === "complexity"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Complexity</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "cycles"}
                onClick={() => setViewMode("cycles")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs transition-colors cursor-pointer",
                  viewMode === "cycles"
                    ? "bg-danger text-destructive-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Circular dependencies</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Module tile matrix */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-8">
              {HEATMAP_SAMPLES.map((mod) => {
                const isSelected = mod.id === activeId;
                return (
                  <motion.button
                    key={mod.id}
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                    transition={SPRING_PRESS}
                    onMouseEnter={() => setActiveId(mod.id)}
                    onFocus={() => setActiveId(mod.id)}
                    onClick={() => setActiveId(mod.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex flex-col justify-between rounded-[var(--radius-md)] border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                      getTileClasses(mod, viewMode, isSelected),
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] uppercase">
                        {mod.inCycle && viewMode === "cycles" ? "Cycle" : mod.severity}
                      </span>
                      <span className="font-mono text-xs font-bold">
                        {mod.complexity.toFixed(1)}
                      </span>
                    </div>
                    <div className="mt-4 truncate font-mono text-xs font-medium text-foreground">
                      {mod.name}
                    </div>
                    <div className="mt-1 font-mono text-[10px] opacity-80">{mod.loc} LOC</div>
                  </motion.button>
                );
              })}
            </div>

            {/* Selected module inspection readout */}
            <div className="flex flex-col justify-between rounded-[var(--radius-md)] border border-border bg-background/75 p-5 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Selected Module
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                      selectedModule.severity === "high"
                        ? "border-danger/40 bg-danger/10 text-danger"
                        : selectedModule.severity === "moderate"
                          ? "border-warning/40 bg-warning/10 text-warning"
                          : "border-primary/40 bg-primary/10 text-primary",
                    )}
                  >
                    {selectedModule.severity}
                  </span>
                </div>

                <h3 className="mt-2 break-all font-mono text-sm font-semibold text-foreground">
                  {selectedModule.path}
                </h3>

                <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4 font-mono">
                  <div>
                    <dt className="text-[10px] text-muted-foreground">Complexity</dt>
                    <dd className="mt-0.5 text-sm font-bold text-foreground">
                      {selectedModule.complexity.toFixed(1)}/10
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-muted-foreground">LOC</dt>
                    <dd className="mt-0.5 text-sm font-bold text-foreground">
                      {selectedModule.loc}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-muted-foreground">Dependents</dt>
                    <dd className="mt-0.5 text-sm font-bold text-foreground">
                      {selectedModule.dependents}
                    </dd>
                  </div>
                </dl>
              </div>

              {selectedModule.inCycle ? (
                <div className="mt-5 flex items-start gap-2 rounded-[var(--radius-sm)] border border-danger/35 bg-danger/10 p-3 font-mono text-xs text-danger">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Circular dependency detected with {selectedModule.cyclePartner}.</span>
                </div>
              ) : (
                <p className="mt-5 font-mono text-xs text-muted-foreground">
                  No circular import cycles detected on this module.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
