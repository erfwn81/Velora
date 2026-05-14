"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  FolderPlus,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DEFAULT_PROJECT_ID,
  formatRelativeShort,
  useChatStore,
  type Conversation,
} from "@/lib/chat-store";
import { cn } from "@/lib/utils";

function ConversationRow({
  c,
  active,
  onSelect,
  onDelete,
  projectMenu,
}: {
  c: Conversation;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
  projectMenu: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const lastMessage = c.messages[c.messages.length - 1];
  const preview = lastMessage
    ? (lastMessage.role === "user" ? "You: " : "") + lastMessage.content
    : "";

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group flex items-start gap-2 rounded-lg px-2.5 py-2 cursor-pointer transition-colors",
        active
          ? "bg-[var(--primary)]/12 text-[var(--text)]"
          : "hover:bg-[var(--elevated)] text-[var(--text-dim)]"
      )}
    >
      <div className="flex-1 min-w-0">
        <div
          className={cn(
            "text-sm font-medium truncate",
            active ? "text-[var(--text)]" : "text-[var(--text)]"
          )}
        >
          {c.title}
        </div>
        {preview && (
          <div className="text-xs text-[var(--text-faint)] truncate mt-0.5">
            {preview}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-[10px] text-[var(--text-faint)] mt-0.5">
          {formatRelativeShort(c.updatedAt)}
        </span>
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            aria-label="More"
            className="opacity-0 group-hover:opacity-100 h-6 w-6 grid place-items-center rounded-md text-[var(--text-dim)] hover:bg-[var(--bg)]"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(false);
                  }}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ duration: 0.12 }}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-7 z-40 w-44 rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-lg overflow-hidden"
                >
                  {projectMenu}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onDelete();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--danger)] hover:bg-[var(--elevated)]"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function ProjectGroup({
  name,
  conversations,
  expanded,
  onToggle,
  currentId,
  onSelect,
  onDelete,
  projectMenuFor,
  trailing,
}: {
  name: string;
  conversations: Conversation[];
  expanded: boolean;
  onToggle: () => void;
  currentId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  projectMenuFor: (id: string) => React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1 px-1">
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-1 px-1 py-1 rounded-md text-xs font-medium text-[var(--text-dim)] hover:text-[var(--text)]"
        >
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
          <span className="uppercase tracking-wide">{name}</span>
          <span className="text-[var(--text-faint)] ml-1">
            {conversations.length}
          </span>
        </button>
        {trailing}
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="space-y-0.5 pl-2">
              {conversations.length === 0 && (
                <div className="px-2 py-1.5 text-xs text-[var(--text-faint)]">
                  No chats yet
                </div>
              )}
              {conversations.map((c) => (
                <ConversationRow
                  key={c.id}
                  c={c}
                  active={c.id === currentId}
                  onSelect={() => onSelect(c.id)}
                  onDelete={() => onDelete(c.id)}
                  projectMenu={projectMenuFor(c.id)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ChatListPanel() {
  const {
    projects,
    conversations,
    currentConversationId,
    newConversation,
    selectConversation,
    deleteConversation,
    newProject,
    renameProject,
    deleteProject,
    moveConversation,
  } = useChatStore();

  const [query, setQuery] = useState("");
  // Default "All" view; clicking a project filters to that one.
  const [filterProject, setFilterProject] = useState<string | "all">("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Default all projects expanded
  useEffect(() => {
    setExpanded((prev) => {
      const next = { ...prev };
      for (const p of projects) {
        if (!(p.id in next)) next[p.id] = true;
      }
      return next;
    });
  }, [projects]);

  // Make sure we always have at least one conversation to land on
  useEffect(() => {
    if (conversations.length === 0) {
      newConversation();
    } else if (!currentConversationId) {
      selectConversation(conversations[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = conversations
      .filter((c) => filterProject === "all" || c.projectId === filterProject)
      .filter((c) => {
        if (!q) return true;
        if (c.title.toLowerCase().includes(q)) return true;
        return c.messages.some((m) => m.content.toLowerCase().includes(q));
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );

    const byProject: Record<string, Conversation[]> = {};
    for (const p of projects) byProject[p.id] = [];
    for (const c of filtered) {
      if (!byProject[c.projectId]) byProject[c.projectId] = [];
      byProject[c.projectId].push(c);
    }
    return byProject;
  }, [conversations, projects, filterProject, query]);

  const projectMenuFor = (conversationId: string) => (
    <div className="border-b border-[var(--border)]">
      <div className="px-3 py-1.5 text-[10px] uppercase tracking-wide text-[var(--text-faint)]">
        Move to project
      </div>
      {projects.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            moveConversation(conversationId, p.id);
          }}
          className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--text)] hover:bg-[var(--elevated)]"
        >
          <FolderOpen className="w-3.5 h-3.5 text-[var(--text-dim)]" />
          {p.name}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col h-full border-r border-[var(--border)] bg-[var(--surface)] w-72">
      <div className="p-3 border-b border-[var(--border)] space-y-2">
        <Button
          className="w-full"
          onClick={() =>
            newConversation(
              filterProject === "all" ? DEFAULT_PROJECT_ID : filterProject
            )
          }
        >
          <Plus className="w-4 h-4" />
          New chat
        </Button>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-[var(--text-faint)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats…"
            className="pl-9 h-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => setFilterProject("all")}
            className={cn(
              "px-2 py-1 rounded-md text-xs font-medium transition-colors",
              filterProject === "all"
                ? "bg-[var(--elevated)] text-[var(--text)]"
                : "text-[var(--text-dim)] hover:text-[var(--text)]"
            )}
          >
            All chats
          </button>
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setFilterProject(p.id)}
              className={cn(
                "px-2 py-1 rounded-md text-xs font-medium transition-colors truncate max-w-[8rem]",
                filterProject === p.id
                  ? "bg-[var(--elevated)] text-[var(--text)]"
                  : "text-[var(--text-dim)] hover:text-[var(--text)]"
              )}
              title={p.name}
            >
              {p.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const name = prompt("Name for new project:");
              if (name) {
                const id = newProject(name);
                setFilterProject(id);
              }
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-[var(--text-dim)] hover:text-[var(--text)]"
            title="New project"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            New
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {projects
          .filter((p) => filterProject === "all" || p.id === filterProject)
          .map((p) => (
            <ProjectGroup
              key={p.id}
              name={p.name}
              conversations={visible[p.id] ?? []}
              expanded={expanded[p.id] ?? true}
              onToggle={() =>
                setExpanded((e) => ({ ...e, [p.id]: !(e[p.id] ?? true) }))
              }
              currentId={currentConversationId}
              onSelect={selectConversation}
              onDelete={deleteConversation}
              projectMenuFor={projectMenuFor}
              trailing={
                p.id !== DEFAULT_PROJECT_ID ? (
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const name = prompt("Rename project:", p.name);
                        if (name) renameProject(p.id, name);
                      }}
                      className="text-[10px] text-[var(--text-faint)] hover:text-[var(--text)]"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete project "${p.name}"? Chats inside will move to General.`)) {
                          if (filterProject === p.id) setFilterProject("all");
                          deleteProject(p.id);
                        }
                      }}
                      className="text-[10px] text-[var(--danger)] hover:opacity-90"
                    >
                      Delete
                    </button>
                  </div>
                ) : undefined
              }
            />
          ))}
      </div>
    </div>
  );
}
