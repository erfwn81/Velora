"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BUILTIN_AGENTS, type AgentCategory } from "@/lib/agents";
import { useAgents } from "@/lib/agents-store";
import { AgentCard } from "./agent-card";

const CATEGORY_FILTERS: { key: AgentCategory | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "code", label: "Code" },
  { key: "finance", label: "Finance" },
  { key: "research", label: "Research" },
];

export function AgentsView() {
  const router = useRouter();
  const {
    activeIds,
    customPrompts,
    toggleActive,
    setCustomPrompt,
    resetCustomPrompt,
    selectAgent,
  } = useAgents();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AgentCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BUILTIN_AGENTS.filter((a) => {
      if (filter !== "all" && a.category !== filter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  const activeCount = activeIds.length;

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-6 py-5">
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex items-end justify-between gap-6 flex-wrap"
        >
          <div>
            <h1 className="text-2xl font-semibold text-[var(--text)]">
              Agents
            </h1>
            <p className="text-sm text-[var(--text-dim)] mt-1">
              Specialized assistants you can switch into during chat.{" "}
              {activeCount} of {BUILTIN_AGENTS.length} active.
            </p>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[var(--text-faint)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agents…"
              className="pl-9 w-64"
            />
          </div>
        </motion.div>

        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {CATEGORY_FILTERS.map(({ key, label }) => {
            const active = filter === key;
            const count =
              key === "all"
                ? BUILTIN_AGENTS.length
                : BUILTIN_AGENTS.filter((a) => a.category === key).length;
            return (
              <Button
                key={key}
                variant={active ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(key)}
                className="gap-2"
              >
                {label}
                <Badge
                  variant={active ? "muted" : "outline"}
                  className="!px-1.5"
                >
                  {count}
                </Badge>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-[var(--text-dim)] text-sm">
            No agents match the filter
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((a, i) => (
              <AgentCard
                key={a.id}
                agent={a}
                index={i}
                active={activeIds.includes(a.id)}
                customPrompt={customPrompts[a.id]}
                onToggle={() => toggleActive(a.id)}
                onSave={(prompt) => setCustomPrompt(a.id, prompt)}
                onReset={() => resetCustomPrompt(a.id)}
                onUseInChat={() => {
                  selectAgent(a.id);
                  router.push("/chat");
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
