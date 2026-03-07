"use client";

const DEFAULT_OPENAI_MODEL = "gpt-4o-mini";

interface OpenAIChunk {
  choices?: { delta?: { content?: string }; finish_reason?: string | null }[];
  error?: { message: string };
}

export async function streamOpenAI(
  apiKey: string,
  prompt: string,
  onChunk: (text: string) => void,
  signal?: AbortSignal,
  model?: string
): Promise<void> {
  let response: Response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model ?? DEFAULT_OPENAI_MODEL,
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

  if (!response.body) throw new Error("No response body from OpenAI API.");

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
      let chunk: OpenAIChunk;
      try {
        chunk = JSON.parse(json);
      } catch {
        continue;
      }
      if (chunk.error?.message) throw new Error(chunk.error.message);
      const text = chunk.choices?.[0]?.delta?.content;
      if (text) onChunk(text);
    }
  }
}
