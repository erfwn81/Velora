"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-store";

const PUBLIC_PATHS = ["/login", "/register"];

/**
 * Redirects unauthenticated users to /login. Public pages (/login, /register)
 * pass through. Renders nothing until the persisted auth store has hydrated,
 * so we don't flash the login page for users who are signed in.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const hasHydrated = useAuth((s) => s.hasHydrated);

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated && !isPublic) {
      router.replace("/login");
    } else if (isAuthenticated && isPublic) {
      router.replace("/chat");
    }
  }, [hasHydrated, isAuthenticated, isPublic, router]);

  if (!hasHydrated) {
    return (
      <div className="min-h-screen grid place-items-center bg-[var(--bg)]">
        <div className="h-8 w-8 rounded-full border-2 border-[var(--border)] border-t-[var(--primary)] animate-spin" />
      </div>
    );
  }

  // While the redirect effect is pending, render nothing to avoid showing
  // protected UI to unauthenticated users.
  if (!isAuthenticated && !isPublic) return null;
  if (isAuthenticated && isPublic) return null;

  return <>{children}</>;
}
