/**
 * app/(dashboard)/repos/[repoId]/page.tsx
 *
 * Repository Index Route:
 * Validates repository access and redirects /repos/[repoId] → /repos/[repoId]/overview.
 *
 * Server Component. All repository sections live under dedicated sub-routes.
 */

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { verifyRepoAccess } from "@/lib/repo-auth";

interface RepoIndexPageProps {
  params: Promise<{ repoId: string }>;
}

export default async function RepoIndexPage({ params }: RepoIndexPageProps) {
  const { repoId } = await params;
  const { userId, orgId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Verify access before redirecting
  const authResult = await verifyRepoAccess(repoId, userId, orgId);

  if (!authResult.authorized) {
    // If unauthorized or not found, let layout render the error state
    return null;
  }

  // Redirect to repository overview
  redirect(`/repos/${repoId}/overview`);
}
