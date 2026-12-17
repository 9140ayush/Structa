import React from "react";
import { TECH_MARQUEE_ITEMS } from "@/lib/marketing-content";
import { MarqueeRow } from "@/components/marketing/MarqueeRow";

export function TechMarquee() {
  return (
    <MarqueeRow
      items={TECH_MARQUEE_ITEMS}
      direction="right"
      durationSeconds={38}
      variant="tech"
      label="Technologies powering and integrated with Structa"
    />
  );
}
