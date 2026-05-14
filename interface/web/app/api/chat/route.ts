import { NextRequest } from "next/server";
import { OLLAMA_HOST, DEFAULT_MODEL, type OllamaMessage } from "@/lib/ollama";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatRequestBody {
  messages: OllamaMessage[];
  model?: string;
  system?: string;
}

export async function POST(req: NextRequest) {
  let body: ChatRequestBody;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const { messages, model = DEFAULT_MODEL, system } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: "messages required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const fullMessages: OllamaMessage[] = system
    ? [{ role: "system", content: system }, ...messages]
    : messages;

  let upstream: Response;
  try {
    upstream = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model, messages: fullMessages, stream: true }),
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: "Cannot reach Ollama",
        detail: err instanceof Error ? err.message : String(err),
        hint: `Is Ollama running at ${OLLAMA_HOST}? Try: ollama serve`,
      }),
      { status: 502, headers: { "content-type": "application/json" } }
    );
  }

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text().catch(() => "");
    return new Response(
      JSON.stringify({
        error: `Ollama responded ${upstream.status}`,
        detail: text || upstream.statusText,
      }),
      { status: 502, headers: { "content-type": "application/json" } }
    );
  }

  // Stream Ollama's NDJSON straight through.
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          controller.enqueue(value);
        }
      } catch (err) {
        controller.error(err);
        return;
      }
      controller.close();
    },
    cancel() {
      upstream.body?.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
