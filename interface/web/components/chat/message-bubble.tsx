"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Bot, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatAttachment {
  id: string;
  name: string;
  type: string; // mime
  size: number;
  // either a data URL preview (images) or extracted text content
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

export function MessageBubble({
  message,
  renderAttachments,
}: {
  message: ChatMessage;
  renderAttachments?: (atts: ChatAttachment[]) => React.ReactNode;
}) {
  const isUser = message.role === "user";
  const isError = message.role === "error";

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
          "shrink-0 w-8 h-8 grid place-items-center rounded-full border text-current",
          isUser
            ? "border-transparent bg-[var(--primary)]/15 text-[var(--primary)]"
            : isError
            ? "border-transparent bg-[var(--danger)]/15 text-[var(--danger)]"
            : "border-transparent bg-[var(--secondary)]/15 text-[var(--secondary)]"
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
          "max-w-[80%] rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words",
          isUser
            ? "bg-[var(--primary)] text-[var(--primary-fg)]"
            : isError
            ? "border border-[var(--danger)]/30 bg-[var(--danger)]/10 text-[var(--text)]"
            : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
        )}
      >
        {message.attachments && message.attachments.length > 0 && renderAttachments
          ? renderAttachments(message.attachments)
          : null}
        {message.content ? (
          <span>{message.content}</span>
        ) : message.pending ? (
          <PendingDots />
        ) : null}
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
