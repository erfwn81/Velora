"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Send, Square, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MessageBubble,
  type ChatMessage,
  type ChatAttachment,
} from "./message-bubble";
import { FileChips } from "./file-chips";
import {
  AttachButton,
  FileDropZone,
  fileToAttachment,
  validateFiles,
} from "./file-drop-zone";
import type { OllamaChatChunk, OllamaMessage } from "@/lib/ollama";
import { useChatStore } from "@/lib/chat-store";
import { BUILTIN_AGENTS, NO_AGENT_ID, getAgent } from "@/lib/agents";
import { getEffectiveSystemPrompt, useAgents } from "@/lib/agents-store";

interface ModelInfo {
  name: string;
  params?: string;
  quant?: string;
  size?: number;
}

const DEFAULT_SYSTEM_PROMPT =
  "You are Velora, an intelligent assistant. Be concise, helpful, and direct. When useful, return structured plans or short code blocks. Cite uncertainty plainly.";

const SEED_GREETING: ChatMessage = {
  id: "seed",
  role: "assistant",
  content: "Hi — I'm Velora. What can I help you with today?",
};

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function ChatView({ conversationId }: { conversationId: string }) {
  const conversation = useChatStore((s) =>
    s.conversations.find((c) => c.id === conversationId)
  );
  const setStoredMessages = useChatStore((s) => s.setMessages);
  const newConversation = useChatStore((s) => s.newConversation);
  const selectConversation = useChatStore((s) => s.selectConversation);

  const activeIds = useAgents((s) => s.activeIds);
  const customPrompts = useAgents((s) => s.customPrompts);
  const selectedAgentId = useAgents((s) => s.selectedAgentId);
  const selectAgentInStore = useAgents((s) => s.selectAgent);
  const activeAgents = BUILTIN_AGENTS.filter((a) => activeIds.includes(a.id));
  const selectedAgent = getAgent(selectedAgentId);

  const [messages, setMessages] = useState<ChatMessage[]>(
    conversation?.messages?.length ? conversation.messages : [SEED_GREETING]
  );
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<ChatAttachment[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [model, setModel] = useState<string>("");
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Persist messages to the store whenever they settle (not while streaming).
  useEffect(() => {
    if (streaming) return;
    setStoredMessages(conversationId, messages);
  }, [messages, streaming, conversationId, setStoredMessages]);

  // Load model list once per mount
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

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  useEffect(() => {
    if (!uploadError) return;
    const t = setTimeout(() => setUploadError(null), 4000);
    return () => clearTimeout(t);
  }, [uploadError]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, []);

  const startNew = useCallback(() => {
    stop();
    const id = newConversation(conversation?.projectId);
    selectConversation(id);
  }, [stop, newConversation, selectConversation, conversation?.projectId]);

  const addFiles = useCallback(async (files: File[]) => {
    const { accepted, errors } = validateFiles(files);
    if (errors.length) setUploadError(errors.join(" "));
    if (accepted.length === 0) return;
    const atts = await Promise.all(accepted.map(fileToAttachment));
    setPending((prev) => [...prev, ...atts]);
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setPending((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const send = useCallback(async () => {
    const text = input.trim();
    if ((!text && pending.length === 0) || streaming) return;

    const userMsg: ChatMessage = {
      id: uid(),
      role: "user",
      content: text,
      attachments: pending.length ? pending : undefined,
    };
    const assistantId = uid();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      pending: true,
      meta: { model },
    };
    if (selectedAgent) {
      assistantMsg.meta = { ...assistantMsg.meta, agent: selectedAgent.name };
    }

    const next = [...messages, userMsg, assistantMsg];
    setMessages(next);
    setInput("");
    const sentAttachments = pending;
    setPending([]);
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
      const effectivePrompt =
        getEffectiveSystemPrompt(selectedAgentId, customPrompts) ||
        DEFAULT_SYSTEM_PROMPT;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: history,
          model,
          system: effectivePrompt,
          attachments: sentAttachments,
        }),
        signal: ctrl.signal,
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        const detail =
          data.hint || data.detail || data.error || `HTTP ${res.status}`;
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
              ? { ...m, pending: false, content: m.content + "\n\n[aborted]" }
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
                    "Error: " +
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
  }, [input, messages, model, pending, streaming]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const onPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(e.clipboardData?.files ?? []);
    if (files.length) {
      e.preventDefault();
      addFiles(files);
    }
  };

  return (
    <FileDropZone onFiles={addFiles} disabled={streaming}>
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-6 py-3 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold text-[var(--text)] truncate">
                {conversation?.title || "Chat"}
              </h1>
              <Badge variant={modelsError ? "danger" : "success"}>
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
                {modelsError ? "Offline" : "Connected"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedAgentId}
              onChange={(e) => selectAgentInStore(e.target.value)}
              className="h-9 bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] px-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--ring)]"
              aria-label="Agent"
              title="Switch agent persona"
            >
              <option value={NO_AGENT_ID}>Velora (default)</option>
              {activeAgents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={!models.length}
              className="h-9 bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] px-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--ring)] disabled:opacity-50 font-mono min-w-[180px]"
              aria-label="Model"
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
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={startNew}
              title="New chat"
              aria-label="New chat"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {selectedAgent?.disclaimer && (
          <div className="mx-4 md:mx-6 mt-3 rounded-lg border border-[var(--warning)]/30 bg-[var(--warning)]/8 px-3 py-2 text-xs text-[var(--text-dim)]">
            <span className="font-medium text-[var(--warning)]">
              {selectedAgent.name}:
            </span>{" "}
            {selectedAgent.disclaimer}
          </div>
        )}

        <AnimatePresence>
          {modelsError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-4 md:mx-6 mt-4 rounded-xl border border-[var(--warning)]/30 bg-[var(--warning)]/10 px-4 py-3 text-sm text-[var(--text)]"
            >
              <div className="font-medium text-[var(--warning)] mb-1">
                Local model server unreachable
              </div>
              <span className="font-mono text-xs text-[var(--text-dim)]">
                {modelsError}
              </span>
              <div className="mt-1 text-xs text-[var(--text-dim)]">
                Start Ollama with{" "}
                <code className="px-1.5 py-0.5 bg-[var(--elevated)] rounded">
                  ollama serve
                </code>{" "}
                then pull a model:{" "}
                <code className="px-1.5 py-0.5 bg-[var(--elevated)] rounded">
                  ollama pull llama3.2
                </code>
                .
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-5"
        >
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
        </div>

        {/* Composer */}
        <div className="border-t border-[var(--border)] bg-[var(--surface)] p-4">
          <AnimatePresence>
            {uploadError && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="mb-2 flex items-start gap-2 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 py-2 text-xs text-[var(--text)]"
              >
                <AlertTriangle className="w-4 h-4 text-[var(--danger)] mt-0.5 shrink-0" />
                <span>{uploadError}</span>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 focus-within:border-[var(--primary)] focus-within:ring-2 focus-within:ring-[var(--ring)] transition-colors">
            <FileChips attachments={pending} onRemove={removeAttachment} />
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              placeholder="Message Velora… (drop files or paste · Enter to send · Shift+Enter for newline)"
              rows={1}
              disabled={streaming}
              className="w-full resize-none bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] outline-none disabled:opacity-50 leading-relaxed min-h-[24px] max-h-[200px]"
            />
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-[var(--border)]">
              <div className="flex items-center gap-1">
                <AttachButton onFiles={addFiles} disabled={streaming} />
                <span className="text-xs text-[var(--text-faint)]">
                  {streaming ? "Streaming…" : "Ready"}
                </span>
              </div>
              {streaming ? (
                <Button variant="outline" size="sm" onClick={stop}>
                  <Square className="w-3.5 h-3.5" />
                  Stop
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={send}
                  disabled={!input.trim() && pending.length === 0}
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </FileDropZone>
  );
}
