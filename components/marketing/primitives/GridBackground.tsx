import React from "react";
import { cn } from "@/lib/utils";

interface GridBackgroundProps {
  variant?: "grid" | "dots";
  className?: string;
}

export function GridBackground({ variant = "grid", className }: GridBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_55%,transparent_100%)]",
        variant === "grid"
          ? "bg-[linear-gradient(to_right,color-mix(in_srgb,var(--border)_45%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--border)_45%,transparent)_1px,transparent_1px)] bg-[size:48px_48px]"
          : "bg-[radial-gradient(color-mix(in_srgb,var(--border)_75%,transparent)_1px,transparent_1px)] bg-[size:20px_20px]",
        className,
      )}
    />
  );
}
