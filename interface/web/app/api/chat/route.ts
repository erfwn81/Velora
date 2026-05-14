import { NextRequest } from "next/server";
import { OLLAMA_HOST, DEFAULT_MODEL, type OllamaMessage } from "@/lib/ollama";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface AttachmentIn {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl?: string;
  text?: string;
}

interface ChatRequestBody {
  messages: OllamaMessage[];
  model?: string;
  system?: string;
  attachments?: AttachmentIn[];
}

/**
 * Ollama messages can include `images: [base64,...]` for vision-capable models.
 * For non-image attachments with extractable text we embed the contents into
 * the user message as fenced code blocks so the model can read them. The UI
 * keeps the originals on the user message for download/copy.
 */
function applyAttachments(
  messages: OllamaMessage[],
  attachments: AttachmentIn[] | undefined
): (OllamaMessage & { images?: string[] })[] {
  if (!attachments || attachments.length === 0) return messages;

  // Mutate only the last user message in the list.
  const out = messages.map((m) => ({ ...m })) as (OllamaMessage & {
    images?: string[];
  })[];
  let target = -1;
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i].role === "user") {
      target = i;
      break;
    }
  }
  if (target === -1) return out;

  const imageB64: string[] = [];
  const textBlocks: string[] = [];

  for (const a of attachments) {
    if (a.type.startsWith("image/") && a.dataUrl) {
      // strip the `data:...;base64,` prefix
      const comma = a.dataUrl.indexOf(",");
      const b64 = comma >= 0 ? a.dataUrl.slice(comma + 1) : a.dataUrl;
      imageB64.push(b64);
    } else if (a.text != null) {
      const fence = "```";
      textBlocks.push(
        `${fence} ${a.name}\n${a.text.slice(0, 200_000)}\n${fence}`
      );
    } else {
      textBlocks.push(`(attached: ${a.name}, ${a.size} bytes, ${a.type})`);
    }
  }

  if (textBlocks.length > 0) {
    out[target].content =
      (out[target].content ? out[target].content + "\n\n" : "") +
      "Attached files:\n" +
      textBlocks.join("\n\n");
  }
  if (imageB64.length > 0) {
    out[target].images = imageB64;
  }
  return out;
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

  const { messages, model = DEFAULT_MODEL, system, attachments } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: "messages required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const withAttachments = applyAttachments(messages, attachments);
  const fullMessages = system
    ? [{ role: "system" as const, content: system }, ...withAttachments]
    : withAttachments;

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
