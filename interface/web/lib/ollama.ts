export const OLLAMA_HOST = process.env.OLLAMA_HOST || "http://localhost:11434";
export const DEFAULT_MODEL = process.env.OLLAMA_DEFAULT_MODEL || "llama3.2";

export type OllamaRole = "system" | "user" | "assistant";

export interface OllamaMessage {
  role: OllamaRole;
  content: string;
}

export interface OllamaChatChunk {
  model: string;
  created_at: string;
  message?: { role: OllamaRole; content: string };
  done: boolean;
  total_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface OllamaTagsResponse {
  models: Array<{
    name: string;
    modified_at: string;
    size: number;
    details?: {
      parameter_size?: string;
      quantization_level?: string;
      family?: string;
    };
  }>;
}
