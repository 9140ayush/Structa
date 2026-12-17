import React from "react";
import type { Metadata } from "next";
import { HeroSection } from "@/components/marketing/HeroSection";
import { CapabilityMarquee } from "@/components/marketing/CapabilityMarquee";
import { TechMarquee } from "@/components/marketing/TechMarquee";
import { DemoVideoSection } from "@/components/marketing/DemoVideoSection";
import { StorySection } from "@/components/marketing/StorySection";
import { BentoViews } from "@/components/marketing/BentoViews";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { CopilotDemo } from "@/components/marketing/CopilotDemo";
import { ModesSection } from "@/components/marketing/ModesSection";
import { HealthHeatmapDemo } from "@/components/marketing/HealthHeatmapDemo";
import { TrustSection } from "@/components/marketing/TrustSection";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FinalCta } from "@/components/marketing/FinalCta";

export const metadata: Metadata = {
  title: "Structa — See Your Codebase. Understand Its Architecture.",
  description:
    "An AI-powered platform that helps you understand any codebase. Turn any GitHub repository into a living 3D architecture map with grounded AI explanations and file citations.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Structa — See Your Codebase. Understand Its Architecture.",
    description:
      "Turn any GitHub repository into a living 3D architecture map with 13 intelligence views and an ask-the-codebase chat that cites real files.",
    url: "/",
    type: "website",
    siteName: "Structa",
  },
  twitter: {
    card: "summary_large_image",
    title: "Structa — Understand Any Codebase in 3D",
    description:
      "Interactive 3D dependency graphs, 13 codebase intelligence views, and grounded AI answers with real file citations.",
  },
};

const SOFTWARE_APPLICATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Structa",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  description:
    "An AI-powered platform that turns any GitHub repository into an explorable 3D architecture map with grounded AI chat and 13 repository intelligence views.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function MarketingLandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(SOFTWARE_APPLICATION_JSON_LD),
        }}
      />

      {/* 1. Hero centerpiece + 3D dependency map + repo analyzer + metrics */}
      <HeroSection />

      {/* 2. Dual opposite-direction capability and technology marquees */}
      <section
        className="border-y border-border/70 bg-surface/40 py-10 space-y-5"
        aria-label="Capabilities and stack"
      >
        <CapabilityMarquee />
        <TechMarquee />
      </section>

      {/* 3. Demo walkthrough player with chapter chips */}
      <DemoVideoSection />

      {/* 4. Scroll-driven problem-to-solution architecture story */}
      <StorySection />

      {/* 5. Thirteen repository intelligence views bento grid */}
      <BentoViews />

      {/* 6. Sticky four-step workflow */}
      <HowItWorks />

      {/* 7. Sample Copilot chat + citation highlight preview */}
      <CopilotDemo />

      {/* 8. Workspace vs Explorer operating modes */}
      <ModesSection />

      {/* 9. Interactive health heatmap & circular dependency matrix */}
      <HealthHeatmapDemo />

      {/* 10. Security & tenant isolation trust pillars */}
      <TrustSection />

      {/* 11. Pricing summary (Free / Pro / Organization in Stripe Test Mode) */}
      <PricingSection showFullComparisonLink headingAs="h2" />

      {/* 12. Doc-grounded FAQ accordion */}
      <FaqSection />

      {/* 13. Final CTA with compact 3D scene echo */}
      <FinalCta />
    </>
  );
}
