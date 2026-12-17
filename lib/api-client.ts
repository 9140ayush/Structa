/**
 * lib/api-client.ts
 *
 * Safe client-side HTTP request wrapper.
 * Prevents "Unexpected token '<', '<!DOCTYPE '... is not valid JSON" errors
 * by checking response status and content-type before parsing JSON.
 */

export interface SafeFetchResult<T = unknown> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export async function safeFetchJson<T = unknown>(
  url: string,
  options?: RequestInit,
): Promise<SafeFetchResult<T>> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get("content-type") || "";

    // Handle HTML or non-JSON responses (e.g. 504 Gateway Timeout, 404, or Clerk redirect)
    if (!contentType.includes("application/json")) {
      const text = await res.text();
      // Extract human-readable text snippet, stripping HTML tags
      const snippet = text
        .slice(0, 200)
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

      const errorMsg = snippet
        ? `Server returned non-JSON response (${res.status}): ${snippet}`
        : `Server returned non-JSON response (${res.status}: ${res.statusText || "Error"})`;

      return {
        ok: false,
        status: res.status,
        error: errorMsg,
      };
    }

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      return {
        ok: false,
        status: res.status,
        error: `Failed to parse response body as JSON (HTTP ${res.status}).`,
      };
    }

    if (!res.ok) {
      const errPayload = json as { error?: string; message?: string };
      const message =
        errPayload?.error || errPayload?.message || `Request failed with status ${res.status}.`;
      return {
        ok: false,
        status: res.status,
        data: json as T,
        error: message,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: json as T,
    };
  } catch (err: unknown) {
    console.error("[safeFetchJson] Request error:", err);
    return {
      ok: false,
      status: 0,
      error:
        err instanceof Error
          ? err.message
          : "Network request failed. Please check your connection.",
    };
  }
}
