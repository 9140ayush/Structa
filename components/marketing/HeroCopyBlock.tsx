"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { HERO_CONTENT } from "@/lib/marketing-content";
import {
  createStaggerContainer,
  createWordRevealVariants,
  SPRING_PRESS,
} from "@/lib/marketing-motion";
import { Badge } from "@/components/marketing/primitives/Badge";
import { GradientText } from "@/components/marketing/primitives/GradientText";
import { HeroRepoInput } from "@/components/marketing/HeroRepoInput";

export function HeroCopyBlock() {
  const reducedMotion = useReducedMotion();
  const containerVariants = createStaggerContainer(reducedMotion, 0.07);
  const wordVariants = createWordRevealVariants(reducedMotion);

  const line1Words = HERO_CONTENT.headlineLine1.split(" ");
  const line2Words = HERO_CONTENT.headlineLine2.split(" ");

  return (
    <motion.div
      variants={containerVariants}
      initial={reducedMotion ? false : "hidden"}
      animate="visible"
      className="relative z-10 flex flex-col items-start"
    >
      <motion.div variants={wordVariants}>
        <Badge variant="primary" pulseDot className="mb-6">
          {HERO_CONTENT.eyebrow}
        </Badge>
      </motion.div>

      <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[52px] lg:leading-[1.1]">
        <span className="block">
          {line1Words.map((word, idx) => (
            <motion.span
              key={`l1-${idx}-${word}`}
              variants={wordVariants}
              className="mr-[0.26em] inline-block"
            >
              {word}
            </motion.span>
          ))}
        </span>
        <span className="mt-1 block">
          <GradientText>
            {line2Words.map((word, idx) => (
              <motion.span
                key={`l2-${idx}-${word}`}
                variants={wordVariants}
                className="mr-[0.26em] inline-block"
              >
                {word}
              </motion.span>
            ))}
          </GradientText>
        </span>
      </h1>

      <motion.p
        variants={wordVariants}
        className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
      >
        {HERO_CONTENT.subhead}
      </motion.p>

      <motion.div variants={wordVariants} className="mt-7 flex flex-wrap items-center gap-3">
        <motion.div
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
          transition={SPRING_PRESS}
        >
          <Link
            href={HERO_CONTENT.primaryCta.href}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-sm)] bg-primary px-5 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{HERO_CONTENT.primaryCta.label}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </motion.div>

        <motion.div
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
          transition={SPRING_PRESS}
        >
          <Link
            href={HERO_CONTENT.secondaryCta.href}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-surface/80 px-5 font-sans text-sm font-semibold text-foreground backdrop-blur-md transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>{HERO_CONTENT.secondaryCta.label}</span>
          </Link>
        </motion.div>
      </motion.div>

      <motion.div variants={wordVariants} className="mt-7 w-full">
        <HeroRepoInput />
      </motion.div>
    </motion.div>
  );
}
