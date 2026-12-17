import React from "react";
import { GlowBlob } from "@/components/marketing/primitives/GlowBlob";
import { GridBackground } from "@/components/marketing/primitives/GridBackground";
import { HeroCopyBlock } from "@/components/marketing/HeroCopyBlock";
import { HeroFloatingCards } from "@/components/marketing/HeroFloatingCards";
import { MetricsStrip } from "@/components/marketing/MetricsStrip";
import { MarketingHeroSceneLoader } from "@/components/three/MarketingHeroSceneLoader";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24"
      aria-label="Structa hero overview"
    >
      <GridBackground variant="grid" />
      <GlowBlob variant="dual" className="-top-28 left-1/3 h-96 w-96" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <HeroCopyBlock />
          </div>

          {/* 3D canvas always keeps dark void background in both light and dark modes (design.md §8) */}
          <div className="dark relative h-[380px] sm:h-[460px] lg:col-span-6 lg:h-[520px] overflow-hidden rounded-[var(--radius-lg)] border border-border bg-background text-foreground shadow-md">
            <MarketingHeroSceneLoader variant="hero" />
            <HeroFloatingCards />
          </div>
        </div>

        {/* Accessible screen-reader text summary for non-3D perception */}
        <p className="sr-only">
          Interactive 3D dependency graph illustrating repository file nodes colored by complexity
          (green for healthy, amber for moderate, red for high complexity and circular dependencies)
          connected by directional edges.
        </p>

        <MetricsStrip />
      </div>
    </section>
  );
}
