"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Database,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    title: "Specialized Agents",
    description:
      "Pick from focused assistants — coding, research, market analysis — each with a crafted system prompt.",
    Icon: Bot,
  },
  {
    title: "Organized Chats",
    description:
      "Group conversations into projects. Search across history. Pick up where you left off.",
    Icon: MessageSquare,
  },
  {
    title: "Local-First",
    description:
      "Everything runs through your local Ollama. Your chats stay on your machine.",
    Icon: Database,
  },
];

export default function HomePage() {
  return (
    <div className="relative min-h-full px-6 md:px-10 py-10 md:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--text-dim)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Welcome to Velora</span>
          </div>
          <h1 className="mt-6 text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-[var(--text)] leading-[1.05]">
            Intelligent Agent
            <br />
            <span className="text-[var(--primary)]">Orchestration.</span>
          </h1>
          <p className="mt-5 mx-auto max-w-2xl text-base md:text-lg text-[var(--text-dim)] leading-relaxed">
            A clean workspace for working with specialized AI agents.
            Chat, organize conversations into projects, and run focused
            assistants — all backed by persistent memory.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link href="/chat">
              <Button size="lg" className="group">
                Start chatting
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
            <Link href="/agents">
              <Button size="lg" variant="outline">
                Browse agents
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Features */}
        <div className="mt-16 md:mt-20 grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map(({ title, description, Icon }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.05 }}
              whileHover={{ y: -2 }}
              className="card-surface p-6 hover:shadow-md transition-shadow"
            >
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--primary)]/10 text-[var(--primary)]">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[var(--text)]">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--text-dim)] leading-relaxed">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
