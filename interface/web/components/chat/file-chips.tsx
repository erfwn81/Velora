"use client";

import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatFileSize, isImage } from "@/lib/file-utils";
import type { ChatAttachment } from "./message-bubble";

export function FileChips({
  attachments,
  onRemove,
}: {
  attachments: ChatAttachment[];
  onRemove: (id: string) => void;
}) {
  if (attachments.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 px-1 pb-2">
      <AnimatePresence initial={false}>
        {attachments.map((a) => (
          <motion.div
            key={a.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center gap-2 max-w-xs rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-2 pr-1 py-1"
          >
            {isImage(a) && a.dataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={a.dataUrl}
                alt=""
                className="h-6 w-6 rounded object-cover"
              />
            ) : (
              <span className="h-6 w-6 rounded bg-[var(--secondary)]/15 text-[var(--secondary)] grid place-items-center text-[10px] font-semibold uppercase">
                {a.name.split(".").pop()?.slice(0, 3) || "FILE"}
              </span>
            )}
            <span className="min-w-0">
              <span className="block text-xs text-[var(--text)] truncate max-w-[10rem]">
                {a.name}
              </span>
              <span className="block text-[10px] text-[var(--text-faint)]">
                {formatFileSize(a.size)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onRemove(a.id)}
              aria-label={`Remove ${a.name}`}
              className="h-6 w-6 grid place-items-center rounded-md text-[var(--text-dim)] hover:text-[var(--text)] hover:bg-[var(--elevated)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
