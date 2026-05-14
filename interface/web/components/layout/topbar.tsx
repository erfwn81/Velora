"use client";

import { useEffect, useState } from "react";
import { LocalClock } from "@/components/ui/local-clock";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { UserMenu } from "@/components/ui/user-menu";

export function Topbar() {
  // Avoid hydration mismatch: render the empty shell on first paint.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="h-14 shrink-0 border-b border-[var(--border)] bg-[var(--surface)] flex items-center pl-14 md:pl-5 pr-5 gap-4">
      {/* Spacer so mobile-menu button doesn't overlap */}
      <div className="flex-1" />

      {mounted && (
        <>
          <LocalClock />
          <ThemeToggle />
          <UserMenu />
        </>
      )}
    </header>
  );
}
