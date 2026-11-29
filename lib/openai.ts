/**
 * lib/openai.ts — Compatibility shim.
 *
 * All AI calls now route through lib/ai/gemini.ts.
 * This file preserves exports that callers still import so we avoid
 * having to touch every route in one shot.
 *
 * IMPORTANT: getOpenAIClient() is kept for the export/chat routes that
 * still call client.chat.completions.create().  Those routes will be
 * updated to call lib/ai/gemini.ts directly.  For now the shim keeps
 * them running by using the Gemini-compatible OpenAI SDK endpoint when
 * GEMINI_API_KEY is set, or native OpenAI when OPENAI_API_KEY is set.
 *
 * Rules.md §2: Secrets never reach the client bundle.
 */
import OpenAI from "openai";

// ---------------------------------------------------------------------------
// Singleton
// ---------------------------------------------------------------------------

let _openai: OpenAI | null = null;

/**
 * Returns an OpenAI-SDK client.
 * Priority: GEMINI_API_KEY (via OpenAI-compat endpoint) → OPENAI_API_KEY.
 * Used only by legacy callers (export route). New code uses lib/ai/gemini.ts.
 */
export function getOpenAIClient(): OpenAI {
  if (_openai) return _openai;

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openAiKey = process.env.OPENAI_API_KEY?.trim();

  // Prefer Gemini (free tier) via OpenAI-compatible endpoint
  if (geminiKey && geminiKey.length > 5) {
    _openai = new OpenAI({
      apiKey: geminiKey,
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
    });
    return _openai;
  }

  if (openAiKey && openAiKey.length > 10 && !openAiKey.includes("placeholder")) {
    _openai = new OpenAI({ apiKey: openAiKey });
    return _openai;
  }

  throw new Error(
    "[openai] GEMINI_API_KEY is not configured. Add it to your environment variables.",
  );
}

// ---------------------------------------------------------------------------
// Model constants — based on what provider is active
// ---------------------------------------------------------------------------

export function getAIModel(): string {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && geminiKey.length > 5) {
    return process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  }
  return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
}

export const AI_MODEL = (() => {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey && geminiKey.length > 5) {
    return process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  }
  return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
})() as string;

/** Maximum tokens for module summaries. */
export const SUMMARY_MAX_TOKENS = 512 as const;

/** Maximum tokens for chat responses. */
export const CHAT_MAX_TOKENS = 4096 as const;

/** Request timeout in milliseconds. */
export const AI_TIMEOUT_MS = 60_000 as const;
