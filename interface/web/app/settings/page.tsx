"use client";

import { motion } from "framer-motion";
import { useTheme } from "@/components/providers/theme-provider";
import { useAuth } from "@/lib/auth-store";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <div className="px-4 md:px-6 py-8 md:py-10">
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1 className="text-2xl font-semibold text-[var(--text)]">Settings</h1>
          <p className="mt-1 text-sm text-[var(--text-dim)]">
            Manage your preferences and account.
          </p>
        </motion.div>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="card-surface mt-6 p-5"
        >
          <h2 className="text-sm font-semibold text-[var(--text)]">Appearance</h2>
          <p className="mt-1 text-sm text-[var(--text-dim)]">
            Choose how Velora looks.
          </p>
          <div className="mt-4 inline-flex rounded-lg border border-[var(--border)] p-1 bg-[var(--bg)]">
            {(["dark", "light"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-colors ${
                  theme === t
                    ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                    : "text-[var(--text-dim)] hover:text-[var(--text)]"
                }`}
              >
                {t === "dark" ? (
                  <Moon className="w-3.5 h-3.5" />
                ) : (
                  <Sun className="w-3.5 h-3.5" />
                )}
                {t === "dark" ? "Dark" : "Light"}
              </button>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="card-surface mt-4 p-5"
        >
          <h2 className="text-sm font-semibold text-[var(--text)]">Account</h2>
          {user ? (
            <>
              <div className="mt-3 text-sm">
                <div className="text-[var(--text)]">{user.name}</div>
                <div className="text-[var(--text-dim)]">{user.email}</div>
              </div>
              <div className="mt-4">
                <Button variant="outline" size="sm" onClick={logout}>
                  Sign out
                </Button>
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm text-[var(--text-dim)]">
              You&apos;re not signed in.
            </p>
          )}
        </motion.section>
      </div>
    </div>
  );
}
