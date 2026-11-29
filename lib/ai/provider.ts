/**
 * lib/ai/provider.ts — Unified AI completion engine.
 *
 * All AI-powered features route through here.
 * Primary provider: Google Gemini (GEMINI_API_KEY).
 * Fallback: deterministic AST analysis (lib/ai/fallback.ts).
 * OpenAI is NO LONGER a required dependency.
 *
 * Server-side only. Zero client leakage.
 */

import { generateText, GeminiError, type GeminiCallOptions } from "@/lib/ai/gemini";

export interface AICompletionOptions {
  maxTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  model?: string;
  systemPrompt?: string;
}

export interface AICompletionResult {
  text: string;
  provider: "gemini";
}

/**
 * Unified text generation helper.
 * Prioritises Gemini; wraps errors into a consistent interface.
 * Never throws silently — callers must handle GeminiError.
 */
export async function generateAICompletion(
  prompt: string,
  options: AICompletionOptions = {},
): Promise<AICompletionResult> {
  const opts: GeminiCallOptions = {
    maxTokens: options.maxTokens,
    temperature: options.temperature,
    timeoutMs: options.timeoutMs,
    model: options.model,
    systemPrompt: options.systemPrompt,
  };

  const text = await generateText(prompt, opts);
  return { text, provider: "gemini" };
}

/** Re-export GeminiError so callers don't need to import gemini.ts directly. */
export { GeminiError };
