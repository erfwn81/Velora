"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

const BARE_LAYOUT_PATHS = ["/login", "/register"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBare = BARE_LAYOUT_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (isBare) {
    return (
      <main className="min-h-screen bg-[var(--bg)] flex items-center justify-center px-4 py-10">
        {children}
      </main>
    );
  }

  return (
    <div className="flex h-screen w-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-auto bg-[var(--bg)]">{children}</main>
      </div>
    </div>
  );
}
