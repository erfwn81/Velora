export const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ACCEPTED_MIME_PREFIXES = [
  "image/",
  "text/",
  "application/pdf",
  "application/json",
  "application/xml",
  "application/javascript",
  "application/typescript",
];

const TEXT_EXTENSIONS = new Set([
  "txt",
  "md",
  "json",
  "yaml",
  "yml",
  "csv",
  "tsv",
  "log",
  "xml",
  "html",
  "css",
  "js",
  "jsx",
  "ts",
  "tsx",
  "py",
  "rb",
  "rs",
  "go",
  "java",
  "kt",
  "swift",
  "c",
  "cc",
  "cpp",
  "h",
  "hpp",
  "sh",
  "bash",
  "zsh",
  "sql",
  "toml",
  "ini",
  "env",
]);

export function isImage(file: { type: string }) {
  return file.type.startsWith("image/");
}

export function getExt(name: string) {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
}

export function isTextLike(file: { type: string; name: string }) {
  if (file.type.startsWith("text/")) return true;
  if (
    file.type === "application/json" ||
    file.type === "application/xml" ||
    file.type === "application/javascript"
  ) {
    return true;
  }
  return TEXT_EXTENSIONS.has(getExt(file.name));
}

export function isPdf(file: { type: string; name: string }) {
  return file.type === "application/pdf" || getExt(file.name) === "pdf";
}

export function isAccepted(file: { type: string; name: string }) {
  return (
    isImage(file) ||
    isTextLike(file) ||
    isPdf(file) ||
    ACCEPTED_MIME_PREFIXES.some((p) => file.type.startsWith(p))
  );
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => resolve(String(r.result || ""));
    r.readAsDataURL(file);
  });
}

export function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(r.error);
    r.onload = () => resolve(String(r.result || ""));
    r.readAsText(file);
  });
}

export function downloadFile(name: string, content: string | Blob, mime?: string) {
  const blob =
    typeof content === "string"
      ? new Blob([content], { type: mime || "application/octet-stream" })
      : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function downloadFromDataUrl(name: string, dataUrl: string) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  downloadFile(name, blob);
}
