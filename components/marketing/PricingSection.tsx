import React from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { PRICING_TIERS } from "@/lib/marketing-content";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { GradientText } from "@/components/marketing/primitives/GradientText";
import { cn } from "@/lib/utils";

interface PricingSectionProps {
  showFullComparisonLink?: boolean;
  headingAs?: "h1" | "h2";
}

export function PricingSection({
  showFullComparisonLink = true,
  headingAs = "h2",
}: PricingSectionProps) {
  return (
    <section id="pricing" className="relative py-20 sm:py-24" aria-labelledby="pricing-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {headingAs === "h1" ? (
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-accent/25 bg-accent/15 px-3 py-1 font-mono text-xs font-medium text-accent mb-4">
              Plans & Billing
            </span>
            <h1
              id="pricing-heading"
              className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            >
              Start free in Explorer. <GradientText>Scale with your org.</GradientText>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Public repository exploration is always free. Upgrade to Workspace plans for private
              repositories, team RBAC, and higher AI throughput.
            </p>
          </div>
        ) : (
          <Reveal>
            <SectionHeading
              eyebrow="Plans & Billing"
              headingId="pricing-heading"
              title={
                <>
                  Start free in Explorer. <GradientText>Scale with your org.</GradientText>
                </>
              }
              subtitle="Public repository exploration is always free. Upgrade to Workspace plans for private repositories, team RBAC, and higher AI throughput."
              className="mb-10"
            />
          </Reveal>
        )}

        {/* Test-mode notice per Memory.md — Stripe runs in test mode */}
        <div className="mx-auto mb-10 flex max-w-xl items-center justify-center gap-2 rounded-[var(--radius-md)] border border-warning/30 bg-warning/10 px-4 py-2.5 text-center font-mono text-xs text-warning">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Billing operates in Stripe Test Mode for evaluation — no live card charges are
            processed.
          </span>
        </div>

        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
          {PRICING_TIERS.map((tier, idx) => (
            <Reveal key={tier.id} delay={idx * 0.05} className="h-full">
              <div
                className={cn(
                  "relative flex h-full flex-col justify-between rounded-[var(--radius-lg)] border p-7 backdrop-blur-xl transition-colors",
                  tier.highlighted
                    ? "border-primary bg-surface/90 shadow-glow-primary"
                    : "border-border bg-surface/65 shadow-sm hover:border-primary/35",
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-xl font-bold text-foreground">{tier.name}</h3>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                        tier.highlighted
                          ? "bg-primary/15 text-primary border border-primary/30"
                          : "bg-surface-elevated text-muted-foreground border border-border",
                      )}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {tier.description}
                  </p>

                  <div className="my-6 flex items-baseline gap-2 border-b border-border/80 pb-6">
                    <span className="font-heading text-4xl font-bold text-foreground">
                      {tier.price}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">/ {tier.period}</span>
                  </div>

                  <ul className="space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-foreground">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={tier.ctaHref}
                  className={cn(
                    "mt-8 inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 py-3 font-sans text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    tier.highlighted
                      ? "bg-primary text-primary-foreground shadow-glow-primary hover:bg-primary-hover"
                      : "border border-border bg-surface-elevated text-foreground hover:bg-secondary",
                  )}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>

        {showFullComparisonLink && (
          <div className="mt-10 text-center">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-sm)] px-2 py-1"
            >
              <span>Compare all features and billing limits</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
