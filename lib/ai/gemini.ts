/**
 * lib/ai/gemini.ts — Canonical Gemini AI client for all Structa AI features.
 *
 * Single source of truth for:
 *  - Model selection  (GEMINI_MODEL env var, default gemini-2.5-flash)
 *  - Text generation  (generateText)
 *  - Streaming text   (streamText → ReadableStream)
 *  - JSON generation  (generateJSON)
 *  - Error handling   (GeminiError with retry guidance)
 *  - Token budgets    (configurable per call-site)
 *
 * Server-side ONLY. Never import from Client Components.
 * Rules.md §2: Secrets never reach the client bundle.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/** Default model — verified available 2026-11-30 via model listing endpoint. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

/** Base URL for Gemini REST API v1beta. */
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";

/** Default token limits */
export const DEFAULT_CHAT_MAX_TOKENS = 4096;
export const DEFAULT_SUMMARY_MAX_TOKENS = 512;
export const DEFAULT_EXPLAIN_MAX_TOKENS = 8192;
export const DEFAULT_EXPORT_MAX_TOKENS = 4096;
export const AI_TIMEOUT_MS = 60_000;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GeminiPart {
  text: string;
}

export interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

export interface GeminiGenerationConfig {
  temperature?: number;
  maxOutputTokens?: number;
  topP?: number;
  topK?: number;
  responseMimeType?: "text/plain" | "application/json";
}

export interface GeminiRequest {
  contents: GeminiContent[];
  systemInstruction?: { parts: GeminiPart[] };
  generationConfig?: GeminiGenerationConfig;
}

export interface GeminiCallOptions {
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  model?: string;
  systemPrompt?: string;
}

/** Structured error from Gemini with user-safe message. */
export class GeminiError extends Error {
  constructor(
    message: string,
    public readonly httpStatus: number,
    public readonly retryable: boolean,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key.length < 10) {
    throw new GeminiError(
      "GEMINI_API_KEY is not configured. Add it to your environment variables.",
      0,
      false,
    );
  }
  return key;
}

function buildUrl(model: string, method: string, stream = false): string {
  const key = getApiKey();
  const suffix = stream ? `:streamGenerateContent?alt=sse&key=${key}` : `:${method}?key=${key}`;
  return `${GEMINI_BASE}/models/${model}${suffix}`;
}

function userFacingError(status: number, body: string): GeminiError {
  if (status === 400) return new GeminiError("Invalid request to AI service.", status, false);
  if (status === 401 || status === 403)
    return new GeminiError(
      "AI service authentication failed. Check your GEMINI_API_KEY.",
      status,
      false,
    );
  if (status === 429)
    return new GeminiError(
      "AI usage limit reached. Please wait a moment and retry.",
      status,
      true,
    );
  if (status === 503)
    return new GeminiError("AI service temporarily unavailable. Please retry.", status, true);
  if (body.includes("SAFETY"))
    return new GeminiError(
      "AI response was blocked by safety filters. Rephrase your question.",
      status,
      false,
    );
  return new GeminiError(`AI service error (${status}). Please retry.`, status, status >= 500);
}

// ---------------------------------------------------------------------------
// Core: generateText
// ---------------------------------------------------------------------------

/**
 * Single-turn text generation. Returns the generated text.
 * Never throws raw Gemini errors — wraps them in GeminiError.
 */
export async function generateText(
  prompt: string,
  opts: GeminiCallOptions = {},
): Promise<string> {
  const model = opts.model ?? GEMINI_MODEL;
  const key = getApiKey();
  const timeoutMs = opts.timeoutMs ?? AI_TIMEOUT_MS;
  const url = `${GEMINI_BASE}/models/${model}:generateContent?key=${key}`;

  const requestBody: GeminiRequest = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: opts.temperature ?? 0.35,
      maxOutputTokens: opts.maxTokens ?? DEFAULT_SUMMARY_MAX_TOKENS,
    },
  };

  if (opts.systemPrompt) {
    requestBody.systemInstruction = { parts: [{ text: opts.systemPrompt }] };
  }

  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw userFacingError(res.status, body);
    }

    const data = await res.json();
    const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    if (!text) {
      const reason = data?.candidates?.[0]?.finishReason;
      if (reason === "SAFETY") {
        throw new GeminiError(
          "AI response was blocked by safety filters.",
          200,
          false,
        );
      }
      throw new GeminiError("AI returned empty response.", 200, true);
    }
    return text.trim();
  } catch (err) {
    if (err instanceof GeminiError) throw err;
    if ((err as Error).name === "AbortError") {
      throw new GeminiError("AI request timed out. Please retry.", 0, true);
    }
    throw new GeminiError(`AI request failed: ${(err as Error).message}`, 0, true);
  } finally {
    clearTimeout(tid);
  }
}

