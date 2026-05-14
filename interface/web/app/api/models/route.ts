import { OLLAMA_HOST, type OllamaTagsResponse } from "@/lib/ollama";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const res = await fetch(`${OLLAMA_HOST}/api/tags`, { cache: "no-store" });
    if (!res.ok) {
      return Response.json(
        { ok: false, error: `Ollama responded ${res.status}`, models: [] },
        { status: 502 }
      );
    }
    const data = (await res.json()) as OllamaTagsResponse;
    return Response.json({
      ok: true,
      models: (data.models ?? []).map((m) => ({
        name: m.name,
        size: m.size,
        family: m.details?.family,
        params: m.details?.parameter_size,
        quant: m.details?.quantization_level,
      })),
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        error: "Cannot reach Ollama",
        detail: err instanceof Error ? err.message : String(err),
        hint: `Is Ollama running at ${OLLAMA_HOST}? Try: ollama serve`,
        models: [],
      },
      { status: 502 }
    );
  }
}
