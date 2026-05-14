"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Database, Search, Tag, Clock, Cpu, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MEMORY, type MemoryEntry } from "@/lib/mock-data";
import { cn, formatRelative } from "@/lib/utils";

type TypeFilter = MemoryEntry["type"] | "all";

const TYPES: { key: TypeFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "user", label: "User" },
  { key: "feedback", label: "Feedback" },
  { key: "project", label: "Project" },
  { key: "reference", label: "Reference" },
  { key: "pattern", label: "Pattern" },
  { key: "trajectory", label: "Trajectory" },
];

const TYPE_VARIANT: Record<MemoryEntry["type"], "cyan" | "rust" | "green" | "amber" | "muted"> = {
  user: "cyan",
  feedback: "amber",
  project: "rust",
  reference: "muted",
  pattern: "green",
  trajectory: "cyan",
};

export function MemoryView() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [namespace, setNamespace] = useState<string>("all");
  const [selected, setSelected] = useState<MemoryEntry | null>(MEMORY[0] ?? null);

  const namespaces = useMemo(() => {
    return ["all", ...Array.from(new Set(MEMORY.map((m) => m.namespace)))];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEMORY.filter((m) => {
      if (type !== "all" && m.type !== type) return false;
      if (namespace !== "all" && m.namespace !== namespace) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)) ||
        m.namespace.toLowerCase().includes(q)
      );
    }).sort((a, b) => (b.similarity ?? 0) - (a.similarity ?? 0));
  }, [query, type, namespace]);

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-[var(--color-hud-cyan)]/15 bg-black/30 backdrop-blur-md px-6 py-5">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-[0.18em] text-glow-cyan text-[var(--color-hud-cyan)]">
              Memory Vault
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">
              {MEMORY.length} entries · 384-dim vectors · HNSW indexed
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 w-4 h-4 text-white/40" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Semantic recall…"
                className="pl-8 w-72"
              />
            </div>
            <select
              value={namespace}
              onChange={(e) => setNamespace(e.target.value)}
              className="h-9 bg-black/40 border border-white/10 text-xs text-white/80 px-2 rounded-sm focus:outline-none focus:border-[var(--color-hud-cyan)]/60 font-mono"
            >
              {namespaces.map((n) => (
                <option key={n} value={n}>
                  {n === "all" ? "all namespaces" : n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 flex-wrap">
          {TYPES.map(({ key, label }) => (
            <Button
              key={key}
              variant={type === key ? "hud" : "outline"}
              size="sm"
              onClick={() => setType(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 p-6 min-h-0">
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-2 overflow-y-auto pr-1 min-h-0">
          <div className="text-[10px] uppercase tracking-[0.22em] text-white/35 px-1 pb-1">
            {filtered.length} match{filtered.length === 1 ? "" : "es"}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-20 text-white/40 text-xs uppercase tracking-[0.22em]">
              No memories match
            </div>
          )}
          {filtered.map((m, i) => {
            const active = selected?.id === m.id;
            return (
              <motion.button
                key={m.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: i * 0.02 }}
                onClick={() => setSelected(m)}
                className={cn(
                  "text-left glass rounded-sm p-4 border transition-all",
                  active
                    ? "border-[var(--color-hud-cyan)]/50 bg-[var(--color-hud-cyan)]/[0.04]"
                    : "border-transparent hover:border-[var(--color-hud-cyan)]/25"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge variant={TYPE_VARIANT[m.type]}>{m.type}</Badge>
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
                        {m.namespace}
                      </span>
                      {m.similarity !== undefined && (
                        <span className="ml-auto text-[10px] font-mono text-[var(--color-hud-cyan)]">
                          {(m.similarity * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm text-white font-medium truncate">{m.title}</h3>
                    <p className="text-xs text-white/55 line-clamp-2 mt-1 leading-relaxed">
                      {m.body}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] uppercase tracking-[0.18em] text-white/35 font-mono">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRelative(new Date(m.createdAt))}
                      </span>
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {m.tags.length}
                      </span>
                      <span className="flex items-center gap-1">
                        <Cpu className="w-3 h-3" />
                        {m.source}
                      </span>
                    </div>
                  </div>
                  {active && (
                    <ArrowRight className="w-4 h-4 text-[var(--color-hud-cyan)] shrink-0" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="col-span-12 lg:col-span-5 min-h-0">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="glass rounded-sm p-5 h-full overflow-y-auto"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Database className="w-4 h-4 text-[var(--color-hud-cyan)]" />
                  <span className="text-[10px] uppercase tracking-[0.22em] text-white/45 font-mono">
                    {selected.id}
                  </span>
                  <Badge variant={TYPE_VARIANT[selected.type]} className="ml-auto">
                    {selected.type}
                  </Badge>
                </div>

                <h2 className="font-display text-xl text-white leading-tight text-glow-cyan">
                  {selected.title}
                </h2>

                <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                  <div className="rounded-sm border border-white/5 bg-black/30 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                      Namespace
                    </div>
                    <div className="text-[var(--color-hud-cyan)] font-mono mt-0.5">
                      {selected.namespace}
                    </div>
                  </div>
                  <div className="rounded-sm border border-white/5 bg-black/30 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                      Source
                    </div>
                    <div className="text-white font-mono mt-0.5">{selected.source}</div>
                  </div>
                  <div className="rounded-sm border border-white/5 bg-black/30 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                      Vector
                    </div>
                    <div className="text-white font-mono mt-0.5">
                      {selected.vectorDim}-dim · ONNX
                    </div>
                  </div>
                  <div className="rounded-sm border border-white/5 bg-black/30 px-3 py-2">
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                      Similarity
                    </div>
                    <div
                      className={cn(
                        "font-mono mt-0.5",
                        selected.similarity !== undefined
                          ? "text-[var(--color-hud-green)]"
                          : "text-white/40"
                      )}
                    >
                      {selected.similarity !== undefined
                        ? `${(selected.similarity * 100).toFixed(2)}%`
                        : "—"}
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-2">
                    Content
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed whitespace-pre-wrap">
                    {selected.body}
                  </p>
                </div>

                <div className="mt-5">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-2">
                    Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.tags.map((t) => (
                      <Badge key={t} variant="muted">
                        #{t}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/5 text-[10px] uppercase tracking-[0.18em] text-white/40 font-mono flex items-center justify-between">
                  <span>
                    Stored {formatRelative(new Date(selected.createdAt))}
                  </span>
                  {selected.ttlMin ? (
                    <span className="text-[var(--color-hud-amber)]">
                      TTL {Math.round(selected.ttlMin / 60)}h
                    </span>
                  ) : (
                    <span className="text-[var(--color-hud-green)]">Persistent</span>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="glass rounded-sm p-5 h-full grid place-items-center text-xs uppercase tracking-[0.22em] text-white/40">
                Select a memory to inspect
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
