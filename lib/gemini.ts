"use client";

import { GEMINI_BASE, GEMINI_MODEL } from "./store";

interface GeminiPart {
  text: string;
}

interface GeminiContent {
  parts: GeminiPart[];
}

interface GeminiChunk {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
}

/**
 * Streams a Gemini text response and calls onChunk with each incremental piece.
 * Uses gemini-2.0-flash via SSE for low-latency streaming.
 */
export async function streamGemini(
  apiKey: string,
  contents: GeminiContent[],
  onChunk: (text: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const url = `${GEMINI_BASE}/${GEMINI_MODEL}:streamGenerateContent?key=${apiKey}&alt=sse`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents }),
    signal,
  });

  if (!response.ok || !response.body) {
    const err = await response.text().catch(() => "Unknown error");
    throw new Error(`Gemini API error ${response.status}: ${err}`);
  }

  const reader = response.body.getReader();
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
      const json = line.slice(6).trim();
      if (!json || json === "[DONE]") continue;
      try {
        const chunk: GeminiChunk = JSON.parse(json);
        const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) onChunk(text);
      } catch {
        // malformed chunk — skip
      }
    }
  }
}
