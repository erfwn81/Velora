"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileText,
  FileSpreadsheet,
  FileCode,
  FileImage,
  File as FileIcon,
} from "lucide-react";
import {
  downloadFile,
  downloadFromDataUrl,
  formatFileSize,
  getExt,
  isImage,
  isTextLike,
} from "@/lib/file-utils";
import type { ChatAttachment } from "./message-bubble";
import { cn } from "@/lib/utils";

function iconFor(att: ChatAttachment) {
  if (isImage(att)) return FileImage;
  const ext = getExt(att.name);
  if (["csv", "tsv", "xlsx"].includes(ext)) return FileSpreadsheet;
  if (
    [
      "js",
      "jsx",
      "ts",
      "tsx",
      "py",
      "go",
      "rs",
      "rb",
      "java",
      "kt",
      "c",
      "cc",
      "cpp",
      "h",
      "json",
      "yaml",
      "yml",
      "toml",
      "html",
      "css",
      "sh",
    ].includes(ext)
  ) {
    return FileCode;
  }
  if (isTextLike(att)) return FileText;
  return FileIcon;
}

export function FileCard({
  attachment,
  inverted,
}: {
  attachment: ChatAttachment;
  inverted?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const Icon = iconFor(attachment);

  const handleDownload = async () => {
    if (attachment.dataUrl) {
      await downloadFromDataUrl(attachment.name, attachment.dataUrl);
    } else if (attachment.text != null) {
      downloadFile(attachment.name, attachment.text, attachment.type);
    }
  };

  const handleCopy = async () => {
    if (attachment.text == null) return;
    try {
      await navigator.clipboard.writeText(attachment.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const showImagePreview = isImage(attachment) && attachment.dataUrl;
  const showTextPreview = attachment.text != null && !isImage(attachment);

  return (
    <div
      className={cn(
        "rounded-lg border overflow-hidden mb-2 max-w-md",
        inverted
          ? "border-white/20 bg-white/10"
          : "border-[var(--border)] bg-[var(--elevated)]"
      )}
    >
      <div className="flex items-center gap-2.5 px-3 py-2">
        <div
          className={cn(
            "grid h-8 w-8 place-items-center rounded-md shrink-0",
            inverted
              ? "bg-white/15 text-white"
              : "bg-[var(--secondary)]/15 text-[var(--secondary)]"
          )}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              "text-sm font-medium truncate",
              inverted ? "text-white" : "text-[var(--text)]"
            )}
          >
            {attachment.name}
          </div>
          <div
            className={cn(
              "text-[11px]",
              inverted ? "text-white/70" : "text-[var(--text-faint)]"
            )}
          >
            {formatFileSize(attachment.size)}
            {attachment.type ? ` · ${attachment.type}` : ""}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {attachment.text != null && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy contents"
              title="Copy contents"
              className={cn(
                "h-8 w-8 grid place-items-center rounded-md transition-colors",
                inverted
                  ? "hover:bg-white/15 text-white"
                  : "hover:bg-[var(--bg)] text-[var(--text-dim)] hover:text-[var(--text)]"
              )}
            >
              {copied ? (
                <Check className="w-4 h-4 text-[var(--success)]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          )}
          {(attachment.dataUrl || attachment.text != null) && (
            <button
              type="button"
              onClick={handleDownload}
              aria-label="Download"
              title="Download"
              className={cn(
                "h-8 w-8 grid place-items-center rounded-md transition-colors",
                inverted
                  ? "hover:bg-white/15 text-white"
                  : "hover:bg-[var(--bg)] text-[var(--text-dim)] hover:text-[var(--text)]"
              )}
            >
              <Download className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {showImagePreview && (
        // Use plain <img> intentionally — the source is a data URL.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={attachment.dataUrl}
          alt={attachment.name}
          className="block w-full max-h-72 object-contain bg-black/40"
        />
      )}

      {showTextPreview && (
        <pre
          className={cn(
            "px-3 py-2 text-xs font-mono overflow-x-auto whitespace-pre max-h-56",
            inverted
              ? "bg-black/25 text-white/90"
              : "bg-[var(--bg)] text-[var(--text-dim)] border-t border-[var(--border)]"
          )}
        >
          {(attachment.text as string).split("\n").slice(0, 20).join("\n")}
          {(attachment.text as string).split("\n").length > 20 ? "\n…" : ""}
        </pre>
      )}
    </div>
  );
}
