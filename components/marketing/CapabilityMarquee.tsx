import React from "react";
import { CAPABILITY_MARQUEE_ITEMS } from "@/lib/marketing-content";
import { MarqueeRow } from "@/components/marketing/MarqueeRow";

export function CapabilityMarquee() {
  return (
    <MarqueeRow
      items={CAPABILITY_MARQUEE_ITEMS}
      direction="left"
      durationSeconds={40}
      variant="pill"
      label="Structa repository intelligence capabilities"
    />
  );
}
