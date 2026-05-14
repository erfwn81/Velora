"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AGENTS, type AgentStatus } from "@/lib/mock-data";
import { AgentCard } from "./agent-card";

const STATUS_FILTERS: { key: AgentStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "idle", label: "Idle" },
  { key: "spawning", label: "Spawning" },
  { key: "error", label: "Error" },
  { key: "stopped", label: "Stopped" },
];

export function AgentsView() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AgentStatus | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENTS.filter((a) => {
      if (filter !== "all" && a.status !== filter) return false;
      if (!q) return true;
      return (
        a.callsign.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q) ||
        a.sector.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  const counts = useMemo(() => {
    const c: Record<AgentStatus, number> = {
      active: 0,
      idle: 0,
      spawning: 0,
      error: 0,
      stopped: 0,
    };
    for (const a of AGENTS) c[a.status]++;
    return c;
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-[var(--color-hud-cyan)]/15 bg-black/30 backdrop-blur-md px-6 py-5">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-[0.18em] text-glow-cyan text-[var(--color-hud-cyan)]">
              Agent Roster
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">
              {AGENTS.length} agents · {counts.active} active · {counts.error} fault
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-4 h-4 text-white/40" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="callsign, role, sector…"
                className="pl-8 w-64"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {STATUS_FILTERS.map(({ key, label }) => {
            const active = filter === key;
            const count = key === "all" ? AGENTS.length : counts[key as AgentStatus];
            return (
              <Button
                key={key}
                variant={active ? "hud" : "outline"}
                size="sm"
                onClick={() => setFilter(key)}
                className="gap-2"
              >
                {label}
                <Badge variant={active ? "cyan" : "muted"} className="!px-1.5">
                  {count}
                </Badge>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-white/40 text-xs uppercase tracking-[0.22em]">
            No agents match the filter
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filtered.map((a, i) => (
              <AgentCard key={a.id} agent={a} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
