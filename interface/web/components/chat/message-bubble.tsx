"use client";

import { Bot, User as UserIcon, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system" | "error";
  content: string;
  pending?: boolean;
  meta?: { model?: string; tokensPerSec?: number };
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isError = message.role === "error";

  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={cn(
          "shrink-0 w-8 h-8 grid place-items-center rounded-sm border",
          isUser
            ? "border-[var(--color-mars-rust)]/40 bg-[var(--color-mars-rust)]/10 text-[var(--color-mars-ember)]"
            : isError
            ? "border-[var(--color-hud-red)]/40 bg-[var(--color-hud-red)]/10 text-[var(--color-hud-red)]"
            : "border-[var(--color-hud-cyan)]/30 bg-[var(--color-hud-cyan)]/5 text-[var(--color-hud-cyan)]"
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
          "max-w-[78%] rounded-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words",
          isUser
            ? "glass-rust text-white"
            : isError
            ? "border border-[var(--color-hud-red)]/30 bg-[var(--color-hud-red)]/5 text-white"
            : "glass text-white/90"
        )}
      >
        {message.content || (message.pending && (
          <span className="inline-flex gap-1 items-center text-[var(--color-hud-cyan)]/70">
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot [animation-delay:0.15s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot [animation-delay:0.3s]" />
          </span>
        ))}
        {message.meta?.model && !isUser && (
          <div className="mt-2 pt-2 border-t border-white/5 text-[10px] uppercase tracking-[0.2em] text-white/35 font-mono flex gap-3">
            <span>{message.meta.model}</span>
            {message.meta.tokensPerSec ? (
              <span>{message.meta.tokensPerSec.toFixed(1)} tok/s</span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
