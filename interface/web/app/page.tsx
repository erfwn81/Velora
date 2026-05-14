"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, Network, Database, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HudCorners } from "@/components/three/hud-corners";

const MarsGlobe = dynamic(
  () => import("@/components/three/mars-globe").then((m) => m.MarsGlobe),
  { ssr: false, loading: () => <div className="w-full h-full" /> }
);

const TELEMETRY = [
  { label: "Active Agents", value: "47", sub: "/ 60", tone: "cyan" as const, Icon: Activity },
  { label: "Swarm Nodes", value: "8", sub: "hierarchical", tone: "rust" as const, Icon: Network },
  { label: "Memory Recall", value: "12,500×", sub: "HNSW indexed", tone: "cyan" as const, Icon: Database },
  { label: "MCP Tools", value: "314", sub: "registered", tone: "rust" as const, Icon: Cpu },
];

export default function HomePage() {
  return (
    <div className="relative h-full w-full overflow-hidden hud-grid">
      <HudCorners />

      {/* 3D globe stage */}
      <div className="absolute inset-0">
        <MarsGlobe />
      </div>

      {/* Atmosphere haze overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_40%,rgba(10,6,4,0.85)_75%)]" />

      <div className="relative z-10 h-full flex flex-col">
        {/* Top status bar */}
        <div className="px-10 pt-8 flex items-start justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-3"
          >
            <Badge variant="rust">Sol 1247 · Mission Active</Badge>
            <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.3em] text-white/40">
              <span>Lat 18.65°N</span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span>Lon 226.20°E</span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span>Alt +21.2 km</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="glass px-4 py-2.5 rounded-sm text-[10px] font-mono uppercase tracking-[0.25em] text-white/60"
          >
            <div className="flex items-center gap-6">
              <span>
                Earth Comm Delay <span className="text-[var(--color-hud-cyan)]">14m 32s</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-hud-green)] animate-pulse-dot" />
                Sync OK
              </span>
            </div>
          </motion.div>
        </div>

        {/* Hero centerpiece */}
        <div className="flex-1 grid grid-cols-12 gap-6 px-10 pb-10">
          {/* Left: hero copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="col-span-12 md:col-span-5 flex flex-col justify-end gap-6"
          >
            <div>
              <h1 className="font-display text-5xl md:text-6xl xl:text-7xl font-bold tracking-tight text-white leading-[0.95]">
                Operate the
                <span className="block text-[var(--color-mars-ember)] text-glow-rust">
                  Martian
                </span>
                <span className="block text-glow-cyan text-[var(--color-hud-cyan)]">
                  Colony.
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/65">
                Ruflo Mission Control orchestrates 60+ specialized agents across the
                Tharsis sector — coordinated swarms, fault-tolerant consensus, and a
                persistent vector memory that never forgets.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/chat">
                <Button size="lg" className="group">
                  Open Comm Link
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/swarm">
                <Button size="lg" variant="hud">
                  View Swarm
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Right: telemetry stack */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="col-span-12 md:col-span-4 md:col-start-9 flex flex-col justify-end gap-3"
          >
            <div className="text-[10px] uppercase tracking-[0.3em] text-white/40 pl-1">
              Live Telemetry
            </div>
            {TELEMETRY.map(({ label, value, sub, tone, Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.5 + i * 0.08 }}
                className="glass rounded-sm px-4 py-3 flex items-center gap-4"
              >
                <Icon
                  className={
                    tone === "cyan"
                      ? "w-5 h-5 text-[var(--color-hud-cyan)]"
                      : "w-5 h-5 text-[var(--color-mars-ember)]"
                  }
                />
                <div className="flex-1">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-white/50">
                    {label}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={
                        tone === "cyan"
                          ? "text-2xl font-display font-semibold text-[var(--color-hud-cyan)] text-glow-cyan tabular-nums"
                          : "text-2xl font-display font-semibold text-[var(--color-mars-ember)] text-glow-rust tabular-nums"
                      }
                    >
                      {value}
                    </span>
                    <span className="text-[10px] text-white/40 uppercase tracking-wider">
                      {sub}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Bottom ticker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="border-t border-[var(--color-hud-cyan)]/15 bg-black/40 backdrop-blur-md px-10 py-3 flex items-center gap-8 text-[10px] uppercase tracking-[0.22em] text-white/45 font-mono overflow-hidden"
        >
          <span className="text-[var(--color-hud-cyan)]">› SYS</span>
          <span>Agent swarm at hierarchical/raft consensus</span>
          <span className="text-white/20">·</span>
          <span>HNSW index warm — 12,847 vectors</span>
          <span className="text-white/20">·</span>
          <span>Solar collectors @ 92% capacity</span>
          <span className="text-white/20">·</span>
          <span className="text-[var(--color-hud-amber)]">CAUTION:</span>
          <span>dust storm forecast in 73 hrs</span>
        </motion.div>
      </div>
    </div>
  );
}
