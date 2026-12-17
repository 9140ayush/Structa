import React from "react";
import Link from "next/link";
import { FOOTER_COLUMNS } from "@/lib/marketing-content";
import { StructaLogoBadge } from "@/components/shared/StructaLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="border-t border-border bg-surface/80 backdrop-blur-md"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 max-w-sm">
            <Link
              href="/"
              aria-label="Structa home"
              className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <StructaLogoBadge size="md" className="group-hover:scale-105" />
              <span className="font-heading text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                Structa
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              An AI-powered platform that helps you understand any codebase — with an interactive 3D
              architecture map and grounded file citations.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-sans text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <div className="flex flex-col items-center gap-2 text-center font-mono text-xs text-muted-foreground sm:flex-row sm:gap-4 sm:text-left">
            <p>&copy; {year} Structa. Built for codebase clarity.</p>
            <span className="hidden sm:inline">&middot;</span>
            <p>Explorer Mode is free for public GitHub repositories.</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground">Theme:</span>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
