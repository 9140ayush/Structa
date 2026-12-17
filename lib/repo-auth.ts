/**
 * lib/repo-auth.ts
 *
 * Centralized, resilient authorization and access verification for repositories.
 *
 * Checks:
 * 1. Valid ObjectId format
 * 2. Repository existence in MongoDB
 * 3. User authentication
 * 4. User organization authorization:
 *    - Matches active session organization OR
 *    - User is owner or member of the repository's organization
 *
 * Prevents 404/403 errors caused by organization switching or personal workspace fallback.
 * Server-side only. Architecture.md §8 compliant.
 */

import { connectToDatabase } from "@/lib/mongodb";
import { Repository, type IRepository } from "@/models/Repository";
import { Organization, type IOrganization } from "@/models/Organization";
import { getOrCreateOrganization, getOrCreateUser } from "@/lib/auth-sync";
import mongoose from "mongoose";

export interface RepoAuthResult {
  authorized: boolean;
  repo?: IRepository;
  org?: IOrganization;
  status: 200 | 400 | 401 | 403 | 404;
  error?: string;
}

/** Configurable freshness window for automatic background sync (default: 30 minutes). */
export const SYNC_FRESHNESS_WINDOW_MS = 30 * 60 * 1000;

/** Lock expiration time to clear stale sync locks (default: 5 minutes). */
export const SYNC_LOCK_TIMEOUT_MS = 5 * 60 * 1000;

/**
 * Verifies repository existence and user access permissions.
 */
export async function verifyRepoAccess(
  repoId: string,
  userId: string | null | undefined,
  orgId: string | null | undefined,
): Promise<RepoAuthResult> {
  if (!userId) {
    return { authorized: false, status: 401, error: "Unauthorized. Please log in." };
  }

  if (!repoId || !mongoose.Types.ObjectId.isValid(repoId)) {
    return { authorized: false, status: 400, error: "Invalid repository ID." };
  }

  await connectToDatabase();
  const repoObjectId = new mongoose.Types.ObjectId(repoId);
  const repo = await Repository.findById(repoObjectId);

  if (!repo) {
    return { authorized: false, status: 404, error: "Repository not found." };
  }

  // 1. Check user's active organization in current session
  const activeOrg = await getOrCreateOrganization(orgId, userId);
  if (repo.orgId.equals(activeOrg._id)) {
    return { authorized: true, repo, org: activeOrg, status: 200 };
  }

  // 2. Check if user owns or is a member of the repository's organization
  const dbUser = await getOrCreateUser(userId);
  const repoOrg = await Organization.findOne({
    _id: repo.orgId,
    $or: [{ ownerId: dbUser._id }, { "members.userId": dbUser._id }],
  });

  if (repoOrg) {
    return { authorized: true, repo, org: repoOrg, status: 200 };
  }

  return { authorized: false, status: 403, error: "Access denied to this repository." };
}

/**
 * Determines whether a repository qualifies for an automatic sync.
 *
 * Triggers sync when:
 * 1. The repository has never been synchronized.
 * 2. The previous synchronization failed.
 * 3. The last synchronization is older than the freshness window (30 minutes).
 * 4. The repository has 0 parsed modules.
 */
export function shouldAutoSync(
  repo: {
    lastSyncedAt?: Date | string | null;
    syncStatus?: string;
    syncStartedAt?: Date | string | null;
  },
  moduleCount?: number,
): boolean {
  // If currently syncing within lock timeout, do not auto-sync
  if (repo.syncStatus === "syncing" && repo.syncStartedAt) {
    const started = new Date(repo.syncStartedAt).getTime();
    if (Date.now() - started < SYNC_LOCK_TIMEOUT_MS) {
      return false;
    }
  }

  // Never synced
  if (!repo.lastSyncedAt || repo.syncStatus === "not_synced") {
    return true;
  }

  // Previous sync failed
  if (repo.syncStatus === "failed") {
    return true;
  }

  // No modules in database
  if (moduleCount !== undefined && moduleCount === 0) {
    return true;
  }

  // Check freshness window
  const lastSynced = new Date(repo.lastSyncedAt).getTime();
  if (isNaN(lastSynced) || Date.now() - lastSynced > SYNC_FRESHNESS_WINDOW_MS) {
    return true;
  }

  return false;
}
