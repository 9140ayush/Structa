"use client";

import React, { Component, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";

interface MarketingHeroSceneLoaderProps {
  variant?: "hero" | "cta";
  className?: string;
}

function GraphPosterFallback({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden bg-background flex items-center justify-center",
        className,
      )}
      role="img"
      aria-label="3D architecture dependency map preview showing interconnected repository modules and a circular dependency cycle"
    >
      <svg
        viewBox="0 0 640 420"
        className="h-full w-full max-w-2xl opacity-90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g stroke="#7C9CFF" strokeOpacity="0.35" strokeWidth="1.4">
          <line x1="160" y1="150" x2="290" y2="120" />
          <line x1="290" y1="120" x2="420" y2="160" />
          <line x1="290" y1="120" x2="310" y2="250" />
          <line x1="160" y1="150" x2="210" y2="280" />
          <line x1="310" y1="250" x2="465" y2="265" />
          <line x1="420" y1="160" x2="465" y2="265" />
          <line x1="210" y1="280" x2="310" y2="250" />
          <line x1="120" y1="230" x2="210" y2="280" />
        </g>
        <g stroke="#F0576B" strokeOpacity="0.75" strokeWidth="1.8" strokeDasharray="4 4">
          <line x1="310" y1="250" x2="385" y2="215" />
          <line x1="385" y1="215" x2="355" y2="315" />
          <line x1="355" y1="315" x2="310" y2="250" />
        </g>
        <circle cx="160" cy="150" r="10" fill="#3DDC97" fillOpacity="0.9" />
        <circle cx="290" cy="120" r="14" fill="#3DDC97" />
        <circle cx="420" cy="160" r="11" fill="#F2B84B" />
        <circle cx="465" cy="265" r="9" fill="#3DDC97" />
        <circle cx="210" cy="280" r="12" fill="#7C9CFF" />
        <circle cx="120" cy="230" r="7" fill="#3DDC97" />
        <circle cx="310" cy="250" r="13" fill="#F0576B" />
        <circle cx="385" cy="215" r="10" fill="#F0576B" />
        <circle cx="355" cy="315" r="9" fill="#F0576B" />
      </svg>
    </div>
  );
}

const DynamicMarketingHeroScene = dynamic(
  () =>
    import("@/components/three/MarketingHeroScene").then((mod) => ({
      default: mod.MarketingHeroScene,
    })),
  {
    ssr: false,
    loading: () => <GraphPosterFallback />,
  },
);

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const subscribeNoop = () => () => {};

function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function MarketingHeroSceneLoader({
  variant = "hero",
  className,
}: MarketingHeroSceneLoaderProps) {
  const webglReady = useSyncExternalStore(subscribeNoop, checkWebGLAvailable, () => true);

  if (!webglReady) {
    return <GraphPosterFallback className={className} />;
  }

  return (
    <SceneErrorBoundary fallback={<GraphPosterFallback className={className} />}>
      <DynamicMarketingHeroScene variant={variant} className={className} />
    </SceneErrorBoundary>
  );
}
