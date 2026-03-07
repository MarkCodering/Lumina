"use client";

import { GEMINI_BASE, GEMINI_TTS_MODEL as GEMINI_MODEL } from "./store";

interface GeminiPart {
  text: string;
}

interface GeminiContent {
  parts: GeminiPart[];
}

interface GeminiChunk {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  error?: { code: number; message: string; status: string };
}

/**
 * Streams a Gemini text response via SSE, calling onChunk with each token.
 * Throws a descriptive Error on API failure so callers can surface the real message.
 */
export async function streamGemini(
  apiKey: string,
  contents: GeminiContent[],
  onChunk: (text: string) => void,
  signal?: AbortSignal,
  model?: string
): Promise<void> {
  const url = `${GEMINI_BASE}/${model ?? GEMINI_MODEL}:streamGenerateContent?key=${apiKey}&alt=sse`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents }),
      signal,
    });
  } catch (networkErr) {
    throw new Error(`Network error: ${networkErr instanceof Error ? networkErr.message : String(networkErr)}`);
  }

  if (!response.ok) {
    // Parse the error body — Gemini returns JSON with an `error` field
    let detail = `HTTP ${response.status}`;
    try {
      const body = await response.json() as GeminiChunk;
      if (body.error?.message) detail = body.error.message;
      else detail = `HTTP ${response.status}: ${JSON.stringify(body)}`;
    } catch {
      detail = `HTTP ${response.status}: ${await response.text().catch(() => "(no body)")}`;
    }
    throw new Error(detail);
  }

  if (!response.body) throw new Error("No response body from Gemini API.");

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
      let chunk: GeminiChunk;
      try {
        chunk = JSON.parse(json);
      } catch {
        continue; // malformed JSON chunk — skip silently
      }
      // Surface API-level errors embedded in the SSE stream
      if (chunk.error?.message) throw new Error(chunk.error.message);
      const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) onChunk(text);
    }
  }
}
