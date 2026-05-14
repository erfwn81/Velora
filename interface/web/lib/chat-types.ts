export interface ChatAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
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
