"use client";

import { useEffect, useState } from "react";
import { Radio, Signal, Thermometer } from "lucide-react";

export function Topbar() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      const ss = String(d.getUTCSeconds()).padStart(2, "0");
      return `${hh}:${mm}:${ss} UTC`;
    };
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="h-12 shrink-0 border-b border-[var(--color-hud-cyan)]/15 bg-black/40 backdrop-blur-md flex items-center px-5 gap-6 text-[10px] uppercase tracking-[0.22em] text-white/50">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-mars-rust)] animate-pulse-dot" />
        <span className="text-[var(--color-mars-ember)]">Velora — Intelligent Agent Orchestration</span>
      </div>
      <div className="hidden md:flex items-center gap-2">
        <Thermometer className="w-3.5 h-3.5" />
        <span>-63°C</span>
      </div>
      <div className="hidden md:flex items-center gap-2">
        <Signal className="w-3.5 h-3.5 text-[var(--color-hud-cyan)]" />
        <span>DSN 14.3 Mbps</span>
      </div>
      <div className="hidden lg:flex items-center gap-2">
        <Radio className="w-3.5 h-3.5 text-[var(--color-hud-green)]" />
        <span>Relay nominal</span>
      </div>
      <div className="ml-auto font-mono text-[var(--color-hud-cyan)] text-glow-cyan tabular-nums">
        {time || "—"}
      </div>
    </header>
  );
}
