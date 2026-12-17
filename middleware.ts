import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/repos(.*)",
  "/settings(.*)",
  "/analytics(.*)",
  "/admin(.*)",
  "/api/repos(.*)",
  "/api/annotations(.*)",
  "/api/analytics(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    // For API routes, return a JSON 401 instead of redirecting to the HTML sign-in page
    if (req.nextUrl.pathname.startsWith("/api")) {
      const authObj = await auth();
      if (!authObj.userId) {
        return new Response(JSON.stringify({ error: "Unauthorized. Please log in." }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
    } else {
      await auth.protect();
    }
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
