"use client";

import { useState } from "react";
import { Network, Share2, Star, Circle as CircleIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AGENTS, type Agent } from "@/lib/mock-data";
import { TopologyGraph, type Topology } from "./topology-graph";

const TOPOLOGIES: { key: Topology; label: string; Icon: typeof Network; desc: string }[] = [
  { key: "hierarchical", label: "Hierarchical", Icon: Network, desc: "Queen → tier-2 → workers · raft consensus" },
  { key: "mesh", label: "Mesh", Icon: Share2, desc: "Peer-to-peer · gossip / CRDT" },
  { key: "star", label: "Star", Icon: Star, desc: "Central coordinator hub" },
  { key: "ring", label: "Ring", Icon: CircleIcon, desc: "Sequential token-passing ring" },
];

export function SwarmView() {
  const [topology, setTopology] = useState<Topology>("hierarchical");
  const [selected, setSelected] = useState<Agent | null>(null);

  const liveAgents = AGENTS.filter((a) => a.status !== "stopped");

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-[var(--color-hud-cyan)]/15 bg-black/30 backdrop-blur-md px-6 py-5">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h1 className="font-display text-2xl uppercase tracking-[0.18em] text-glow-cyan text-[var(--color-hud-cyan)]">
              Swarm Topology
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">
              {liveAgents.length} live nodes · {topology} formation
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {TOPOLOGIES.map(({ key, label, Icon }) => (
              <Button
                key={key}
                variant={topology === key ? "hud" : "outline"}
                size="sm"
                onClick={() => setTopology(key)}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-4 p-6 min-h-0">
        <div className="col-span-12 lg:col-span-9 glass rounded-sm overflow-hidden relative">
          <TopologyGraph
            agents={liveAgents}
            topology={topology}
            onSelect={setSelected}
            selectedId={selected?.id ?? null}
          />
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/45 font-mono pointer-events-none">
            <span className="text-[var(--color-hud-cyan)]">
              › {TOPOLOGIES.find((t) => t.key === topology)?.desc}
            </span>
            <span>Click any node for telemetry</span>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-3 flex flex-col gap-3 min-h-0">
          <div className="glass rounded-sm p-4">
            <div className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-3">
              Consensus
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-white/55">Algorithm</span>
                <span className="text-[var(--color-hud-cyan)] font-mono">
                  {topology === "mesh" ? "gossip" : "raft"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/55">Quorum</span>
                <span className="text-white font-mono">
                  {Math.ceil(liveAgents.length / 2) + (topology === "mesh" ? -1 : 0)}/{liveAgents.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/55">Tolerance</span>
                <span className="text-[var(--color-hud-green)] font-mono">
                  f &lt; {Math.floor((liveAgents.length - 1) / 2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/55">Term</span>
                <span className="text-white/80 font-mono">#1247</span>
              </div>
            </div>
          </div>

          <div className="glass rounded-sm p-4 flex-1 overflow-y-auto min-h-0">
            <div className="text-[10px] uppercase tracking-[0.22em] text-white/40 mb-3">
              Node Detail
            </div>
            {selected ? (
              <div className="space-y-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/35">
                    {selected.id}
                  </div>
                  <h3 className="font-display text-lg text-white text-glow-cyan">
                    {selected.callsign}
                  </h3>
                  <div className="text-xs text-white/55">{selected.role}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Badge
                    variant={
                      selected.status === "active"
                        ? "green"
                        : selected.status === "error"
                        ? "red"
                        : selected.status === "spawning"
                        ? "cyan"
                        : "amber"
                    }
                  >
                    {selected.status}
                  </Badge>
                  <Badge variant="muted">{selected.type}</Badge>
                  <Badge variant="cyan">{selected.model}</Badge>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-white/45">Sector</span>
                    <span className="text-white font-mono">{selected.sector}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/45">CPU / Mem</span>
                    <span className="text-white font-mono">
                      {selected.cpu}% · {selected.memory}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/45">Trust</span>
                    <span className="text-[var(--color-hud-green)] font-mono">
                      {(selected.trust * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/45">Tasks</span>
                    <span className="text-white font-mono">
                      {selected.tasksActive} / {selected.tasksCompleted}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/5">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-white/40 mb-1">
                    Last Task
                  </div>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {selected.lastTask}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-white/40 leading-relaxed">
                Select a node to inspect telemetry. Pulses on links represent inter-agent
                messages flowing through the current topology.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