// ---------------------------------------------------------------------------
// Core: generateChat (multi-turn with conversation history)
// ---------------------------------------------------------------------------

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}

/**
 * Multi-turn chat generation with conversation history.
 * Maps our internal ChatMessage[] to Gemini's content format.
 */
export async function generateChat(
  messages: ChatMessage[],
  opts: GeminiCallOptions = {},
): Promise<string> {
  const model = opts.model ?? GEMINI_MODEL;
  const key = getApiKey();
  const timeoutMs = opts.timeoutMs ?? AI_TIMEOUT_MS;
  const url = `${GEMINI_BASE}/models/${model}:generateContent?key=${key}`;

  const requestBody: GeminiRequest = {
    contents: messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    generationConfig: {
      temperature: opts.temperature ?? 0.35,
      maxOutputTokens: opts.maxTokens ?? DEFAULT_CHAT_MAX_TOKENS,
    },
  };

  if (opts.systemPrompt) {
    requestBody.systemInstruction = { parts: [{ text: opts.systemPrompt }] };
  }

  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw userFacingError(res.status, body);
    }

    const data = await res.json();
    const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    if (!text) {
      throw new GeminiError("AI returned empty response.", 200, true);
    }
    return text.trim();
  } catch (err) {
    if (err instanceof GeminiError) throw err;
    if ((err as Error).name === "AbortError") {
      throw new GeminiError("AI request timed out. Please retry.", 0, true);
    }
    throw new GeminiError(`AI request failed: ${(err as Error).message}`, 0, true);
  } finally {
    clearTimeout(tid);
  }
}

// ---------------------------------------------------------------------------
// Core: streamChat — returns a ReadableStream of text chunks
// ---------------------------------------------------------------------------

/**
 * Streams a multi-turn chat response as Server-Sent Events → ReadableStream<string>.
 *
 * The returned stream emits raw text delta chunks so the route handler can
 * pipe them directly to the client response body.
 */
export function streamChat(
  messages: ChatMessage[],
  opts: GeminiCallOptions = {},
): ReadableStream<Uint8Array> {
  const model = opts.model ?? GEMINI_MODEL;
  const timeoutMs = opts.timeoutMs ?? AI_TIMEOUT_MS;

  const requestBody: GeminiRequest = {
    contents: messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    })),
    generationConfig: {
      temperature: opts.temperature ?? 0.35,
      maxOutputTokens: opts.maxTokens ?? DEFAULT_CHAT_MAX_TOKENS,
    },
  };

  if (opts.systemPrompt) {
    requestBody.systemInstruction = { parts: [{ text: opts.systemPrompt }] };
  }

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const key = getApiKey();
      const url = `${GEMINI_BASE}/models/${model}:streamGenerateContent?alt=sse&key=${key}`;
      const abortCtl = new AbortController();
      const tid = setTimeout(() => abortCtl.abort(), timeoutMs);

      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody),
          signal: abortCtl.signal,
        });

        if (!res.ok) {
          const body = await res.text().catch(() => "");
          const geminiErr = userFacingError(res.status, body);
          controller.enqueue(encoder.encode(`\n\n⚠️ ${geminiErr.message}`));
          controller.close();
          return;
        }

        if (!res.body) {
          controller.enqueue(encoder.encode("\n\n⚠️ No response stream from AI service."));
          controller.close();
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;

            try {
              const chunk = JSON.parse(jsonStr);
              const delta: string =
                chunk?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
              if (delta) {
                controller.enqueue(encoder.encode(delta));
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }

        controller.close();
      } catch (err) {
        const msg =
          (err as Error).name === "AbortError"
            ? "AI request timed out. Please retry."
            : `AI service error: ${(err as Error).message}`;
        controller.enqueue(encoder.encode(`\n\n⚠️ ${msg}`));
        controller.close();
      } finally {
        clearTimeout(tid);
      }
    },
  });
}
