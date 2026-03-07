"use client";

import { streamGemini } from "./gemini";
import { streamAnthropic } from "./anthropic";
import { streamOpenAI } from "./openai";
import type { AIProvider } from "./store";

export async function streamAI(
  provider: AIProvider,
  geminiKey: string,
  anthropicKey: string,
  openaiKey: string,
  prompt: string,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
  models?: { gemini?: string; anthropic?: string; openai?: string }
): Promise<void> {
  if (provider === "gemini") {
    if (!geminiKey) throw new Error("Gemini API key not set. Add it in Settings.");
    await streamGemini(geminiKey, [{ parts: [{ text: prompt }] }], onChunk, signal, models?.gemini);
  } else if (provider === "anthropic") {
    if (!anthropicKey) throw new Error("Anthropic API key not set. Add it in Settings.");
    await streamAnthropic(anthropicKey, prompt, onChunk, signal, models?.anthropic);
  } else if (provider === "openai") {
    if (!openaiKey) throw new Error("OpenAI API key not set. Add it in Settings.");
    await streamOpenAI(openaiKey, prompt, onChunk, signal, models?.openai);
  } else {
    throw new Error("Unknown provider selected.");
  }
}
