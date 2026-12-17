/**
 * app/api/repos/[repoId]/sync/route.ts
 *
 * Full repository synchronization and status API:
 * - GET: Retrieves current sync status, timestamps, and error messages.
 * - POST: Triggers repository re-parse and analysis pipeline:
 *     1. Validates auth and repository access permissions via verifyRepoAccess.
 *     2. Enforces concurrency sync lock (prevents duplicate jobs/double clicks).
 *     3. Supports automatic freshness check (?auto=true) to skip unnecessary syncs.
 *     4. Obtains GitHub token (Clerk OAuth token with GITHUB_TOKEN fallback).
 *     5. Fetches recursive file tree and parseable source files.
 *     6. Runs AST heuristic parsing pipeline and computes health score.
 *     7. Upserts Module documents and architecture snapshot.
 *     8. Updates repository syncStatus, lastSyncedAt, and health score.
 *     9. Dispatches background Gemini AI module summarization via Next.js after().
 *
 * Rules.md: AI failure must never block graph rendering.
 * Architecture.md §10: Grounded in repository data, never generic.
 */

import { NextRequest, NextResponse, after } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { Repository } from "@/models/Repository";
import { Module } from "@/models/Module";
import { Snapshot } from "@/models/Snapshot";
import { getRepoTree, getBatchFileContents, getRepoHeadSha } from "@/lib/github";
import { parseRepository, computeHealthScore } from "@/lib/parser";
import { computeGraphLayout, type RawModuleInput } from "@/lib/layout";
import { syncLimiter } from "@/lib/ratelimit";
import { summarizeModuleBatch, type SummarizeModuleInput } from "@/lib/ai/summarize";
import { verifyRepoAccess, shouldAutoSync, SYNC_LOCK_TIMEOUT_MS } from "@/lib/repo-auth";
import type { SyncResult } from "@/types/graph";
import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

