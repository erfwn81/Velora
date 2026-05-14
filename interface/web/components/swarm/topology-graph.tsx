"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { Agent } from "@/lib/mock-data";

export type Topology = "hierarchical" | "mesh" | "star" | "ring";

interface Node {
  id: string;
  x: number;
  y: number;
  agent: Agent;
}

interface Link {
  from: string;
  to: string;
}

const STATUS_COLOR: Record<Agent["status"], string> = {
  active: "var(--color-hud-green)",
  idle: "var(--color-hud-amber)",
  spawning: "var(--color-hud-cyan)",
  error: "var(--color-hud-red)",
  stopped: "rgba(255,255,255,0.35)",
};

function layout(agents: Agent[], topology: Topology, w: number, h: number): { nodes: Node[]; links: Link[] } {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 60;
  const nodes: Node[] = [];
  const links: Link[] = [];

  if (topology === "ring") {
    agents.forEach((a, i) => {
      const t = (i / agents.length) * Math.PI * 2 - Math.PI / 2;
      nodes.push({ id: a.id, x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r, agent: a });
    });
    for (let i = 0; i < agents.length; i++) {
      links.push({ from: agents[i].id, to: agents[(i + 1) % agents.length].id });
    }
    return { nodes, links };
  }

  if (topology === "mesh") {
    agents.forEach((a, i) => {
      const t = (i / agents.length) * Math.PI * 2 - Math.PI / 2;
      const rr = r * (0.55 + 0.35 * ((i % 3) / 3));
      nodes.push({ id: a.id, x: cx + Math.cos(t) * rr, y: cy + Math.sin(t) * rr, agent: a });
    });
    // partial mesh — connect to ~3 neighbors
    for (let i = 0; i < agents.length; i++) {
      for (let k = 1; k <= 3; k++) {
        const j = (i + k) % agents.length;
        links.push({ from: agents[i].id, to: agents[j].id });
      }
    }
    return { nodes, links };
  }

  if (topology === "star") {
    const coord = agents.find((a) => a.type === "coordinator") || agents[0];
    const others = agents.filter((a) => a.id !== coord.id);
    nodes.push({ id: coord.id, x: cx, y: cy, agent: coord });
    others.forEach((a, i) => {
      const t = (i / others.length) * Math.PI * 2 - Math.PI / 2;
      nodes.push({ id: a.id, x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r, agent: a });
      links.push({ from: coord.id, to: a.id });
    });
    return { nodes, links };
  }

  // hierarchical: queen → coordinators → workers
  const coord = agents.find((a) => a.type === "coordinator") || agents[0];
  const tier2 = agents.filter(
    (a) => a.id !== coord.id && (a.type === "architect" || a.type === "reviewer" || a.type === "analyst")
  );
  const tier3 = agents.filter(
    (a) => a.id !== coord.id && !tier2.includes(a)
  );

  const yTop = 80;
  const yMid = h / 2;
  const yBot = h - 80;

  nodes.push({ id: coord.id, x: cx, y: yTop, agent: coord });

  tier2.forEach((a, i) => {
    const spread = (w - 200) / Math.max(tier2.length - 1, 1);
    const x = tier2.length === 1 ? cx : 100 + i * spread;
    nodes.push({ id: a.id, x, y: yMid, agent: a });
    links.push({ from: coord.id, to: a.id });
  });

  tier3.forEach((a, i) => {
    const spread = (w - 160) / Math.max(tier3.length - 1, 1);
    const x = tier3.length === 1 ? cx : 80 + i * spread;
    nodes.push({ id: a.id, x, y: yBot, agent: a });
    // link to nearest tier2
    const parent = tier2[i % Math.max(tier2.length, 1)] || coord;
    links.push({ from: parent.id, to: a.id });
  });

  return { nodes, links };
}

