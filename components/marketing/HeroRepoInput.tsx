"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowRight, Loader2, X } from "lucide-react";
import { HERO_CONTENT } from "@/lib/marketing-content";
import { SPRING_PRESS } from "@/lib/marketing-motion";
import { safeFetchJson } from "@/lib/api-client";

interface ResolveResponse {
  success: boolean;
  data?: {
    canonicalKey: string;
  };
  error?: string;
}

export function HeroRepoInput() {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (rawTarget: string) => {
    const trimmed = rawTarget.trim();
    if (!trimmed) {
      setError("Enter a public GitHub repository such as owner/repo.");
      return;
    }

    // Light shape guard upfront; authoritative validation runs inside /api/explorer/resolve
    if (trimmed.length < 3 || !trimmed.includes("/")) {
      setError("Use the format owner/repo or paste a full github.com/owner/repo URL.");
      return;
    }

    setIsResolving(true);
    setError(null);

    const res = await safeFetchJson<ResolveResponse>("/api/explorer/resolve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urlOrShorthand: trimmed }),
    });

    if (!res.ok || !res.data?.success || !res.data.data?.canonicalKey) {
      setError(res.error || res.data?.error || "Could not resolve that public repository.");
      setIsResolving(false);
      return;
    }

    router.push(`/explorer/${res.data.data.canonicalKey}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleAnalyze(value);
  };

  return (
    <div className="w-full max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="relative flex flex-col gap-2 rounded-[var(--radius-md)] border border-border bg-surface/75 p-1.5 backdrop-blur-xl shadow-md sm:flex-row sm:items-center focus-within:border-primary/50"
        aria-label="Analyze a public GitHub repository"
      >
        <div className="flex flex-1 items-center gap-1.5 pl-3 pr-2">
          <span className="select-none font-mono text-xs text-muted-foreground shrink-0">
            {HERO_CONTENT.inputPrefix}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder={HERO_CONTENT.inputPlaceholder}
            disabled={isResolving}
            autoComplete="off"
            spellCheck={false}
            aria-label="Public GitHub repository owner and name"
            className="w-full bg-transparent py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none disabled:opacity-60"
          />
          {value && !isResolving && (
            <button
              type="button"
              onClick={() => {
                setValue("");
                setError(null);
                inputRef.current?.focus();
              }}
              aria-label="Clear repository input"
              className="rounded-[var(--radius-sm)] p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <motion.button
          type="submit"
          disabled={isResolving}
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
          transition={SPRING_PRESS}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-primary px-4 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {isResolving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Resolving…</span>
            </>
          ) : (
            <>
              <span>{HERO_CONTENT.inputButtonLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </motion.button>
      </form>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 4 }}
            role="alert"
            className="mt-2.5 flex items-start gap-2 rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-3 py-2 font-mono text-xs text-danger"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] text-muted-foreground">Quick try:</span>
        {HERO_CONTENT.quickPicks.map((item) => (
          <button
            key={item.value}
            type="button"
            disabled={isResolving}
            onClick={() => {
              setValue(item.value);
              void handleAnalyze(item.value);
            }}
            className="rounded-full border border-border bg-surface/60 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
