"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { StructaLogoBadge } from "@/components/shared/StructaLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { MARKETING_NAV_LINKS } from "@/lib/marketing-content";
import { SPRING_PRESS, TRANSITION_SLOW } from "@/lib/marketing-motion";
import { cn } from "@/lib/utils";

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        openBtnRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className="sticky top-3 z-40 mx-auto w-full max-w-[1440px] px-4 sm:px-6"
        role="banner"
      >
        <div
          className={cn(
            "mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full px-3 sm:px-5 transition-all duration-200",
            scrolled
              ? "border border-border bg-surface/75 backdrop-blur-xl shadow-md"
              : "border border-transparent bg-transparent",
          )}
        >
          <Link
            href="/"
            aria-label="Structa home"
            className="group flex items-center gap-2.5 rounded-full py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <StructaLogoBadge size="sm" className="group-hover:scale-105" />
            <span className="font-heading text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
              Structa
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {MARKETING_NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1.5 font-sans text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <ThemeToggle className="h-8 w-8 rounded-full" />
            <Show
              when="signed-in"
              fallback={
                <>
                  <Link
                    href="/sign-in"
                    className="rounded-full px-3.5 py-1.5 font-sans text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Sign in
                  </Link>
                  <motion.div
                    whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                    transition={SPRING_PRESS}
                  >
                    <Link
                      href="/sign-up"
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>Get started</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </motion.div>
                </>
              }
            >
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Open dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <UserButton />
            </Show>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle className="h-8 w-8 rounded-full" />
            <button
              ref={openBtnRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-marketing-menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-marketing-menu"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={TRANSITION_SLOW}
            className="fixed inset-0 z-50 flex flex-col bg-background/95 p-6 backdrop-blur-xl md:hidden"
          >
            <div className="flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <StructaLogoBadge size="md" />
                <span className="font-heading text-lg font-semibold text-foreground">Structa</span>
              </Link>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openBtnRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="mt-10 flex flex-col gap-2" aria-label="Mobile links">
              {MARKETING_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[var(--radius-md)] border border-transparent px-4 py-3 font-heading text-xl font-semibold text-foreground transition-colors hover:border-border hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto flex flex-col gap-3 border-t border-border pt-6">
              <Show
                when="signed-in"
                fallback={
                  <>
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface px-4 py-3 font-sans text-sm font-semibold text-foreground hover:bg-secondary"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-primary px-4 py-3 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary"
                    >
                      <span>Get started</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </>
                }
              >
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-primary px-4 py-3 font-sans text-sm font-semibold text-primary-foreground shadow-glow-primary"
                >
                  <span>Open dashboard</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Show>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
