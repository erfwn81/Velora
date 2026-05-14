"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Bot, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileCard } from "./file-card";

export interface ChatAttachment {
  id: string;
  name: string;
  type: string; // mime
  size: number;
  // either a data URL preview (images, PDFs, binaries) or extracted text content
  dataUrl?: string;
  text?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system" | "error";
  content: string;
  pending?: boolean;
  attachments?: ChatAttachment[];
  meta?: { model?: string; tokensPerSec?: number; agent?: string };
}

function PendingDots() {
  return (
    <span className="inline-flex gap-1 items-center text-[var(--text-dim)]">
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot [animation-delay:0.15s]" />
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot [animation-delay:0.3s]" />
    </span>
  );
}

const EXT_FOR_LANG: Record<string, string> = {
  typescript: "ts",
  ts: "ts",
  tsx: "tsx",
  javascript: "js",
  js: "js",
  jsx: "jsx",
  python: "py",
  py: "py",
  bash: "sh",
  shell: "sh",
  sh: "sh",
  zsh: "sh",
  rust: "rs",
  rs: "rs",
  go: "go",
  java: "java",
  kotlin: "kt",
  swift: "swift",
  ruby: "rb",
  rb: "rb",
  c: "c",
  cpp: "cpp",
  "c++": "cpp",
  csharp: "cs",
  cs: "cs",
  json: "json",
  yaml: "yaml",
  yml: "yml",
  html: "html",
  css: "css",
  sql: "sql",
  markdown: "md",
  md: "md",
  xml: "xml",
  toml: "toml",
};

type Segment =
  | { kind: "text"; text: string }
  | { kind: "code"; lang: string; body: string; filename?: string };

// Detects ``` blocks and optionally captures a "lang filename.ext" hint after the
// opening fence. Inline single-line code stays in the prose.
function parseSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  const re = /```([^\n]*)\n([\s\S]*?)```/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    if (m.index > last) {
      segments.push({ kind: "text", text: input.slice(last, m.index) });
    }
    const header = (m[1] || "").trim().split(/\s+/);
    const lang = header[0] || "";
    const filename = header.slice(1).join(" ") || undefined;
    segments.push({
      kind: "code",
      lang,
      filename,
      body: m[2].replace(/\n$/, ""),
    });
    last = re.lastIndex;
  }
  if (last < input.length) {
    segments.push({ kind: "text", text: input.slice(last) });
  }
  if (segments.length === 0) segments.push({ kind: "text", text: input });
  return segments;
}

function fileForCodeSegment(seg: Extract<Segment, { kind: "code" }>, i: number): ChatAttachment {
  const ext = EXT_FOR_LANG[seg.lang?.toLowerCase()] || (seg.lang ? seg.lang : "txt");
  const name = seg.filename || `snippet-${i + 1}.${ext}`;
  return {
    id: `code-${i}`,
    name,
    type: `text/${ext === "json" ? "json" : "plain"}`,
    size: new Blob([seg.body]).size,
    text: seg.body,
  };
}

// Promote a code block to a downloadable file card when it's substantial OR
// when the author tagged it with an explicit filename. Otherwise render inline.
function shouldRenderAsFile(seg: Extract<Segment, { kind: "code" }>) {
  if (seg.filename) return true;
  return seg.body.split("\n").length >= 5;
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isError = message.role === "error";
  const isAssistant = !isUser && !isError;

  const segments = isAssistant
    ? parseSegments(message.content || "")
    : message.content
    ? [{ kind: "text" as const, text: message.content }]
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className={cn(
        "flex gap-3 items-start",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div
        className={cn(
          "shrink-0 w-8 h-8 grid place-items-center rounded-full",
          isUser
            ? "bg-[var(--primary)]/15 text-[var(--primary)]"
            : isError
            ? "bg-[var(--danger)]/15 text-[var(--danger)]"
            : "bg-[var(--secondary)]/15 text-[var(--secondary)]"
        )}
      >
        {isUser ? (
          <UserIcon className="w-4 h-4" />
        ) : isError ? (
          <AlertTriangle className="w-4 h-4" />
        ) : (
          <Bot className="w-4 h-4" />
        )}
      </div>

      <div
        className={cn(
          "max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed break-words",
          isUser
            ? "bg-[var(--primary)] text-[var(--primary-fg)]"
            : isError
            ? "border border-[var(--danger)]/30 bg-[var(--danger)]/10 text-[var(--text)]"
            : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
        )}
      >
        {/* User attachments — rendered above the prose */}
        {isUser && message.attachments && message.attachments.length > 0 && (
          <div className="mb-2">
            {message.attachments.map((a) => (
              <FileCard key={a.id} attachment={a} inverted />
            ))}
          </div>
        )}

        {segments.map((seg, i) =>
          seg.kind === "text" ? (
            <span key={i} className="whitespace-pre-wrap">
              {seg.text}
            </span>
          ) : shouldRenderAsFile(seg) ? (
            <div key={i} className="my-2">
              <FileCard
                attachment={fileForCodeSegment(seg, i)}
                inverted={isUser}
              />
            </div>
          ) : (
            <pre
              key={i}
              className={cn(
                "my-2 rounded-md px-3 py-2 text-xs font-mono overflow-x-auto whitespace-pre",
                isUser
                  ? "bg-black/25 text-white/95"
                  : "bg-[var(--elevated)] text-[var(--text)] border border-[var(--border)]"
              )}
            >
              {seg.body}
            </pre>
          )
        )}

        {!message.content && message.pending ? <PendingDots /> : null}

        {message.meta && (message.meta.model || message.meta.agent) && !isUser && (
          <div className="mt-2 pt-2 border-t border-[var(--border)] text-[10px] text-[var(--text-faint)] font-mono flex gap-3">
            {message.meta.agent && <span>{message.meta.agent}</span>}
            {message.meta.model && <span>{message.meta.model}</span>}
            {message.meta.tokensPerSec ? (
              <span>{message.meta.tokensPerSec.toFixed(1)} tok/s</span>
            ) : null}
          </div>
        )}
      </div>
    </motion.div>
  );
}
