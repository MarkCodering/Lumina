"use client";

import { streamGemini } from "./gemini";
import { streamAnthropic } from "./anthropic";

/**
 * Unified AI streaming: uses Gemini if geminiKey is set, otherwise Anthropic.
 * Throws if neither key is configured.
 */
export async function streamAI(
  geminiKey: string,
  anthropicKey: string,
  prompt: string,
  onChunk: (text: string) => void,
  signal?: AbortSignal
): Promise<void> {
  if (geminiKey) {
    await streamGemini(geminiKey, [{ parts: [{ text: prompt }] }], onChunk, signal);
  } else if (anthropicKey) {
    await streamAnthropic(anthropicKey, prompt, onChunk, signal);
  } else {
    throw new Error("No API key configured. Add a Gemini or Anthropic key in Settings.");
  }
}
