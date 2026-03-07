"use client";

const DEFAULT_ANTHROPIC_MODEL = "claude-haiku-4-5-20251001";

interface AnthropicChunk {
  type: string;
  delta?: { type: string; text?: string };
  error?: { message: string };
}

export async function streamAnthropic(
  apiKey: string,
  prompt: string,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
  model?: string
): Promise<void> {
  let response: Response;
  try {
    response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: model ?? DEFAULT_ANTHROPIC_MODEL,
        max_tokens: 2048,
        stream: true,
        messages: [{ role: "user", content: prompt }],
      }),
      signal,
    });
  } catch (networkErr) {
    throw new Error(`Network error: ${networkErr instanceof Error ? networkErr.message : String(networkErr)}`);
  }

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = await response.json() as { error?: { message?: string } };
      if (body.error?.message) detail = body.error.message;
    } catch {
      detail = `HTTP ${response.status}: ${await response.text().catch(() => "(no body)")}`;
    }
    throw new Error(detail);
  }

  if (!response.body) throw new Error("No response body from Anthropic API.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let currentEvent = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (line.startsWith("event: ")) {
        currentEvent = line.slice(7).trim();
        continue;
      }
      if (!line.startsWith("data: ")) continue;
      const json = line.slice(6).trim();
      if (!json || json === "[DONE]") continue;
      let chunk: AnthropicChunk;
      try {
        chunk = JSON.parse(json);
      } catch {
        continue;
      }
      if (chunk.error?.message) throw new Error(chunk.error.message);
      if (
        currentEvent === "content_block_delta" &&
        chunk.delta?.type === "text_delta" &&
        chunk.delta.text
      ) {
        onChunk(chunk.delta.text);
      }
    }
  }
}