export function TopologyGraph({
  agents,
  topology,
  onSelect,
  selectedId,
}: {
  agents: Agent[];
  topology: Topology;
  onSelect: (a: Agent | null) => void;
  selectedId: string | null;
}) {
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [pulseSeed, setPulseSeed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPulseSeed((p) => p + 1), 2200);
    return () => clearInterval(t);
  }, []);

  const { nodes, links } = useMemo(
    () => layout(agents, topology, size.w, size.h),
    [agents, topology, size]
  );

  const nodeMap = useMemo(() => {
    const m = new Map<string, Node>();
    nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [nodes]);

  return (
    <div
      className="relative w-full h-full hud-grid"
      ref={(el) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (Math.abs(rect.width - size.w) > 4 || Math.abs(rect.height - size.h) > 4) {
          setSize({ w: rect.width, h: rect.height });
        }
      }}
    >
      <svg
        viewBox={`0 0 ${size.w} ${size.h}`}
        className="w-full h-full"
        onClick={() => onSelect(null)}
      >
        <defs>
          <radialGradient id="node-glow-active" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(62,224,122,0.55)" />
            <stop offset="100%" stopColor="rgba(62,224,122,0)" />
          </radialGradient>
          <radialGradient id="node-glow-cyan" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,229,255,0.55)" />
            <stop offset="100%" stopColor="rgba(0,229,255,0)" />
          </radialGradient>
          <radialGradient id="node-glow-rust" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,77,26,0.55)" />
            <stop offset="100%" stopColor="rgba(255,77,26,0)" />
          </radialGradient>
        </defs>

        {/* Links */}
        {links.map((l, i) => {
          const a = nodeMap.get(l.from);
          const b = nodeMap.get(l.to);
          if (!a || !b) return null;
          const isHighlighted =
            selectedId && (selectedId === l.from || selectedId === l.to);
          return (
            <g key={`l-${i}`}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={isHighlighted ? "rgba(0,229,255,0.7)" : "rgba(0,229,255,0.18)"}
                strokeWidth={isHighlighted ? 1.6 : 1}
                strokeDasharray={isHighlighted ? "0" : "4 4"}
              />
              {/* Message pulse */}
              <motion.circle
                key={`pulse-${i}-${pulseSeed}`}
                r={2.5}
                fill="rgba(0,229,255,0.9)"
                filter="drop-shadow(0 0 4px rgba(0,229,255,0.8))"
                initial={{ cx: a.x, cy: a.y, opacity: 0 }}
                animate={{ cx: b.x, cy: b.y, opacity: [0, 1, 1, 0] }}
                transition={{
                  duration: 1.8,
                  delay: (i * 0.07) % 1.6,
                  ease: "linear",
                }}
              />
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((n) => {
          const isSelected = selectedId === n.id;
          const color = STATUS_COLOR[n.agent.status];
          const isCoord = n.agent.type === "coordinator";
          const radius = isCoord ? 18 : 12;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x},${n.y})`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(n.agent);
              }}
              className="cursor-pointer"
            >
              <circle
                r={radius + 12}
                fill={isCoord ? "url(#node-glow-rust)" : "url(#node-glow-cyan)"}
              />
              <circle
                r={radius}
                fill={isSelected ? color : "rgba(10,6,4,0.85)"}
                stroke={color}
                strokeWidth={isSelected ? 2.5 : 1.5}
                style={{
                  filter: isSelected
                    ? `drop-shadow(0 0 8px ${color})`
                    : undefined,
                  transition: "all 200ms",
                }}
              />
              {isCoord && (
                <circle
                  r={radius - 5}
                  fill="none"
                  stroke="rgba(255,77,26,0.7)"
                  strokeWidth={1}
                />
              )}
              {n.agent.status === "active" && (
                <circle
                  r={radius + 4}
                  fill="none"
                  stroke={color}
                  strokeWidth={0.8}
                  opacity={0.6}
                >
                  <animate
                    attributeName="r"
                    from={radius}
                    to={radius + 14}
                    dur="2s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    from={0.55}
                    to={0}
                    dur="2s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
              <text
                y={radius + 16}
                textAnchor="middle"
                className="fill-white/65 text-[10px] font-mono"
                style={{ userSelect: "none" }}
              >
                {n.agent.callsign}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
