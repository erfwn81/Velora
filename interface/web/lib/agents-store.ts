import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { BUILTIN_AGENTS, NO_AGENT_ID } from "@/lib/agents";

interface AgentsState {
  activeIds: string[]; // agent ids the user has enabled
  customPrompts: Record<string, string>; // agent id -> override system prompt
  selectedAgentId: string; // currently selected agent for chat ("__none__" = default Velora)

  toggleActive: (id: string) => void;
  setActive: (id: string, active: boolean) => void;
  setCustomPrompt: (id: string, prompt: string) => void;
  resetCustomPrompt: (id: string) => void;
  selectAgent: (id: string) => void;
}

export const useAgents = create<AgentsState>()(
  persist(
    (set) => ({
      // Active by default so the chat picker isn't empty on first run
      activeIds: BUILTIN_AGENTS.map((a) => a.id),
      customPrompts: {},
      selectedAgentId: NO_AGENT_ID,

      toggleActive: (id) =>
        set((s) => ({
          activeIds: s.activeIds.includes(id)
            ? s.activeIds.filter((x) => x !== id)
            : [...s.activeIds, id],
          // If we just deactivated the currently-selected agent, drop the selection
          selectedAgentId:
            s.selectedAgentId === id && s.activeIds.includes(id)
              ? NO_AGENT_ID
              : s.selectedAgentId,
        })),

      setActive: (id, active) =>
        set((s) => ({
          activeIds: active
            ? Array.from(new Set([...s.activeIds, id]))
            : s.activeIds.filter((x) => x !== id),
          selectedAgentId:
            !active && s.selectedAgentId === id
              ? NO_AGENT_ID
              : s.selectedAgentId,
        })),

      setCustomPrompt: (id, prompt) =>
        set((s) => ({
          customPrompts: { ...s.customPrompts, [id]: prompt },
        })),

      resetCustomPrompt: (id) =>
        set((s) => {
          const next = { ...s.customPrompts };
          delete next[id];
          return { customPrompts: next };
        }),

      selectAgent: (id) => set({ selectedAgentId: id }),
    }),
    {
      name: "velora.agents",
      version: 1,
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (undefined as unknown as Storage)
      ),
      skipHydration: true,
    }
  )
);

export function getEffectiveSystemPrompt(
  agentId: string,
  customPrompts: Record<string, string>
): string | undefined {
  if (agentId === NO_AGENT_ID) return undefined;
  if (customPrompts[agentId]) return customPrompts[agentId];
  const a = BUILTIN_AGENTS.find((x) => x.id === agentId);
  return a?.systemPrompt;
}
