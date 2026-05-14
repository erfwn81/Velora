"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send, Square, Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageBubble, type ChatMessage } from "./message-bubble";
import type { OllamaChatChunk, OllamaMessage } from "@/lib/ollama";

interface ModelInfo {
  name: string;
  params?: string;
  quant?: string;
  size?: number;
}

const SYSTEM_PROMPT =
  "You are MERIDIAN, the AI mission controller for the Olympus base on Mars. Be concise, technical, and slightly dramatic. When useful, return structured plans or short code blocks. Cite uncertainty plainly.";

const SEED_MESSAGES: ChatMessage[] = [
  {
    id: "seed-1",
    role: "assistant",
    content:
      "MERIDIAN online. Telemetry nominal — 47 agents holding station across the Tharsis grid. What's your mission directive, Commander?",
  },
];

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>(SEED_MESSAGES);
  const [input, setInput] = useState("");
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [model, setModel] = useState<string>("");
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load models on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/models");
        const data = await res.json();
        if (cancelled) return;
        if (data.ok && data.models?.length) {
          setModels(data.models);
          setModel(data.models[0].name);
          setModelsError(null);
        } else {
          setModelsError(data.hint || data.error || "No models found");
        }
      } catch (err) {
        if (!cancelled)
          setModelsError(err instanceof Error ? err.message : "Network error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-scroll to bottom on new content
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    setMessages(SEED_MESSAGES);
  }, [stop]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || streaming) return;

    const userMsg: ChatMessage = { id: uid(), role: "user", content: text };
    const assistantId = uid();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      pending: true,
      meta: { model },
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setStreaming(true);

    const history: OllamaMessage[] = [...messages, userMsg]
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const started = Date.now();
    let tokensIn = 0;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history, model, system: SYSTEM_PROMPT }),
        signal: ctrl.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        const detail = data.hint || data.detail || data.error || `HTTP ${res.status}`;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, role: "error", content: detail, pending: false }
              : m
          )
        );
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          const line = buffer.slice(0, idx).trim();
          buffer = buffer.slice(idx + 1);
          if (!line) continue;
          let chunk: OllamaChatChunk;
          try {
            chunk = JSON.parse(line) as OllamaChatChunk;
          } catch {
            continue;
          }
          if (chunk.message?.content) {
            const piece = chunk.message.content;
            tokensIn += 1;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, content: m.content + piece, pending: false }
                  : m
              )
            );
          }
          if (chunk.done) {
            const elapsed = (Date.now() - started) / 1000;
            const tps = elapsed > 0 ? tokensIn / elapsed : 0;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? {
                      ...m,
                      pending: false,
                      meta: { model: chunk.model || model, tokensPerSec: tps },
                    }
                  : m
              )
            );
          }
        }
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, pending: false, content: m.content + "\n\n[transmission aborted]" }
              : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  role: "error",
                  pending: false,
                  content:
                    "Comm link error: " +
                    (err instanceof Error ? err.message : "unknown"),
                }
              : m
          )
        );
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }, [input, messages, model, streaming]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-[var(--color-hud-cyan)]/15 bg-black/30 backdrop-blur-md px-6 py-4 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl uppercase tracking-[0.18em] text-glow-cyan text-[var(--color-hud-cyan)]">
              Comm Link · MERIDIAN
            </h1>
            <Badge variant={modelsError ? "red" : "green"}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
              {modelsError ? "Offline" : "Online"}
            </Badge>
          </div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">
            Local LLM relay via Ollama
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={!models.length}
            className="h-9 bg-black/40 border border-white/10 text-xs text-white/80 px-2 rounded-sm focus:outline-none focus:border-[var(--color-hud-cyan)]/60 disabled:opacity-50 font-mono min-w-[180px]"
          >
            {models.length === 0 ? (
              <option>{modelsError ? "No models available" : "Loading…"}</option>
            ) : (
              models.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name}
                  {m.params ? ` · ${m.params}` : ""}
                </option>
              ))
            )}
          </select>
          <Button variant="ghost" size="icon" onClick={reset} title="Reset">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {modelsError && (
        <div className="mx-6 mt-4 glass border border-[var(--color-hud-amber)]/30 rounded-sm px-4 py-3 text-xs text-white/70 flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-[var(--color-hud-amber)] mt-0.5 shrink-0" />
          <div>
            <div className="text-[var(--color-hud-amber)] uppercase tracking-[0.18em] text-[10px] mb-1">
              Local relay unreachable
            </div>
            <span className="font-mono">{modelsError}</span>
            <div className="mt-1 text-white/50">
              Start Ollama with{" "}
              <code className="px-1.5 py-0.5 bg-black/40 border border-white/10 rounded-sm">
                ollama serve
              </code>{" "}
              then pull a model:{" "}
              <code className="px-1.5 py-0.5 bg-black/40 border border-white/10 rounded-sm">
                ollama pull llama3.2
              </code>
              .
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>

      {/* Composer */}
      <div className="border-t border-[var(--color-hud-cyan)]/15 bg-black/30 backdrop-blur-md p-4">
        <div className="glass rounded-sm p-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Transmit to MERIDIAN…  (Enter to send · Shift+Enter for newline)"
            rows={1}
            disabled={streaming}
            className="w-full resize-none bg-transparent text-sm text-white placeholder:text-white/30 outline-none disabled:opacity-50 leading-relaxed min-h-[24px] max-h-[200px]"
          />
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
            <div className="text-[10px] uppercase tracking-[0.22em] text-white/35 font-mono">
              {streaming ? (
                <span className="text-[var(--color-hud-cyan)]">› Streaming…</span>
              ) : (
                <span>› Ready</span>
              )}
            </div>
            {streaming ? (
              <Button variant="ghost" size="sm" onClick={stop}>
                <Square className="w-3.5 h-3.5" />
                Abort
              </Button>
            ) : (
              <Button size="sm" onClick={send} disabled={!input.trim()}>
                <Send className="w-3.5 h-3.5" />
                Transmit
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
