"use client";

import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Paperclip, Upload } from "lucide-react";
import {
  MAX_FILE_BYTES,
  formatFileSize,
  isAccepted,
  isImage,
  isTextLike,
  readAsDataURL,
  readAsText,
} from "@/lib/file-utils";
import type { ChatAttachment } from "./message-bubble";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function fileToAttachment(file: File): Promise<ChatAttachment> {
  const att: ChatAttachment = {
    id: uid(),
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
  };
  try {
    if (isImage(file)) {
      att.dataUrl = await readAsDataURL(file);
    } else if (isTextLike(file)) {
      att.text = await readAsText(file);
    } else {
      // PDFs and other binaries — keep as dataURL so the user can re-download.
      att.dataUrl = await readAsDataURL(file);
    }
  } catch (e) {
    // Leave attachment without preview; surfaced as just a filename.
    console.error("Failed to read file", file.name, e);
  }
  return att;
}

export function FileDropZone({
  onFiles,
  disabled,
  children,
}: {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(false);
  const dragCounter = useRef(0);

  const onDragEnter = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
      dragCounter.current += 1;
      setActive(true);
    },
    [disabled]
  );

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    dragCounter.current = Math.max(0, dragCounter.current - 1);
    if (dragCounter.current === 0) setActive(false);
  }, []);

  const onDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (!e.dataTransfer?.types?.includes("Files")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    [disabled]
  );

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.preventDefault();
      dragCounter.current = 0;
      setActive(false);
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length) onFiles(files);
    },
    [disabled, onFiles]
  );

  return (
    <div
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className="relative"
    >
      {children}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 rounded-xl border-2 border-dashed border-[var(--primary)] bg-[var(--primary)]/10 backdrop-blur-[2px] grid place-items-center pointer-events-none z-10"
          >
            <div className="flex items-center gap-2 text-[var(--primary)] font-medium text-sm">
              <Upload className="w-4 h-4" />
              Drop files to attach
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AttachButton({
  onFiles,
  disabled,
}: {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => ref.current?.click()}
        aria-label="Attach file"
        title="Attach file"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-dim)] hover:text-[var(--text)] hover:bg-[var(--elevated)] disabled:opacity-50 transition-colors"
      >
        <Paperclip className="w-4 h-4" />
      </button>
      <input
        ref={ref}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          if (ref.current) ref.current.value = "";
        }}
      />
    </>
  );
}

export function validateFiles(
  files: File[]
): { accepted: File[]; errors: string[] } {
  const accepted: File[] = [];
  const errors: string[] = [];
  for (const f of files) {
    if (f.size > MAX_FILE_BYTES) {
      errors.push(
        `${f.name} is ${formatFileSize(f.size)}, max is ${formatFileSize(
          MAX_FILE_BYTES
        )}.`
      );
      continue;
    }
    if (!isAccepted(f)) {
      errors.push(`${f.name}: unsupported file type.`);
      continue;
    }
    accepted.push(f);
  }
  return { accepted, errors };
}
