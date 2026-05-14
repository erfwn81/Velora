"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Pencil, RotateCcw, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAgents } from "@/lib/agents-store";
import type { AgentDef } from "@/lib/agents";

export function AgentCard({
  agent,
  active,
  customPrompt,
  onToggle,
  onSave,
  onReset,
  onUseInChat,
  index,
}: {
  agent: AgentDef;
  active: boolean;
  customPrompt?: string;
  onToggle: () => void;
  onSave: (prompt: string) => void;
  onReset: () => void;
  onUseInChat: () => void;
  index: number;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(customPrompt ?? agent.systemPrompt);
  const Icon = agent.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      whileHover={{ y: -2 }}
      className="card-surface p-5 flex flex-col gap-3 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-[var(--primary)]/12 text-[var(--primary)] shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-[var(--text)]">
              {agent.name}
            </h3>
            <Badge variant={active ? "success" : "muted"} className="text-[10px]">
              {active ? "Active" : "Inactive"}
            </Badge>
            {customPrompt && (
              <Badge variant="secondary" className="text-[10px]">
                Custom
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--text-dim)] leading-relaxed">
            {agent.description}
          </p>
        </div>

        {/* Toggle switch */}
        <button
          type="button"
          role="switch"
          aria-checked={active}
          aria-label={`Toggle ${agent.name}`}
          onClick={onToggle}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${
            active ? "bg-[var(--primary)]" : "bg-[var(--border)]"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
              active ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      {agent.disclaimer && (
        <div className="rounded-lg border border-[var(--warning)]/30 bg-[var(--warning)]/8 px-3 py-2 text-xs text-[var(--text-dim)]">
          {agent.disclaimer}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setDraft(customPrompt ?? agent.systemPrompt);
            setEditing((v) => !v);
          }}
        >
          <Pencil className="w-3.5 h-3.5" />
          Configure
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onUseInChat}
          disabled={!active}
          title={active ? "Use this agent in chat" : "Activate the agent first"}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Use in chat
        </Button>
      </div>

      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-2 space-y-2">
              <div className="text-xs font-medium text-[var(--text-dim)]">
                System prompt
              </div>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={8}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-mono text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--primary)] resize-y"
              />
              <div className="flex items-center justify-end gap-2">
                {customPrompt && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      onReset();
                      setDraft(agent.systemPrompt);
                      setEditing(false);
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset to default
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(false)}
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onSave(draft);
                    setEditing(false);
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                  Save
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
