"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Apple } from "lucide-react";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.75h3.57c2.08-1.92 3.28-4.74 3.28-8.07Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.75c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.12A6.6 6.6 0 0 1 5.48 12c0-.74.13-1.45.36-2.12V7.04H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.96l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.04l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.844l-5.36-7.014L4.6 22H1.34l8.026-9.17L1 2h7.014l4.846 6.401L18.244 2Zm-1.198 18h1.894L7.05 4H5.04l12.006 16Z" />
    </svg>
  );
}

export function SocialButtons() {
  const [toast, setToast] = useState<string | null>(null);

  const onClick = (provider: string) => {
    setToast(`${provider} sign-in is coming soon.`);
    setTimeout(() => setToast(null), 2500);
  };

  const btn =
    "flex items-center justify-center gap-2 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)] hover:bg-[var(--elevated)] transition-colors";

  return (
    <div className="space-y-2 relative">
      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={() => onClick("Google")} className={btn} aria-label="Continue with Google">
          <GoogleIcon className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Google</span>
        </button>
        <button type="button" onClick={() => onClick("Apple")} className={btn} aria-label="Continue with Apple">
          <Apple className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Apple</span>
        </button>
        <button type="button" onClick={() => onClick("X")} className={btn} aria-label="Continue with X">
          <XIcon className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">X</span>
        </button>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute -top-12 left-0 right-0 mx-auto w-fit rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-3 py-1.5 text-xs text-[var(--text)] shadow-md"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
