"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Bot, FileCode2, RotateCcw, Sparkles, User } from "lucide-react";
import { COPILOT_SAMPLE } from "@/lib/marketing-content";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { cn } from "@/lib/utils";

const FULL_ANSWER = COPILOT_SAMPLE.answerSegments.join("");

export function CopilotDemo() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, margin: "-80px" });

  const [runSeed, setRunSeed] = useState(0);
  const [typedQuestionLen, setTypedQuestionLen] = useState(0);
  const [typedAnswerLen, setTypedAnswerLen] = useState(0);
  const [selectedCitation, setSelectedCitation] = useState<string>(
    COPILOT_SAMPLE.citations[0].path,
  );

  useEffect(() => {
    if (reducedMotion || !inView) return;

    let qIdx = 0;
    let aIdx = 0;
    let answerTimer: number | undefined;

    const qTimer = window.setInterval(() => {
      qIdx += 2;
      if (qIdx >= COPILOT_SAMPLE.question.length) {
        setTypedQuestionLen(COPILOT_SAMPLE.question.length);
        window.clearInterval(qTimer);

        answerTimer = window.setInterval(() => {
          aIdx += 5;
          if (aIdx >= FULL_ANSWER.length) {
            setTypedAnswerLen(FULL_ANSWER.length);
            if (answerTimer) window.clearInterval(answerTimer);
          } else {
            setTypedAnswerLen(aIdx);
          }
        }, 20);
      } else {
        setTypedQuestionLen(qIdx);
      }
    }, 28);

    return () => {
      window.clearInterval(qTimer);
      if (answerTimer) window.clearInterval(answerTimer);
    };
  }, [inView, runSeed, reducedMotion]);

  const effectiveQLen = reducedMotion ? COPILOT_SAMPLE.question.length : typedQuestionLen;
  const effectiveALen = reducedMotion ? FULL_ANSWER.length : typedAnswerLen;
  const citationsVisible = effectiveALen >= FULL_ANSWER.length;

  const handleReplay = () => {
    setTypedQuestionLen(0);
    setTypedAnswerLen(0);
    setRunSeed((s) => s + 1);
  };

  return (
    <section
      id="copilot-demo"
      ref={containerRef}
      className="relative py-20 sm:py-24"
      aria-labelledby="copilot-heading"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Ask the Codebase"
            headingId="copilot-heading"
            title="Answers grounded in your parsed files"
            subtitle="Every Copilot response reads real module summaries and dependency edges, attaching clickable citations that focus nodes in the 3D map."
            className="mb-12"
          />
        </Reveal>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chat window */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-[var(--radius-lg)] border border-border bg-surface/75 p-5 sm:p-6 backdrop-blur-xl shadow-md">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="font-mono text-xs text-muted-foreground">
                    {COPILOT_SAMPLE.sampleBadge}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay Copilot sample conversation"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {/* User bubble */}
                <div className="flex items-start gap-3 justify-end">
                  <div className="rounded-[var(--radius-md)] border border-primary/25 bg-primary/10 px-4 py-2.5 font-sans text-sm text-foreground max-w-[85%]">
                    {COPILOT_SAMPLE.question.slice(0, effectiveQLen) || "…"}
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated text-foreground">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                {/* Assistant bubble */}
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/35 bg-accent/15 text-accent">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 rounded-[var(--radius-md)] border border-border bg-background/75 p-4 text-sm leading-relaxed text-foreground">
                    <p className="whitespace-pre-line">
                      {FULL_ANSWER.slice(0, effectiveALen)}
                      {effectiveALen < FULL_ANSWER.length && !reducedMotion && (
                        <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-primary align-middle" />
                      )}
                    </p>

                    {citationsVisible && (
                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3"
                      >
                        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          Citations:
                        </span>
                        {COPILOT_SAMPLE.citations.map((cit) => {
                          const active = selectedCitation === cit.path;
                          return (
                            <button
                              key={cit.path}
                              type="button"
                              onClick={() => setSelectedCitation(cit.path)}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                                active
                                  ? "border-accent bg-accent/20 text-accent"
                                  : "border-accent/25 bg-accent/10 text-accent/90 hover:bg-accent/20",
                              )}
                            >
                              <FileCode2 className="h-3 w-3" aria-hidden="true" />
                              <span>{cit.label}</span>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Connected mini 3D cluster preview */}
          <div className="dark lg:col-span-5 flex flex-col justify-between rounded-[var(--radius-lg)] border border-border bg-background p-5 sm:p-6 text-foreground shadow-md">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-primary">Highlight in 3D</span>
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                Focus: {selectedCitation}
              </span>
            </div>

            <div className="relative my-4 h-52 w-full">
              <svg viewBox="0 0 320 200" className="h-full w-full" fill="none" aria-hidden="true">
                <motion.line
                  x1="28"
                  y1="100"
                  x2="135"
                  y2="56"
                  stroke="#7C9CFF"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: citationsVisible ? 1 : 0.25 }}
                  transition={{ duration: 0.7 }}
                />
                <line
                  x1="135"
                  y1="56"
                  x2="235"
                  y2="105"
                  stroke="#7C9CFF"
                  strokeOpacity="0.5"
                  strokeWidth="1.6"
                />
                <line
                  x1="135"
                  y1="56"
                  x2="155"
                  y2="150"
                  stroke="#7C9CFF"
                  strokeOpacity="0.5"
                  strokeWidth="1.6"
                />
                <line
                  x1="235"
                  y1="105"
                  x2="155"
                  y2="150"
                  stroke="#3DDC97"
                  strokeOpacity="0.55"
                  strokeWidth="1.6"
                />

                {[
                  { path: "middleware.ts", cx: 135, cy: 56 },
                  { path: "lib/repo-auth.ts", cx: 235, cy: 105 },
                  { path: "lib/github.ts", cx: 155, cy: 150 },
                ].map((node) => {
                  const isFocused = selectedCitation === node.path;
                  return (
                    <g key={node.path}>
                      {isFocused && (
                        <circle
                          cx={node.cx}
                          cy={node.cy}
                          r="22"
                          fill="#3DDC97"
                          fillOpacity="0.18"
                        />
                      )}
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={isFocused ? 11 : 8}
                        fill={isFocused ? "#3DDC97" : "#7C9CFF"}
                      />
                      <text
                        x={node.cx}
                        y={node.cy - 16}
                        textAnchor="middle"
                        fill={isFocused ? "#3DDC97" : "#8B92A3"}
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {node.path}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="font-mono text-[11px] text-muted-foreground">
              Click any citation pill to preview how Copilot focuses the matching 3D node.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
