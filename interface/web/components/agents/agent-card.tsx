"use client";

import { motion } from "framer-motion";
import {
  Activity,
  AlertOctagon,
  Cpu,
  HardDrive,
  Pause,
  Power,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Agent, AgentStatus } from "@/lib/mock-data";

const STATUS_MAP: Record<
  AgentStatus,
  { label: string; variant: "green" | "amber" | "cyan" | "red" | "muted"; Icon: typeof Activity }
> = {
  active: { label: "Active", variant: "green", Icon: Activity },
  idle: { label: "Idle", variant: "amber", Icon: Pause },
  spawning: { label: "Spawning", variant: "cyan", Icon: Sparkles },
  error: { label: "Error", variant: "red", Icon: AlertOctagon },
  stopped: { label: "Stopped", variant: "muted", Icon: Power },
};

function MiniBar({
  label,
  value,
  Icon,
  tone,
}: {
  label: string;
  value: number;
  Icon: typeof Cpu;
  tone: "cyan" | "rust";
}) {
  const color =
    tone === "cyan" ? "var(--color-hud-cyan)" : "var(--color-mars-ember)";
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/45">
        <span className="flex items-center gap-1.5">
          <Icon className="w-3 h-3" />
          {label}
        </span>
        <span className="font-mono tabular-nums" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full transition-all"
          style={{
            width: `${value}%`,
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            boxShadow: `0 0 8px ${color}55`,
          }}
        />
      </div>
    </div>
  );
}

export function AgentCard({ agent, index }: { agent: Agent; index: number }) {
  const s = STATUS_MAP[agent.status];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.035 }}
      whileHover={{ y: -3 }}
      className="glass rounded-sm p-4 flex flex-col gap-3 hover:border-[var(--color-hud-cyan)]/40 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-[0.22em] text-white/40 font-mono">
            {agent.id}
          </div>
          <h3 className="font-display text-base text-white truncate">
            {agent.callsign}
          </h3>
          <div className="text-xs text-white/55 truncate">{agent.role}</div>
        </div>
        <Badge variant={s.variant}>
          <s.Icon className="w-3 h-3" />
          {s.label}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MiniBar label="CPU" value={agent.cpu} Icon={Cpu} tone="cyan" />
        <MiniBar label="Mem" value={agent.memory} Icon={HardDrive} tone="rust" />
      </div>

      <div className="rounded-sm border border-white/5 bg-black/30 px-3 py-2">
        <div className="text-[10px] uppercase tracking-[0.18em] text-white/35 mb-1">
          Last Task
        </div>
        <div className="text-xs text-white/75 line-clamp-2 leading-snug">
          {agent.lastTask}
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/40 font-mono pt-2 border-t border-white/5">
        <span>
          <span className="text-white/30">Sec</span>{" "}
          <span className="text-white/70">{agent.sector}</span>
        </span>
        <span>
          <span className="text-white/30">Trust</span>{" "}
          <span className="text-[var(--color-hud-green)]">
            {(agent.trust * 100).toFixed(0)}%
          </span>
        </span>
        <span className="text-[var(--color-hud-cyan)]/80">{agent.model}</span>
      </div>
    </motion.div>
  );
}
