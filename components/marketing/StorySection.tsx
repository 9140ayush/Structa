"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { CheckCircle2, FileWarning, GitBranch } from "lucide-react";
import { STORY_CONTENT } from "@/lib/marketing-content";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { GradientText } from "@/components/marketing/primitives/GradientText";

const SCATTER_OFFSETS = [
  { x: -72, y: -54, r: -14 },
  { x: 64, y: -62, r: 11 },
  { x: -84, y: 12, r: -9 },
  { x: 78, y: -8, r: 16 },
  { x: -45, y: 58, r: 8 },
  { x: 56, y: 64, r: -12 },
  { x: -16, y: -76, r: 6 },
  { x: 18, y: 76, r: -7 },
  { x: 0, y: 4, r: 13 },
];

const ORGANIZED_POSITIONS = [
  { col: 0, row: 0, tier: "Entry" },
  { col: 1, row: 0, tier: "Service" },
  { col: 2, row: 0, tier: "Model" },
  { col: 0, row: 1, tier: "API" },
  { col: 1, row: 1, tier: "Layout" },
  { col: 2, row: 1, tier: "AI" },
  { col: 0, row: 2, tier: "Hook" },
  { col: 2, row: 2, tier: "Model" },
  { col: 1, row: 2, tier: "Core" },
];

function MorphFilePill({
  label,
  index,
  progress,
  reducedMotion,
}: {
  label: string;
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}) {
  const scatter = SCATTER_OFFSETS[index % SCATTER_OFFSETS.length];
  const target = ORGANIZED_POSITIONS[index % ORGANIZED_POSITIONS.length];

  const x = useTransform(progress, [0.15, 0.75], [scatter.x, 0]);
  const y = useTransform(progress, [0.15, 0.75], [scatter.y, 0]);
  const rotate = useTransform(progress, [0.15, 0.75], [scatter.r, 0]);
  const borderOpacity = useTransform(progress, [0.45, 0.8], [0.25, 0.7]);

  return (
    <motion.div
      style={reducedMotion ? undefined : { x, y, rotate }}
      className="relative flex flex-col justify-between rounded-[var(--radius-sm)] border border-border bg-surface-elevated/90 px-3 py-2.5 shadow-sm backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
          {target.tier}
        </span>
        <motion.span
          style={reducedMotion ? undefined : { opacity: borderOpacity }}
          className="h-2 w-2 rounded-full bg-primary"
        />
      </div>
      <span className="mt-1 truncate font-mono text-xs text-foreground">{label}</span>
    </motion.div>
  );
}

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const graphLinesOpacity = useTransform(scrollYProgress, [0.45, 0.82], [0, 1]);
  const chaosBadgeOpacity = useTransform(scrollYProgress, [0.15, 0.48], [1, 0]);
  const mappedBadgeOpacity = useTransform(scrollYProgress, [0.55, 0.82], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="story"
      className="relative py-20 lg:min-h-[140vh]"
      aria-labelledby="story-heading"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="lg:sticky lg:top-24 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Problem Statement */}
          <div className="lg:col-span-5 space-y-6">
            <SectionHeading
              align="left"
              eyebrow={STORY_CONTENT.eyebrow}
              headingId="story-heading"
              title={
                <>
                  Stop reading files linearly.{" "}
                  <GradientText>See the real architecture.</GradientText>
                </>
              }
            />

            <div className="space-y-4">
              {STORY_CONTENT.pains.map((pain) => (
                <div
                  key={pain.title}
                  className="rounded-[var(--radius-md)] border border-border bg-surface/65 p-4 backdrop-blur-sm"
                >
                  <div className="flex items-start gap-3">
                    <FileWarning
                      className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-heading text-sm font-semibold text-foreground">
                        {pain.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {pain.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Chaotic files morphing into organized dependency structure */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface/70 p-6 sm:p-8 backdrop-blur-xl shadow-md">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                  <GitBranch className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{STORY_CONTENT.solutionLabel}</span>
                </div>

                <div className="relative h-6">
                  {!reducedMotion && (
                    <motion.span
                      style={{ opacity: chaosBadgeOpacity }}
                      className="absolute right-0 top-0 whitespace-nowrap rounded-full border border-warning/35 bg-warning/10 px-2.5 py-0.5 font-mono text-[11px] text-warning"
                    >
                      Unmapped files
                    </motion.span>
                  )}
                  <motion.span
                    style={reducedMotion ? undefined : { opacity: mappedBadgeOpacity }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] text-primary"
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>Topology mapped</span>
                  </motion.span>
                </div>
              </div>

              <div className="relative">
                {/* Connecting architecture lines behind grid */}
                <motion.svg
                  viewBox="0 0 600 280"
                  style={reducedMotion ? undefined : { opacity: graphLinesOpacity }}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <g stroke="currentColor" className="text-accent/35" strokeWidth="1.5">
                    <line x1="100" y1="45" x2="300" y2="45" />
                    <line x1="300" y1="45" x2="500" y2="45" />
                    <line x1="100" y1="140" x2="300" y2="140" />
                    <line x1="300" y1="140" x2="500" y2="140" />
                    <line x1="100" y1="235" x2="300" y2="235" />
                    <line x1="300" y1="235" x2="500" y2="235" />
                    <line x1="100" y1="45" x2="100" y2="235" />
                    <line x1="300" y1="45" x2="300" y2="235" />
                    <line x1="500" y1="45" x2="500" y2="235" />
                  </g>
                </motion.svg>

                <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {STORY_CONTENT.messyFiles.map((file, idx) => (
                    <MorphFilePill
                      key={file}
                      label={file}
                      index={idx}
                      progress={scrollYProgress}
                      reducedMotion={reducedMotion}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
