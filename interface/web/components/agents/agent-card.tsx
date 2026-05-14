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
  {
    label: string;
    variant: "success" | "warning" | "secondary" | "danger" | "muted";
    Icon: typeof Activity;
  }
> = {
  active: { label: "Active", variant: "success", Icon: Activity },
  idle: { label: "Idle", variant: "warning", Icon: Pause },
  spawning: { label: "Spawning", variant: "secondary", Icon: Sparkles },
  error: { label: "Error", variant: "danger", Icon: AlertOctagon },
  stopped: { label: "Stopped", variant: "muted", Icon: Power },
};

function MiniBar({
  label,
  value,
  Icon,
}: {
  label: string;
  value: number;
  Icon: typeof Cpu;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-[var(--text-dim)]">
        <span className="flex items-center gap-1.5">
          <Icon className="w-3 h-3" />
          {label}
        </span>
        <span className="font-mono tabular-nums text-[var(--text)]">{value}%</span>
      </div>
      <div className="h-1.5 bg-[var(--elevated)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--primary)] transition-all duration-300"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function AgentCard({ agent, index }: { agent: Agent; index: number }) {
  const s = STATUS_MAP[agent.status];
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      whileHover={{ y: -2 }}
      className="card-surface p-4 flex flex-col gap-3 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-mono text-[var(--text-faint)]">
            {agent.id}
          </div>
          <h3 className="text-base font-semibold text-[var(--text)] truncate">
            {agent.callsign}
          </h3>
          <div className="text-sm text-[var(--text-dim)] truncate">
            {agent.role}
          </div>
        </div>
        <Badge variant={s.variant}>
          <s.Icon className="w-3 h-3" />
          {s.label}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MiniBar label="CPU" value={agent.cpu} Icon={Cpu} />
        <MiniBar label="Memory" value={agent.memory} Icon={HardDrive} />
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-3 py-2">
        <div className="text-[11px] text-[var(--text-faint)] mb-0.5">
          Last task
        </div>
        <div className="text-xs text-[var(--text)] line-clamp-2 leading-snug">
          {agent.lastTask}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--text-faint)] font-mono pt-2 border-t border-[var(--border)]">
        <span>
          <span className="text-[var(--text-faint)]">Sector</span>{" "}
          <span className="text-[var(--text-dim)]">{agent.sector}</span>
        </span>
        <span>
          <span className="text-[var(--text-faint)]">Trust</span>{" "}
          <span className="text-[var(--success)]">
            {(agent.trust * 100).toFixed(0)}%
          </span>
        </span>
        <span className="text-[var(--secondary)]">{agent.model}</span>
      </div>
    </motion.div>
  );
}
