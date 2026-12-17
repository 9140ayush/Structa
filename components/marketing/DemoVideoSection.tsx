import React from "react";
import { DEMO_VIDEO_CONTENT } from "@/lib/marketing-content";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";
import { GlowBlob } from "@/components/marketing/primitives/GlowBlob";
import { DemoPlayer } from "@/components/marketing/DemoPlayer";

export function DemoVideoSection() {
  return (
    <section
      id="demo"
      className="relative overflow-hidden py-20 sm:py-24"
      aria-labelledby="demo-heading"
    >
      <GlowBlob
        variant="primary"
        className="left-1/2 top-24 h-72 w-72 -translate-x-1/2 opacity-60"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={DEMO_VIDEO_CONTENT.eyebrow}
            title={DEMO_VIDEO_CONTENT.title}
            subtitle={DEMO_VIDEO_CONTENT.subtitle}
            headingId="demo-heading"
            className="mb-12"
          />
        </Reveal>

        <Reveal delay={0.08}>
          <DemoPlayer />
        </Reveal>
      </div>
    </section>
  );
}
