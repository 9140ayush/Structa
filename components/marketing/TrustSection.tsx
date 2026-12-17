import React from "react";
import { CheckCircle2, Globe, KeyRound, Lock, ShieldCheck, Webhook } from "lucide-react";
import { TRUST_ITEMS, type TrustItem } from "@/lib/marketing-content";
import { BentoCard } from "@/components/marketing/BentoCard";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";

function TrustIcon({ name }: { name: TrustItem["iconName"] }) {
  switch (name) {
    case "shield":
      return <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />;
    case "lock":
      return <Lock className="h-4 w-4 text-primary" aria-hidden="true" />;
    case "key":
      return <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />;
    case "webhook":
      return <Webhook className="h-4 w-4 text-accent" aria-hidden="true" />;
    case "globe":
      return <Globe className="h-4 w-4 text-primary" aria-hidden="true" />;
    case "check":
      return <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />;
  }
}

export function TrustSection() {
  return (
    <section id="trust" className="relative py-20 sm:py-24" aria-labelledby="trust-heading">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Security & Isolation"
            headingId="trust-heading"
            title="Built with tenant isolation and server-side checks"
            subtitle="Every workspace route, database query, and AI prompt enforces organizational boundaries on the server."
            className="mb-12"
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {TRUST_ITEMS.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.04}>
              <BentoCard accentTone={idx % 2 === 0 ? "primary" : "accent"} className="h-full">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-background/70">
                    <TrustIcon name={item.iconName} />
                  </div>
                  <span className="rounded-full border border-border bg-background/70 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {item.badge}
                  </span>
                </div>

                <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </BentoCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
