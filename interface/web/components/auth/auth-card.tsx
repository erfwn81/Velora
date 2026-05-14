"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function AuthCard({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full max-w-md", className)}
    >
      <div className="flex items-center justify-center gap-2 mb-6">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-hover)] text-white shadow-sm">
          <Sparkles className="w-4 h-4" />
        </span>
        <span className="text-lg font-semibold tracking-tight text-[var(--text)]">
          Velora
        </span>
      </div>
      <div className="card-surface px-6 py-7 sm:px-8">
        <h1 className="text-xl font-semibold text-[var(--text)]">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--text-dim)]">{subtitle}</p>
        )}
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-4 text-center text-xs text-[var(--text-faint)]">
        By continuing you agree to our terms and privacy policy.
      </p>
    </motion.div>
  );
}
