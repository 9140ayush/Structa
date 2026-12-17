/**
 * app/(dashboard)/repos/[repoId]/layout.tsx
 *
 * Persistent navigation shell for the repository multi-section experience.
 * Wraps all /repos/[repoId]/* sub-pages with:
 *   1. A repo context bar (back button, repo name, repo health indicator, sync status)
 *   2. The horizontal section tab bar (Phase 11.1)
 *
 * Verifies repository existence and access permissions via verifyRepoAccess.
 * Handles invalid IDs, deleted repositories, and unauthorized access with dedicated states.
 * Server Component.
 */

import React from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { RepoLayoutShell } from "@/components/shared/RepoLayoutShell";
import { verifyRepoAccess } from "@/lib/repo-auth";
import Link from "next/link";
import { AlertTriangle, Lock, Search, ArrowLeft, LayoutDashboard } from "lucide-react";

interface RepoLayoutProps {
  children: React.ReactNode;
  params: Promise<{ repoId: string }>;
}

export default async function RepoLayout({ children, params }: RepoLayoutProps) {
  const { repoId } = await params;

  // 1. Auth check
  const { userId, orgId } = await auth();
  if (!userId) redirect("/sign-in");

  // 2. Resilient repository access verification
  const authResult = await verifyRepoAccess(repoId, userId, orgId);

  if (!authResult.authorized || !authResult.repo) {
    if (authResult.status === 404) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-warning/10 border border-warning/20 flex items-center justify-center mb-6 text-warning shadow-sm">
            <Search className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-heading font-bold text-foreground mb-2">
            Repository Not Found
          </h2>
          <p className="text-sm font-mono text-muted-foreground max-w-md mb-8">
            The repository you are trying to view does not exist or may have been deleted from your
            workspace.
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-primary text-background hover:bg-primary-hover transition-colors shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Dashboard
            </Link>
          </div>
        </div>
      );
    }

    if (authResult.status === 403) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-danger/10 border border-danger/20 flex items-center justify-center mb-6 text-danger shadow-sm">
            <Lock className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-heading font-bold text-foreground mb-2">Access Denied</h2>
          <p className="text-sm font-mono text-muted-foreground max-w-md mb-8">
            You do not have permission to view this repository. Please switch to the organization
            that owns this repository in the top navigation.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" />
            Go to Dashboard
          </Link>
        </div>
      );
    }

    // Default error fallback (invalid ID, DB error)
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center mb-6 text-destructive shadow-sm">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-heading font-bold text-foreground mb-2">
          Invalid Repository Identifier
        </h2>
        <p className="text-sm font-mono text-muted-foreground max-w-md mb-8">
          The requested repository identifier is malformed or invalid.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-primary text-background hover:bg-primary-hover transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Repositories
        </Link>
      </div>
    );
  }

  const repo = authResult.repo;

  return (
    <RepoLayoutShell
      repoId={repoId}
      repoName={repo.name}
      repoUrl={repo.url}
      healthScore={repo.healthScore ?? 100}
    >
      {children}
    </RepoLayoutShell>
  );
}
