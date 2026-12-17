/**
 * components/shared/RepoLayoutShell.tsx
 *
 * Client shell for the repository section layout.
 * Features:
 *  - Automatic sync on repository open (checked via ?auto=true with concurrency lock)
 *  - Live synchronization status pill (Syncing..., Synced, Sync Failed)
 *  - One-click manual sync with duplicate click protection
 *  - Unified Search (Cmd+K)
 *  - Section tab navigation across all 13 intelligence views
 */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, GitBranch, Search, RefreshCw, AlertCircle } from "lucide-react";
import { RepoNavTabs } from "@/components/shared/RepoNavTabs";
import { UnifiedSearchModal } from "@/components/shared/UnifiedSearchModal";
import { safeFetchJson } from "@/lib/api-client";

interface RepoLayoutShellProps {
  repoId: string;
  repoName: string;
  repoUrl: string;
  healthScore: number;
  children: React.ReactNode;
}

function getHealthColor(score: number): string {
  if (score >= 80) return "text-primary";
  if (score >= 60) return "text-warning";
  return "text-danger";
}

interface RepoIntelligenceData {
  fileTree?: Array<{ id: string; path: string; name: string; type: string; summary?: string }>;
  detectedTech?: Array<{ name: string; category: string }>;
  topImportedModules?: Array<{ id: string; path: string; name: string }>;
}

export function RepoLayoutShell({
  repoId,
  repoName,
  repoUrl,
  healthScore: initialHealthScore,
  children,
}: RepoLayoutShellProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [intelligenceData, setIntelligenceData] = useState<RepoIntelligenceData | null>(null);
  const [healthScore, setHealthScore] = useState(initialHealthScore);
  const [syncStatus, setSyncStatus] = useState<"not_synced" | "syncing" | "completed" | "failed">(
    "not_synced",
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  // Poll sync status until finished
  const pollSyncStatus = useCallback(() => {
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      const res = await safeFetchJson<{
        data?: {
          syncStatus?: string;
          healthScore?: number;
          syncError?: string;
        };
      }>(`/api/repos/${repoId}/sync`);

      if (res.ok && res.data?.data) {
        const status = res.data.data.syncStatus;
        if (status === "completed") {
          setSyncStatus("completed");
          if (res.data.data.healthScore) {
            setHealthScore(res.data.data.healthScore);
          }
          clearInterval(interval);
          // Broadcast custom event so active section (graph/overview) can reload data
          window.dispatchEvent(new CustomEvent("structa:repo-synced", { detail: { repoId } }));
          return;
        } else if (status === "failed") {
          setSyncStatus("failed");
          setSyncError(res.data.data.syncError || "Synchronization failed.");
          clearInterval(interval);
          return;
        }
      }

      if (attempts > 30) {
        clearInterval(interval);
        setSyncStatus("failed");
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [repoId]);

  // Automatic sync check on initial open
  useEffect(() => {
    let active = true;

    async function checkAutoSync() {
      // 1. Fetch search data
      safeFetchJson<RepoIntelligenceData>(`/api/repos/${repoId}/intelligence`).then((res) => {
        if (active && res.ok && res.data) {
          setIntelligenceData(res.data);
        }
      });

      // 2. Trigger automatic sync check (?auto=true)
      const syncRes = await safeFetchJson<{
        status?: string;
        data?: { status?: string; isFresh?: boolean; healthScore?: number };
      }>(`/api/repos/${repoId}/sync?auto=true`, { method: "POST" });

      if (!active) return;

      if (syncRes.ok) {
        const status = syncRes.data?.data?.status || syncRes.data?.status;
        if (status === "syncing") {
          setSyncStatus("syncing");
          pollSyncStatus();
        } else if (status === "completed" || syncRes.data?.data?.isFresh) {
          setSyncStatus("completed");
          if (syncRes.data?.data?.healthScore) {
            setHealthScore(syncRes.data.data.healthScore);
          }
        }
      } else {
        // Non-blocking error
        setSyncStatus("failed");
        setSyncError(syncRes.error || "Auto-sync check failed.");
      }
    }

    checkAutoSync();

    return () => {
      active = false;
    };
  }, [repoId, pollSyncStatus]);

  // Manual sync trigger
  const handleManualSync = async () => {
    if (syncStatus === "syncing") return;
    setSyncStatus("syncing");
    setSyncError(null);

    const res = await safeFetchJson<{
      data?: { status?: string; healthScore?: number };
      healthScore?: number;
    }>(`/api/repos/${repoId}/sync`, { method: "POST" });

    if (res.ok) {
      const newScore = res.data?.data?.healthScore ?? res.data?.healthScore;
      if (newScore) setHealthScore(newScore);
      setSyncStatus("completed");
      window.dispatchEvent(new CustomEvent("structa:repo-synced", { detail: { repoId } }));
    } else {
      setSyncStatus("failed");
      setSyncError(res.error || "Manual sync failed.");
    }
  };

  return (
    <div
      className="-mx-4 sm:-mx-6 lg:-mx-8 -my-8 flex flex-col"
      style={{ height: "calc(100vh - 4rem)" }}
    >
      {/* Context Bar */}
      <div className="h-12 border-b border-border bg-card/60 backdrop-blur-md flex items-center px-4 sm:px-6 gap-3 shrink-0 justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="flex items-center justify-center w-7 h-7 rounded-md border border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>

          <div className="h-4 w-px bg-border shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <GitBranch className="w-3.5 h-3.5 text-accent shrink-0" />
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-heading font-semibold text-sm text-foreground hover:text-accent transition-colors truncate"
            >
              {repoName}
            </a>
          </div>

          <span
            className={`hidden sm:inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded-full border bg-card/50 ${getHealthColor(
              healthScore,
            )} border-current/20 shrink-0`}
            title="Repository Health Score"
          >
            <ShieldCheck className="w-3 h-3" />
            {healthScore}/100
          </span>

          {/* Live Sync Status Indicator & Trigger */}
          {syncStatus === "syncing" ? (
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-accent shrink-0"
              title="Repository analysis and indexing in progress"
            >
              <RefreshCw className="w-3 h-3 animate-spin shrink-0" />
              <span>Syncing…</span>
            </span>
          ) : syncStatus === "failed" ? (
            <button
              onClick={handleManualSync}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20 transition-colors shrink-0"
              title={syncError || "Sync failed. Click to retry."}
            >
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>Sync Failed &bull; Retry</span>
            </button>
          ) : (
            <button
              onClick={handleManualSync}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full border border-border bg-card/60 text-muted-foreground hover:text-foreground hover:border-accent/40 hover:bg-secondary/60 transition-colors shrink-0"
              title="Click to manually refresh repository data"
            >
              <RefreshCw className="w-3 h-3 shrink-0" />
              <span>Sync</span>
            </button>
          )}
        </div>

        {/* Global Search Trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1 rounded-md border border-border bg-card/60 hover:bg-secondary text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-accent" />
            <span className="hidden sm:inline">Search codebase...</span>
            <kbd className="text-[10px] bg-secondary px-1 py-0.2 rounded border border-border">
              ⌘K
            </kbd>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <RepoNavTabs repoId={repoId} onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">{children}</div>

      {/* Unified Search Modal */}
      <UnifiedSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        repoId={repoId}
        intelligenceData={intelligenceData}
      />
    </div>
  );
}
