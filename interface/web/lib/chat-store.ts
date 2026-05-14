import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { ChatMessage } from "@/lib/chat-types";

export const DEFAULT_PROJECT_ID = "general";

export interface Project {
  id: string;
  name: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  projectId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

function uid() {
  return (
    Math.random().toString(36).slice(2) +
    Date.now().toString(36)
  );
}

const SEED_GREETING: ChatMessage = {
  id: "seed",
  role: "assistant",
  content: "Hi — I'm Velora. What can I help you with today?",
};

interface ChatStoreState {
  projects: Project[];
  conversations: Conversation[];
  currentConversationId: string | null;

  // conversation CRUD
  newConversation: (projectId?: string) => string;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  setMessages: (id: string, messages: ChatMessage[]) => void;

  // project CRUD
  newProject: (name: string) => string;
  renameProject: (id: string, name: string) => void;
  deleteProject: (id: string) => void;
  moveConversation: (id: string, projectId: string) => void;

  // helpers
  currentConversation: () => Conversation | undefined;
  getProject: (id: string) => Project | undefined;
}

function deriveTitle(messages: ChatMessage[]): string {
  const first = messages.find((m) => m.role === "user" && m.content.trim());
  if (!first) return "New chat";
  return first.content.trim().slice(0, 60);
}

function makeConversation(projectId: string): Conversation {
  const now = new Date().toISOString();
  return {
    id: uid(),
    projectId,
    title: "New chat",
    messages: [SEED_GREETING],
    createdAt: now,
    updatedAt: now,
  };
}

export const useChatStore = create<ChatStoreState>()(
  persist(
    (set, get) => ({
      projects: [
        {
          id: DEFAULT_PROJECT_ID,
          name: "General",
          createdAt: new Date().toISOString(),
        },
      ],
      conversations: [],
      currentConversationId: null,

      newConversation: (projectId = DEFAULT_PROJECT_ID) => {
        const projectExists = get().projects.some((p) => p.id === projectId);
        const targetProject = projectExists ? projectId : DEFAULT_PROJECT_ID;
        const c = makeConversation(targetProject);
        set((s) => ({
          conversations: [c, ...s.conversations],
          currentConversationId: c.id,
        }));
        return c.id;
      },

      selectConversation: (id) => set({ currentConversationId: id }),

      deleteConversation: (id) =>
        set((s) => {
          const next = s.conversations.filter((c) => c.id !== id);
          return {
            conversations: next,
            currentConversationId:
              s.currentConversationId === id
                ? next[0]?.id ?? null
                : s.currentConversationId,
          };
        }),

      renameConversation: (id, title) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id
              ? { ...c, title: title.trim() || c.title, updatedAt: new Date().toISOString() }
              : c
          ),
        })),

      setMessages: (id, messages) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id
              ? {
                  ...c,
                  messages,
                  // auto-title from first user message if still untitled
                  title:
                    c.title === "New chat" ? deriveTitle(messages) : c.title,
                  updatedAt: new Date().toISOString(),
                }
              : c
          ),
        })),

      newProject: (name) => {
        const p: Project = {
          id: uid(),
          name: name.trim() || "Untitled project",
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ projects: [...s.projects, p] }));
        return p.id;
      },

      renameProject: (id, name) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, name: name.trim() || p.name } : p
          ),
        })),

      deleteProject: (id) => {
        if (id === DEFAULT_PROJECT_ID) return;
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          conversations: s.conversations.map((c) =>
            c.projectId === id ? { ...c, projectId: DEFAULT_PROJECT_ID } : c
          ),
        }));
      },

      moveConversation: (id, projectId) =>
        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === id ? { ...c, projectId, updatedAt: new Date().toISOString() } : c
          ),
        })),

      currentConversation: () => {
        const id = get().currentConversationId;
        if (!id) return undefined;
        return get().conversations.find((c) => c.id === id);
      },

      getProject: (id) => get().projects.find((p) => p.id === id),
    }),
    {
      name: "velora.chat",
      version: 1,
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (undefined as unknown as Storage)
      ),
      skipHydration: true,
    }
  )
);

export function formatRelativeShort(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const day = 86_400_000;
  if (diff < 60_000) return "now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`;
  if (diff < day) return `${Math.floor(diff / 3_600_000)}h`;
  if (diff < 7 * day) return `${Math.floor(diff / day)}d`;
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
