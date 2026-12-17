import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HERO_CONTENT } from "@/lib/marketing-content";
import { MarketingHeroSceneLoader } from "@/components/three/MarketingHeroSceneLoader";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { GradientText } from "@/components/marketing/primitives/GradientText";

export function FinalCta() {
  return (
    <section className="relative py-20 sm:py-24" aria-labelledby="final-cta-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="dark relative overflow-hidden rounded-[var(--radius-lg)] border border-border bg-background text-foreground shadow-md">
            {/* Compact background 3D graph echo */}
            <div className="absolute inset-0 opacity-60">
              <MarketingHeroSceneLoader variant="cta" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/60" />

            <div className="relative z-10 mx-auto max-w-2xl px-6 py-16 text-center sm:px-10 sm:py-24">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">
                Ready in under a minute
              </p>
              <h2
                id="final-cta-heading"
                className="mt-3 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-5xl"
              >
                Stop reading files. <GradientText>Start seeing architecture.</GradientText>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                Connect your team workspace for private repositories or inspect any public GitHub
                repo right now in Explorer Mode.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={HERO_CONTENT.primaryCta.href}
                  className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-sm)] bg-primary px-6 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{HERO_CONTENT.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={HERO_CONTENT.secondaryCta.href}
                  className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-surface/85 px-6 font-sans text-sm font-semibold text-foreground backdrop-blur-md transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{HERO_CONTENT.secondaryCta.label}</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
