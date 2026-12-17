"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  AlertCircle,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { DEMO_VIDEO_CONTENT } from "@/lib/marketing-content";
import { SPRING_PRESS } from "@/lib/marketing-motion";
import { cn } from "@/lib/utils";

// TODO(video): Replace public/demo/structa-demo-poster.webp and drop public/demo/structa-demo.mp4
// and public/demo/structa-demo.webm + public/demo/structa-demo.vtt captions into /public/demo/.

export function DemoPlayer() {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [started, setStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoMissing, setVideoMissing] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);

  // Subtle cursor tilt
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useTransform(mouseY, [0, 1], [2.5, -2.5]);
  const rotateY = useTransform(mouseX, [0, 1], [-2.5, 2.5]);
  const glowBg = useMotionTemplate`radial-gradient(480px circle at ${useTransform(mouseX, (v) => v * 100)}% ${useTransform(mouseY, (v) => v * 100)}%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 70%)`;

  useEffect(() => {
    // Probe whether a real MP4/WebM demo recording has been added yet without preloading bytes
    let cancelled = false;
    fetch("/demo/structa-demo.mp4", { method: "HEAD" })
      .then((res) => {
        if (!cancelled && !res.ok) setVideoMissing(true);
      })
      .catch(() => {
        if (!cancelled) setVideoMissing(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-advance simulated chapter loop when showing fallback animated mockup
  useEffect(() => {
    if (!videoMissing || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveChapterIdx((prev) => (prev + 1) % DEMO_VIDEO_CONTENT.chapters.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [videoMissing, reducedMotion]);

  const togglePlay = () => {
    if (videoMissing) {
      setStarted(true);
      setIsPlaying((prev) => !prev);
      return;
    }

    if (!started) {
      setStarted(true);
      setIsPlaying(true);
      window.setTimeout(() => {
        videoRef.current?.play().catch(() => setVideoMissing(true));
      }, 40);
      return;
    }

    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  };

  const seekToChapter = (idx: number, seconds: number) => {
    setActiveChapterIdx(idx);
    if (videoMissing) {
      setStarted(true);
      setIsPlaying(true);
      return;
    }
    if (!started) {
      setStarted(true);
      setIsPlaying(true);
    }
    window.setTimeout(() => {
      const vid = videoRef.current;
      if (vid) {
        vid.currentTime = seconds;
        void vid.play();
        setIsPlaying(true);
      }
    }, 40);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePlay();
    } else if (e.key.toLowerCase() === "m") {
      e.preventDefault();
      toggleMute();
    } else if (e.key.toLowerCase() === "f") {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / Math.max(1, rect.width));
    mouseY.set((e.clientY - rect.top) / Math.max(1, rect.height));
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const currentChapter = DEMO_VIDEO_CONTENT.chapters[activeChapterIdx];

  return (
    <div className="mx-auto max-w-5xl">
      <motion.div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={reducedMotion ? undefined : { rotateX, rotateY }}
        className="group relative overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface/80 shadow-md backdrop-blur-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Structa 60-second product walkthrough player. Press Space or K to play or pause, M to mute, F for fullscreen."
      >
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: glowBg }}
          />
        )}

        {/* Browser chrome header */}
        <div className="relative z-10 flex items-center justify-between border-b border-border bg-surface-elevated/80 px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
          </div>
          <div className="rounded-full border border-border bg-background/70 px-3 py-0.5 font-mono text-[11px] text-muted-foreground">
            {DEMO_VIDEO_CONTENT.chromeUrl}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute demo" : "Mute demo"}
              className="rounded-[var(--radius-sm)] p-1 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
              className="rounded-[var(--radius-sm)] p-1 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Viewport stage */}
        <div className="dark relative aspect-video w-full overflow-hidden bg-background text-foreground">
          {!started && !videoMissing && (
            <>
              <Image
                src="/demo/structa-demo-poster.webp"
                alt="Structa 3D architecture graph and citation preview poster"
                fill
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/35">
                <motion.button
                  type="button"
                  onClick={togglePlay}
                  whileTap={reducedMotion ? undefined : { scale: 0.94 }}
                  transition={SPRING_PRESS}
                  aria-label="Play 60-second Structa demo video"
                  className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-primary/40 bg-primary text-primary-foreground shadow-glow-primary transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  <Play className="ml-1 h-6 w-6 fill-current" aria-hidden="true" />
                </motion.button>
                <span className="mt-3 rounded-full border border-border bg-surface/85 px-3 py-1 font-mono text-xs text-foreground backdrop-blur-md">
                  Watch 60s walkthrough
                </span>
              </div>
            </>
          )}

          {started && !videoMissing && (
            <video
              ref={videoRef}
              controls
              playsInline
              muted={isMuted}
              preload="none"
              poster="/demo/structa-demo-poster.webp"
              onError={() => setVideoMissing(true)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
            >
              <source src="/demo/structa-demo.webm" type="video/webm" />
              <source src="/demo/structa-demo.mp4" type="video/mp4" />
              <track
                kind="captions"
                src="/demo/structa-demo.vtt"
                srcLang="en"
                label="English captions"
                default
              />
            </video>
          )}

          {/* Animated Framer Motion product mockup fallback when /public/demo/ video files are missing */}
          {videoMissing && (
            <div className="relative flex h-full w-full flex-col justify-between p-5 sm:p-8">
              <Image
                src="/demo/structa-demo-poster.webp"
                alt="Structa architecture preview backdrop"
                fill
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover opacity-25"
              />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/15 px-3 py-1 font-mono text-[11px] text-accent">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Interactive Preview Loop ({currentChapter.label})</span>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveChapterIdx(0)}
                  aria-label="Restart preview sequence"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/80 px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Restart</span>
                </button>
              </div>

              <div className="relative z-10 my-auto grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
                {/* Simulated animated graph panel */}
                <div className="sm:col-span-7 rounded-[var(--radius-md)] border border-border bg-surface/90 p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-3">
                    <span>STAGE // {currentChapter.label.toUpperCase()}</span>
                    <span className="text-primary">{currentChapter.durationLabel}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      "middleware.ts",
                      "lib/github.ts",
                      "models/Module.ts",
                      "lib/layout.ts",
                      "api/chat",
                      "lib/parser.ts",
                    ].map((file, idx) => {
                      const active = (activeChapterIdx + idx) % 3 === 0;
                      return (
                        <motion.div
                          key={file}
                          animate={
                            reducedMotion
                              ? undefined
                              : {
                                  borderColor: active
                                    ? "rgba(61,220,151,0.75)"
                                    : "rgba(36,40,51,1)",
                                  scale: active ? 1.03 : 1,
                                }
                          }
                          transition={{ duration: 0.35 }}
                          className="rounded-[var(--radius-sm)] border border-border bg-background/80 px-2.5 py-2 font-mono text-[10px] sm:text-[11px] text-foreground truncate"
                        >
                          <span
                            className={cn(
                              "mr-1.5 inline-block h-1.5 w-1.5 rounded-full",
                              idx === 5 ? "bg-danger" : active ? "bg-primary" : "bg-accent",
                            )}
                          />
                          {file}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Simulated Copilot / Health summary readout */}
                <div className="sm:col-span-5 rounded-[var(--radius-md)] border border-border bg-surface/90 p-4 backdrop-blur-md space-y-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-accent">
                    {activeChapterIdx === 0 && "Resolving public repository…"}
                    {activeChapterIdx === 1 && "3D Graph & Cycle Detection"}
                    {activeChapterIdx === 2 && "Ask the Codebase — Cited Answer"}
                    {activeChapterIdx === 3 && "Codebase Health Diagnostics"}
                  </div>
                  <p className="text-xs leading-relaxed text-foreground">
                    {activeChapterIdx === 0 &&
                      "Validating github.com/vercel/next.js and queuing background AST parser."}
                    {activeChapterIdx === 1 &&
                      "78 module clusters laid out with complexity heatmap and 1 circular dependency flagged."}
                    {activeChapterIdx === 2 &&
                      "Auth tokens validate in middleware.ts before workspace queries touch MongoDB."}
                    {activeChapterIdx === 3 &&
                      "Health score 86/100. Inspect hotspots in Codebase Health or follow Reading Path."}
                  </p>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
                    <AlertCircle className="h-3 w-3 text-warning shrink-0" aria-hidden="true" />
                    <span>TODO(video): drop MP4/WebM in /public/demo/</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
                <span>Keyboard: Space play/pause · M mute · F fullscreen</span>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/85 px-3 py-1 text-foreground hover:border-primary/50 cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{isPlaying ? "Pause" : "Play"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Chapter seek pills */}
      <div
        className="mt-4 flex flex-wrap items-center justify-center gap-2"
        role="group"
        aria-label="Demo chapters"
      >
        {DEMO_VIDEO_CONTENT.chapters.map((chap, idx) => {
          const isActive = idx === activeChapterIdx;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => seekToChapter(idx, chap.timestampSeconds)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                isActive
                  ? "border-primary/50 bg-primary/15 text-primary"
                  : "border-border bg-surface/70 text-muted-foreground hover:border-accent/40 hover:text-foreground",
              )}
            >
              <span>{chap.label}</span>
              <span className="text-[10px] opacity-75">{chap.durationLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
