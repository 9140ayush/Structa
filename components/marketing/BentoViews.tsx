"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  BookOpen,
  Box,
  Cpu,
  FolderTree,
  GitFork,
  Layers,
  MessageSquare,
  Puzzle,
  Route,
  Sparkles,
  Workflow,
} from "lucide-react";
import { BENTO_VIEWS_CONTENT, type BentoViewItem } from "@/lib/marketing-content";
import { BentoCard } from "@/components/marketing/BentoCard";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { GradientText } from "@/components/marketing/primitives/GradientText";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { cn } from "@/lib/utils";

function BentoMicroVisual({
  kind,
  hovered,
  reducedMotion,
}: {
  kind: BentoViewItem["animationKind"];
  hovered: boolean;
  reducedMotion: boolean | null;
}) {
  const [explainMode, setExplainMode] = useState<"technical" | "beginner">("technical");

  switch (kind) {
    case "graph3d":
      return (
        <div className="dark mt-6 relative h-52 overflow-hidden rounded-[var(--radius-md)] border border-border bg-background p-4 text-foreground">
          <svg viewBox="0 0 360 180" className="h-full w-full" fill="none" aria-hidden="true">
            <motion.line
              x1="70"
              y1="50"
              x2="180"
              y2="90"
              stroke="#7C9CFF"
              strokeWidth="1.8"
              strokeOpacity="0.55"
              initial={{ pathLength: 0.4 }}
              animate={{ pathLength: hovered || !reducedMotion ? 1 : 0.7 }}
              transition={{ duration: 0.8 }}
            />
            <line
              x1="180"
              y1="90"
              x2="290"
              y2="55"
              stroke="#7C9CFF"
              strokeWidth="1.8"
              strokeOpacity="0.55"
            />
            <line
              x1="180"
              y1="90"
              x2="255"
              y2="145"
              stroke="#F0576B"
              strokeWidth="2"
              strokeOpacity="0.85"
            />
            <line
              x1="255"
              y1="145"
              x2="120"
              y2="135"
              stroke="#F0576B"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <line
              x1="120"
              y1="135"
              x2="180"
              y2="90"
              stroke="#F0576B"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />

            <motion.circle
              cx="70"
              cy="50"
              r="11"
              fill="#3DDC97"
              animate={reducedMotion ? undefined : { scale: hovered ? 1.18 : [1, 1.08, 1] }}
              transition={{ duration: 2.8, repeat: Infinity }}
            />
            <motion.circle
              cx="180"
              cy="90"
              r="16"
              fill="#3DDC97"
              animate={reducedMotion ? undefined : { scale: hovered ? 1.15 : [1, 1.06, 1] }}
              transition={{ duration: 3.2, repeat: Infinity }}
            />
            <circle cx="290" cy="55" r="10" fill="#F2B84B" />
            <circle cx="255" cy="145" r="12" fill="#F0576B" />
            <circle cx="120" cy="135" r="9" fill="#7C9CFF" />
          </svg>
          <span className="absolute bottom-3 left-3 rounded-full border border-border bg-surface/90 px-2.5 py-0.5 font-mono text-[10px] text-primary">
            LOD Active · 3 Clusters
          </span>
        </div>
      );

    case "arch2d":
      return (
        <div className="mt-4 space-y-2">
          {["App Routes", "Core Services", "Database Models"].map((layer, i) => (
            <motion.div
              key={layer}
              animate={reducedMotion ? undefined : { x: hovered ? i * 6 : 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between rounded-[var(--radius-sm)] border border-border bg-background/70 px-3 py-1.5 font-mono text-[11px]"
            >
              <span className="text-foreground">{layer}</span>
              <span className="text-accent">Layer {i + 1}</span>
            </motion.div>
          ))}
        </div>
      );

    case "explain":
      return (
        <div className="mt-4 space-y-2.5">
          <div className="inline-flex rounded-full border border-border bg-background/80 p-0.5 font-mono text-[10px]">
            {(["technical", "beginner"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setExplainMode(mode)}
                className={cn(
                  "rounded-full px-2.5 py-0.5 capitalize transition-colors cursor-pointer",
                  explainMode === mode
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {mode}
              </button>
            ))}
          </div>
          <p className="rounded-[var(--radius-sm)] border border-border bg-background/60 p-2.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
            {explainMode === "technical"
              ? "Exports verified routes via Zod schemas and Clerk org scoping."
              : "Think of this layer as a security guard checking your badge before opening any project folder."}
          </p>
        </div>
      );

    case "flows":
      return (
        <div className="mt-4 rounded-[var(--radius-sm)] border border-border bg-background/60 p-3">
          <svg viewBox="0 0 220 44" className="h-10 w-full" fill="none" aria-hidden="true">
            <motion.path
              d="M12 22 L75 22 L140 22 L208 22"
              stroke="currentColor"
              className="text-primary"
              strokeWidth="2"
              initial={{ pathLength: 0.25 }}
              animate={{ pathLength: hovered || !reducedMotion ? 1 : 0.7 }}
              transition={{ duration: 1.2, repeat: hovered ? Infinity : 0 }}
            />
            {[12, 75, 140, 208].map((cx) => (
              <circle key={cx} cx={cx} cy="22" r="4.5" className="fill-accent" />
            ))}
          </svg>
          <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
            <span>Route</span>
            <span>Auth</span>
            <span>Service</span>
            <span>DB</span>
          </div>
        </div>
      );

    case "tech":
      return (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["Next.js", "TypeScript", "MongoDB", "Clerk", "R3F"].map((chip, idx) => (
            <motion.span
              key={chip}
              animate={reducedMotion ? undefined : { scale: hovered ? 1.05 : 1 }}
              transition={{ delay: idx * 0.03 }}
              className="rounded-full border border-border bg-background/70 px-2 py-0.5 font-mono text-[10px] text-foreground"
            >
              {chip}
            </motion.span>
          ))}
        </div>
      );

    case "health":
      return (
        <div className="mt-4 flex items-center justify-between rounded-[var(--radius-sm)] border border-border bg-background/70 px-3 py-2">
          <span className="font-mono text-lg font-bold text-primary">84/100</span>
          <div className="space-y-1 text-right font-mono text-[10px]">
            <div className="text-warning">2 complex files</div>
            <div className="text-danger">1 cycle flagged</div>
          </div>
        </div>
      );

    case "reading":
      return (
        <div className="mt-4 space-y-1.5 font-mono text-[11px]">
          {["01 app/layout.tsx", "02 lib/repo-auth.ts", "03 lib/parser.ts"].map((step, i) => (
            <div
              key={step}
              className={cn(
                "rounded-[var(--radius-sm)] border px-2.5 py-1 transition-colors",
                hovered && i === 0
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border bg-background/60 text-muted-foreground",
              )}
            >
              {step}
            </div>
          ))}
        </div>
      );

    case "copilot":
      return (
        <div className="mt-4 rounded-[var(--radius-sm)] border border-border bg-background/70 p-2.5 font-mono text-[11px]">
          <p className="text-muted-foreground">Q: Where are imports parsed?</p>
          <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] text-accent">
            <span>lib/parser.ts</span>
          </div>
        </div>
      );

    default:
      return (
        <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          <span>Synced from shared AST cache</span>
        </div>
      );
  }
}

function getIcon(kind: BentoViewItem["animationKind"]) {
  switch (kind) {
    case "graph3d":
      return Box;
    case "overview":
      return Layers;
    case "arch2d":
      return GitFork;
    case "explain":
      return Sparkles;
    case "copilot":
      return MessageSquare;
    case "health":
      return Activity;
    case "deps":
      return GitFork;
    case "flows":
      return Workflow;
    case "tech":
      return Cpu;
    case "files":
      return FolderTree;
    case "modules":
      return Puzzle;
    case "reading":
      return Route;
    case "story":
      return BookOpen;
    default:
      return Box;
  }
}

export function BentoViews() {
  const reducedMotion = useReducedMotion();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section id="views" className="relative py-20 sm:py-24" aria-labelledby="bento-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="13 Intelligence Views"
            headingId="bento-heading"
            title={
              <>
                One repository, <GradientText>thirteen ways</GradientText> to understand it
              </>
            }
            subtitle="Every view reads from one unified MongoDB + AST intelligence pipeline — switch between 3D spatial exploration, 2D layers, health diagnostics, and grounded Copilot."
            className="mb-14"
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {BENTO_VIEWS_CONTENT.map((item) => {
            const Icon = getIcon(item.animationKind);
            const spanClass =
              item.span === "lg"
                ? "md:col-span-2 lg:col-span-2 lg:row-span-2"
                : item.span === "md"
                  ? "md:col-span-2 lg:col-span-1"
                  : "";

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={spanClass}
              >
                <BentoCard
                  accentTone={
                    item.id === "health" ? "warning" : item.id === "copilot" ? "accent" : "primary"
                  }
                  className="h-full"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-background/70 text-primary">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="rounded-full border border-border bg-background/70 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {item.badge}
                        </span>
                      </div>

                      <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-primary">{item.outcome}</p>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {item.description}
                      </p>
                    </div>

                    <BentoMicroVisual
                      kind={item.animationKind}
                      hovered={hoveredId === item.id}
                      reducedMotion={reducedMotion}
                    />
                  </div>
                </BentoCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
