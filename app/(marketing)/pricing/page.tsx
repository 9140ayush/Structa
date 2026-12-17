import React from "react";
import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { PRICING_COMPARISON_ROWS } from "@/lib/marketing-content";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FinalCta } from "@/components/marketing/FinalCta";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";

export const metadata: Metadata = {
  title: "Pricing | Structa — 3D Codebase Intelligence",
  description:
    "Explore public GitHub repositories for free in Explorer Mode, or upgrade Workspace Mode for private repositories, team RBAC, and higher AI limits.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "Pricing | Structa",
    description:
      "Public repository exploration is always free. Compare Free, Pro, and Organization plans.",
    url: "/pricing",
    type: "website",
    siteName: "Structa",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing | Structa",
    description: "Compare Free, Pro, and Organization Workspace plans for Structa.",
  },
};

function CellValue({ value, highlight = false }: { value: string | boolean; highlight?: boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <Check className="mx-auto h-4 w-4 text-primary" aria-label="Included" />
    ) : (
      <X className="mx-auto h-4 w-4 text-muted-foreground/45" aria-label="Not included" />
    );
  }
  return (
    <span className={highlight ? "font-semibold text-primary" : "text-muted-foreground"}>
      {value}
    </span>
  );
}

export default function PricingPage() {
  return (
    <>
      <PricingSection showFullComparisonLink={false} headingAs="h1" />

      {/* Side-by-side comparison table */}
      <section className="py-12 sm:py-16" aria-labelledby="comparison-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Feature Matrix"
              headingId="comparison-heading"
              title="Compare plans side by side"
              className="mb-10"
            />
          </Reveal>

          <Reveal delay={0.05}>
            <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface/75 backdrop-blur-xl shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface-elevated/80">
                      <th
                        scope="col"
                        className="px-6 py-4 font-heading font-semibold text-foreground"
                      >
                        Capability
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-4 text-center font-heading font-semibold text-foreground"
                      >
                        Free ($0)
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-4 text-center font-heading font-semibold text-primary"
                      >
                        Pro ($29/mo)
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-4 text-center font-heading font-semibold text-foreground"
                      >
                        Organization ($99/mo)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {PRICING_COMPARISON_ROWS.map((row) => (
                      <tr key={row.name} className="transition-colors hover:bg-surface-elevated/40">
                        <td className="px-6 py-3.5">
                          <span className="block font-sans font-medium text-foreground">
                            {row.name}
                          </span>
                          <span className="mt-0.5 block font-mono text-[10px] text-muted-foreground">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-xs">
                          <CellValue value={row.free} />
                        </td>
                        <td className="bg-primary/5 px-4 py-3.5 text-center font-mono text-xs">
                          <CellValue value={row.pro} highlight />
                        </td>
                        <td className="px-4 py-3.5 text-center font-mono text-xs">
                          <CellValue value={row.org} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <FaqSection
        title="Pricing & Billing FAQ"
        subtitle="Clear answers on Explorer Mode, private Workspace billing, and evaluation limits."
      />

      <FinalCta />
    </>
  );
}