const ParamsSchema = z.object({
  repoId: z.string().min(1, "repoId is required"),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Parse "owner/repo" from a GitHub URL */
function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.replace(/^\//, "").split("/");
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
    }
    return null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// GET Handler — Poll synchronization status
// ---------------------------------------------------------------------------

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ repoId: string }> },
): Promise<NextResponse> {
  try {
    const { userId, orgId } = await auth();
    const rawParams = await context.params;
    const parsed = ParamsSchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid repository ID." }, { status: 400 });
    }

    const { repoId } = parsed.data;
    const authResult = await verifyRepoAccess(repoId, userId, orgId);
    if (!authResult.authorized || !authResult.repo) {
      return NextResponse.json(
        { error: authResult.error ?? "Access denied." },
        { status: authResult.status },
      );
    }

    const repo = authResult.repo;
    const moduleCount = await Module.countDocuments({ repoId: repo._id });

    // Derive effective status if syncStatus is not explicitly set
    let effectiveStatus: string = repo.syncStatus || "not_synced";
    if (repo.syncStatus === "syncing" && repo.syncStartedAt) {
      // Check if sync lock has expired
      if (Date.now() - new Date(repo.syncStartedAt).getTime() > SYNC_LOCK_TIMEOUT_MS) {
        effectiveStatus = repo.lastSyncedAt ? "completed" : "failed";
      }
    } else if (!repo.syncStatus) {
      effectiveStatus = repo.lastSyncedAt ? "completed" : "not_synced";
    }

    return NextResponse.json({
      success: true,
      data: {
        repositoryId: repo._id.toString(),
        name: repo.name,
        syncStatus: effectiveStatus,
        syncStartedAt: repo.syncStartedAt ? new Date(repo.syncStartedAt).toISOString() : null,
        lastSyncedAt: repo.lastSyncedAt ? new Date(repo.lastSyncedAt).toISOString() : null,
        syncError: repo.syncError || "",
        healthScore: repo.healthScore ?? 100,
        moduleCount,
        aiSummariesStatus: repo.aiSummariesStatus || "not_started",
      },
    });
  } catch (err: unknown) {
    console.error("[GET /api/repos/[repoId]/sync]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

// ---------------------------------------------------------------------------
// POST Handler — Trigger repository synchronization
// ---------------------------------------------------------------------------

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ repoId: string }> },
): Promise<NextResponse> {
  let targetRepoId: mongoose.Types.ObjectId | null = null;

  try {
    // 1. Auth check
    const { userId, orgId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please log in." },
        { status: 401 },
      );
    }

    // 2. Validate params
    const rawParams = await context.params;
    const parsedParams = ParamsSchema.safeParse(rawParams);
    if (!parsedParams.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsedParams.error.issues[0]?.message ?? "Invalid repository ID.",
        },
        { status: 400 },
      );
    }

    const { repoId } = parsedParams.data;

    // 3. Rate limiting (fail-open if Redis unavailable)
    let rateLimitPassed = true;
    try {
      const { success, limit, remaining, reset } = await syncLimiter.limit(userId);
      if (!success) {
        return NextResponse.json(
          {
            success: false,
            error: "Rate limit exceeded. Maximum 5 syncs per hour.",
            message: "Rate limit exceeded. Maximum 5 syncs per hour.",
          },
          {
            status: 429,
            headers: {
              "X-RateLimit-Limit": String(limit),
              "X-RateLimit-Remaining": String(remaining),
              "X-RateLimit-Reset": String(reset),
            },
          },
        );
      }
    } catch (rlErr: unknown) {
      console.warn("[sync] Rate limiter unavailable, failing open:", rlErr);
      rateLimitPassed = false;
    }

    // 4. Verify repo ownership and access
    const authResult = await verifyRepoAccess(repoId, userId, orgId);
    if (!authResult.authorized || !authResult.repo) {
      return NextResponse.json(
        { success: false, error: authResult.error ?? "Repository not found or access denied." },
        { status: authResult.status },
      );
    }

    const repo = authResult.repo;
    targetRepoId = repo._id as mongoose.Types.ObjectId;

    // 5. Check if caller requested automatic freshness-only check (?auto=true)
    const url = new URL(req.url);
    const isAuto = url.searchParams.get("auto") === "true";
    const triggerType: "initial" | "automatic" | "manual" = isAuto
      ? "automatic"
      : !repo.lastSyncedAt
        ? "initial"
        : "manual";

    const moduleCountExisting = await Module.countDocuments({ repoId: repo._id });

    if (isAuto && !shouldAutoSync(repo, moduleCountExisting)) {
      // Repository is already fresh and doesn't need re-sync
      return NextResponse.json({
        success: true,
        status: "completed",
        message: "Repository is already up to date.",
        data: {
          repositoryId: repo._id.toString(),
          status: "completed",
          isFresh: true,
          lastSyncedAt: repo.lastSyncedAt ? new Date(repo.lastSyncedAt).toISOString() : null,
          healthScore: repo.healthScore ?? 100,
        },
      });
    }

    // 6. Concurrency synchronization lock (prevent duplicate runs)
    const isCurrentlySyncing =
      repo.syncStatus === "syncing" &&
      repo.syncStartedAt &&
      Date.now() - new Date(repo.syncStartedAt).getTime() < SYNC_LOCK_TIMEOUT_MS;

    if (isCurrentlySyncing) {
      return NextResponse.json({
        success: true,
        status: "syncing",
        message: "Synchronization is already in progress for this repository.",
        data: {
          repositoryId: repo._id.toString(),
          status: "syncing",
          syncStartedAt: repo.syncStartedAt ? new Date(repo.syncStartedAt).toISOString() : null,
        },
      });
    }

    // 7. Acquire sync lock in MongoDB
    await Repository.updateOne(
      { _id: repo._id },
      {
        $set: {
          syncStatus: "syncing",
          syncStartedAt: new Date(),
          syncTrigger: triggerType,
          syncError: "",
        },
      },
    );

    // 8. Obtain GitHub token: Clerk OAuth token with GITHUB_TOKEN fallback
    let token: string | undefined;
    try {
      const client = await clerkClient();
      const oauthRes = await client.users.getUserOauthAccessToken(userId, "oauth_github");
      token = oauthRes.data[0]?.token;
    } catch {
      // Clerk OAuth token fetch failed or user logged in via other method
    }

    if (!token && process.env.GITHUB_TOKEN) {
      token = process.env.GITHUB_TOKEN;
    }

    if (!token) {
      await Repository.updateOne(
        { _id: repo._id },
        {
          $set: {
            syncStatus: "failed",
            syncError:
              "GitHub access token not available. Please connect GitHub or configure GITHUB_TOKEN.",
          },
        },
      );
      return NextResponse.json(
        {
          success: false,
          status: "failed",
          error:
            "GitHub access token not found. Please connect your GitHub account in profile settings.",
          message: "GitHub access token not found. Please connect your GitHub account.",
        },
        { status: 400 },
      );
    }

    // 9. Parse GitHub repository URL
    const repoHandle = parseGitHubUrl(repo.url);
    if (!repoHandle) {
      await Repository.updateOne(
        { _id: repo._id },
        { $set: { syncStatus: "failed", syncError: "Cannot parse GitHub repository URL." } },
      );
      return NextResponse.json(
        { success: false, status: "failed", error: "Cannot parse GitHub repository URL." },
        { status: 400 },
      );
    }

    // 10. Fetch recursive file tree from GitHub
    const { tree, truncated } = await getRepoTree(token, repoHandle.owner, repoHandle.repo);
    if (truncated) {
      console.warn(
        `[sync] GitHub tree was truncated for ${repoHandle.owner}/${repoHandle.repo}. Large monorepo — results will be partial.`,
      );
    }

    // 11. Download parseable JS/TS file contents (limit 500 for serverless performance)
    const PARSEABLE_EXTS = new Set(["js", "jsx", "ts", "tsx", "mjs", "cjs", "mts", "cts"]);
    const parseablePaths = tree
      .filter((item) => {
        if (item.type !== "blob") return false;
        const ext = item.path.split(".").pop() ?? "";
        return PARSEABLE_EXTS.has(ext);
      })
      .slice(0, 500)
      .map((item) => item.path);

    const fetchedFiles = await getBatchFileContents(
      token,
      repoHandle.owner,
      repoHandle.repo,
      parseablePaths,
    );

    const contentMap = new Map<string, string>(fetchedFiles.map((f) => [f.path, f.content]));

    // 12. Run heuristic parsing pipeline
    const parseResult = parseRepository(tree, contentMap);

    // 13. Compute health score
    const healthScore = computeHealthScore(parseResult);

    // 14. Upsert Module documents
    await connectToDatabase();

    // Prune stale modules deleted or renamed in git
    const existingModules = await Module.find({ repoId: repo._id }).select("path").lean();
    const newPaths = new Set(parseResult.modules.map((mod) => mod.path));
    const pathsToDelete = existingModules.map((m) => m.path).filter((path) => !newPaths.has(path));

    if (pathsToDelete.length > 0) {
      await Module.deleteMany({ repoId: repo._id, path: { $in: pathsToDelete } });
    }

    // Upsert all modules
    const upsertOps = parseResult.modules.map((mod) => {
      const summaryStatusValue: import("@/models/Module").SummaryStatus =
        mod.type === "folder" ? "skipped" : "pending";
      return {
        updateOne: {
          filter: { repoId: repo._id, path: mod.path },
          update: {
            $set: {
              repoId: repo._id,
              path: mod.path,
              type: mod.type,
              loc: mod.loc,
              complexityScore: mod.complexityScore,
            },
            $setOnInsert: {
              summary: "" as string,
              summaryStatus: summaryStatusValue,
            },
          },
          upsert: true,
        },
      };
    });

    if (upsertOps.length > 0) {
      await Module.bulkWrite(upsertOps);
    }

    // Wire import references using resolved _ids
    const allModuleDocs = await Module.find({ repoId: repo._id }).select("_id path").lean();
    const pathToId = new Map<string, mongoose.Types.ObjectId>(
      allModuleDocs.map((m) => [m.path, m._id as mongoose.Types.ObjectId]),
    );

    const importWireOps = parseResult.modules
      .filter((mod) => mod.imports.length > 0)
      .map((mod) => {
        const fromId = pathToId.get(mod.path);
        if (!fromId) return null;

        const importIds = mod.imports
          .map((importPath) => pathToId.get(importPath))
          .filter((id): id is mongoose.Types.ObjectId => id !== undefined);

        return {
          updateOne: {
            filter: { _id: fromId },
            update: { $set: { imports: importIds } },
          },
        };
      })
      .filter((op): op is NonNullable<typeof op> => op !== null);

    // Wire importedBy (reverse index)
    const importedByMap = new Map<string, mongoose.Types.ObjectId[]>();
    for (const mod of parseResult.modules) {
      for (const importPath of mod.imports) {
        if (!importedByMap.has(importPath)) importedByMap.set(importPath, []);
        const fromId = pathToId.get(mod.path);
        if (fromId) importedByMap.get(importPath)!.push(fromId);
      }
    }

    const importedByOps = Array.from(importedByMap.entries())
      .map(([path, ids]) => {
        const targetId = pathToId.get(path);
        if (!targetId) return null;
        return {
          updateOne: {
            filter: { _id: targetId },
            update: { $set: { importedBy: ids } },
          },
        };
      })
      .filter((op): op is NonNullable<typeof op> => op !== null);

    const allWireOps = [...importWireOps, ...importedByOps];
    if (allWireOps.length > 0) {
      await Module.bulkWrite(allWireOps);
    }

    // 15. Create Architecture Snapshot
    let commitSha = "";
    try {
      const headData = await getRepoHeadSha(token, repoHandle.owner, repoHandle.repo);
      commitSha = headData.commitSha;

      const rawInputsForLayout: RawModuleInput[] = allModuleDocs.map((mod) => {
        const matchedMod = parseResult.modules.find((m) => m.path === mod.path);
        const importPaths = matchedMod?.imports || [];
        const importedByPaths = parseResult.modules
          .filter((m) => m.imports.includes(mod.path))
          .map((m) => m.path);

        const importIds = importPaths
          .map((p) => pathToId.get(p)?.toString())
          .filter((id): id is string => !!id);
        const importedByIds = importedByPaths
          .map((p) => pathToId.get(p)?.toString())
          .filter((id): id is string => !!id);

        return {
          _id: mod._id.toString(),
          path: mod.path,
          type: mod.type,
          loc: mod.loc ?? 0,
          complexityScore: mod.complexityScore ?? 0,
          imports: importIds,
          importedBy: importedByIds,
          summary: mod.summary || "",
          summaryStatus: mod.summaryStatus || "pending",
        };
      });

      const currentGraphPayload = computeGraphLayout(rawInputsForLayout);
      const existingSnap = await Snapshot.findOne({ repoId: repo._id, commitSha });
      if (!existingSnap) {
        const prevSnap = await Snapshot.findOne({ repoId: repo._id }).sort({ createdAt: -1 });
        let diffFromPrevious = null;
        if (prevSnap && prevSnap.graphJson) {
          diffFromPrevious = calculateSnapshotDiff(
            prevSnap.graphJson as GraphLike,
            currentGraphPayload,
          );
        }

        await Snapshot.create({
          repoId: repo._id,
          commitSha,
          graphJson: currentGraphPayload,
          diffFromPrevious,
        });
      }
    } catch (snapErr: unknown) {
      console.warn("[sync] Failed to create architecture snapshot:", snapErr);
    }

    // 16. Update Repository record with completed state
    const now = new Date();
    await Repository.updateOne(
      { _id: repo._id },
      {
        $set: {
          syncStatus: "completed",
          lastSyncedAt: now,
          healthScore,
          syncError: "",
          latestCommitSha: commitSha,
        },
      },
    );

    // 17. Return sync result immediately
    const syncedAtIso = now.toISOString();
    const result: SyncResult & {
      success: boolean;
      data: {
        repositoryId: string;
        status: string;
        syncedAt: string;
        healthScore: number;
        moduleCount: number;
        edgeCount: number;
      };
    } = {
      success: true,
      status: "synced",
      repoId: repo._id.toString(),
      healthScore,
      moduleCount: parseResult.modules.length,
      edgeCount: parseResult.edges.length,
      syncedAt: syncedAtIso,
      data: {
        repositoryId: repo._id.toString(),
        status: "completed",
        syncedAt: syncedAtIso,
        healthScore,
        moduleCount: parseResult.modules.length,
        edgeCount: parseResult.edges.length,
      },
    };

    // 18. Dispatch background AI summarization via Gemini
    after(async () => {
      try {
        await runAISummarization(
          repo._id as mongoose.Types.ObjectId,
          parseResult.modules,
          contentMap,
          pathToId,
        );
      } catch (bgErr: unknown) {
        console.error("[sync] Background summarization failed:", bgErr);
      }
    });

    return NextResponse.json(result, {
      headers: rateLimitPassed ? {} : { "X-RateLimit-Warning": "rate-limiter-unavailable" },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal server error during sync.";
    console.error("[POST /api/repos/[repoId]/sync]", err);

    if (targetRepoId) {
      try {
        await Repository.updateOne(
          { _id: targetRepoId },
          {
            $set: {
              syncStatus: "failed",
              syncError: errorMsg,
            },
          },
        );
      } catch {
        // Ignore DB write error during exception
      }
    }

    return NextResponse.json(
      {
        success: false,
        status: "failed",
        error: errorMsg,
        message: errorMsg,
      },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// Background AI Summarization (runs after sync response is returned)
// ---------------------------------------------------------------------------

async function runAISummarization(
  repoId: mongoose.Types.ObjectId,
  modules: Array<{
    path: string;
    type: "file" | "folder";
    loc: number;
    complexityScore: number;
    imports: string[];
  }>,
  contentMap: Map<string, string>,
  pathToId: Map<string, mongoose.Types.ObjectId>,
): Promise<void> {
  try {
    const fileModules = modules.filter((m) => m.type === "file");

    const inputs: SummarizeModuleInput[] = fileModules.map((mod) => {
      const importedByCount = modules.filter((m) => m.imports.includes(mod.path)).length;
      return {
        path: mod.path,
        type: mod.type,
        content: contentMap.get(mod.path) ?? "",
        loc: mod.loc,
        complexityScore: mod.complexityScore,
        importsCount: mod.imports.length,
        importedByCount,
      };
    });

    if (inputs.length === 0) {
      await Repository.findByIdAndUpdate(repoId, {
        aiSummariesStatus: "completed",
        aiSummariesError: "",
      });
      return;
    }

    await Repository.findByIdAndUpdate(repoId, {
      aiSummariesStatus: "generating",
      aiSummariesError: "",
    });

    const generatingIds = fileModules
      .map((m) => pathToId.get(m.path))
      .filter((id): id is mongoose.Types.ObjectId => !!id);

    if (generatingIds.length > 0) {
      await Module.updateMany(
        { _id: { $in: generatingIds }, summaryStatus: { $in: ["pending", "failed"] } },
        { $set: { summaryStatus: "generating" } },
      );
    }

    const batchResult = await summarizeModuleBatch(inputs, 3);

    const writeOps = Array.from(batchResult.results.entries())
      .map(([path, result]) => {
        const moduleId = pathToId.get(path);
        if (!moduleId) return null;
        return {
          updateOne: {
            filter: { _id: moduleId },
            update: {
              $set: {
                summary: result.summary,
                summaryStatus: result.status,
                summaryError: result.error || "",
              },
            },
          },
        };
      })
      .filter((op): op is NonNullable<typeof op> => op !== null);

    if (writeOps.length > 0) {
      await Module.bulkWrite(writeOps);
    }

    const finalStatus =
      batchResult.failed > 0 && batchResult.done === 0
        ? "failed"
        : batchResult.failed > 0
          ? "partial"
          : "completed";

    let firstError = "";
    for (const res of batchResult.results.values()) {
      if (res.error) {
        firstError = res.error;
        break;
      }
    }

    await Repository.findByIdAndUpdate(repoId, {
      aiSummariesStatus: finalStatus,
      aiSummariesError: firstError,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[summarize] Unexpected error in runAISummarization:", err);
    try {
      await Repository.findByIdAndUpdate(repoId, {
        aiSummariesStatus: "failed",
        aiSummariesError: errMsg,
      });
    } catch {
      // Ignore DB write error
    }
  }
}

// ---------------------------------------------------------------------------
// Snapshot Diff calculation
// ---------------------------------------------------------------------------

interface GraphNodeLike {
  id: string;
  path: string;
  name: string;
  kind: string;
  x: number;
  y: number;
  z: number;
  loc: number;
  complexityScore: number;
}

interface GraphEdgeLike {
  id: string;
  from: string;
  to: string;
  fromPath: string;
  toPath: string;
}

interface GraphLike {
  nodes?: GraphNodeLike[];
  edges?: GraphEdgeLike[];
}

function calculateSnapshotDiff(oldGraph: GraphLike, newGraph: GraphLike) {
  const oldNodes = new Map<string, GraphNodeLike>((oldGraph?.nodes || []).map((n) => [n.path, n]));
  const newNodes = new Map<string, GraphNodeLike>((newGraph?.nodes || []).map((n) => [n.path, n]));

  const addedNodes: string[] = [];
  const removedNodes: string[] = [];
  const changedNodes: string[] = [];
  const unchangedNodes: string[] = [];

  for (const [path, node] of newNodes.entries()) {
    const oldNode = oldNodes.get(path);
    if (!oldNode) {
      addedNodes.push(path);
    } else {
      const hasChanged =
        oldNode.loc !== node.loc || oldNode.complexityScore !== node.complexityScore;
      if (hasChanged) {
        changedNodes.push(path);
      } else {
        unchangedNodes.push(path);
      }
    }
  }

  for (const path of oldNodes.keys()) {
    if (!newNodes.has(path)) {
      removedNodes.push(path);
    }
  }

  const oldEdges = new Set((oldGraph?.edges || []).map((e) => `${e.fromPath}->${e.toPath}`));
  const newEdges = new Set((newGraph?.edges || []).map((e) => `${e.fromPath}->${e.toPath}`));

  const addedEdges: Array<{ fromPath: string; toPath: string }> = [];
  const removedEdges: Array<{ fromPath: string; toPath: string }> = [];

  for (const edge of newGraph?.edges || []) {
    const key = `${edge.fromPath}->${edge.toPath}`;
    if (!oldEdges.has(key)) {
      addedEdges.push({ fromPath: edge.fromPath, toPath: edge.toPath });
    }
  }

  for (const edge of oldGraph?.edges || []) {
    const key = `${edge.fromPath}->${edge.toPath}`;
    if (!newEdges.has(key)) {
      removedEdges.push({ fromPath: edge.fromPath, toPath: edge.toPath });
    }
  }

  return {
    addedNodes,
    removedNodes,
    changedNodes,
    unchangedNodes,
    addedEdges,
    removedEdges,
  };
}
