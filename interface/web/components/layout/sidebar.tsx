"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Boxes, Database, MessageSquare, Rocket, Network } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Mission Control", icon: Rocket },
  { href: "/chat", label: "Comm Link", icon: MessageSquare },
  { href: "/agents", label: "Agents", icon: Activity },
  { href: "/swarm", label: "Swarm Topology", icon: Network },
  { href: "/memory", label: "Memory Vault", icon: Database },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 border-r border-[var(--color-hud-cyan)]/15 bg-black/40 backdrop-blur-md flex flex-col">
      <div className="p-5 border-b border-[var(--color-hud-cyan)]/10">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 grid place-items-center rounded-full border border-[var(--color-mars-rust)]/60 bg-gradient-to-br from-[var(--color-mars-rust)]/40 to-transparent">
            <Boxes className="w-4 h-4 text-[var(--color-mars-ember)]" />
            <div className="absolute inset-0 rounded-full border border-[var(--color-hud-cyan)]/30 animate-[orbit_8s_linear_infinite]" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">Ruflo</span>
            <span className="text-sm font-semibold text-white text-glow-cyan">
              Mission Control
            </span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group flex items-center gap-3 px-3 py-2 rounded-sm text-xs uppercase tracking-[0.16em] transition-all border border-transparent",
                active
                  ? "bg-[var(--color-hud-cyan)]/10 border-[var(--color-hud-cyan)]/30 text-[var(--color-hud-cyan)] text-glow-cyan"
                  : "text-white/55 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--color-hud-cyan)] animate-pulse-dot" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--color-hud-cyan)]/10 space-y-2 text-[10px] uppercase tracking-widest text-white/40">
        <div className="flex items-center justify-between">
          <span>Sol</span>
          <span className="text-white/70 font-mono">1,247</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Link</span>
          <span className="flex items-center gap-1.5 text-[var(--color-hud-green)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-hud-green)] animate-pulse-dot" />
            Stable
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Pwr</span>
          <span className="text-white/70 font-mono">92%</span>
        </div>
      </div>
    </aside>
  );
}
