"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/lib/auth-store";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "U";
}

export function UserMenu() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center gap-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm text-[var(--text)] hover:bg-[var(--elevated)] transition-colors"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-fg)] text-sm font-medium hover:opacity-90 transition-opacity"
        aria-label="User menu"
      >
        {initials(user.name)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg overflow-hidden"
          >
            <div className="px-3 py-2.5 border-b border-[var(--border)]">
              <div className="text-sm font-medium text-[var(--text)] truncate">
                {user.name}
              </div>
              <div className="text-xs text-[var(--text-dim)] truncate">
                {user.email}
              </div>
            </div>
            <Link
              href="/settings"
              className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--text)] hover:bg-[var(--elevated)]"
              onClick={() => setOpen(false)}
            >
              <UserIcon className="w-4 h-4" />
              Profile
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                setOpen(false);
                router.push("/login");
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--danger)] hover:bg-[var(--elevated)]"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
