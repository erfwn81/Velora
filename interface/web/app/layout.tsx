import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { MotionProvider } from "@/components/providers/motion-provider";
import { StoreHydrator } from "@/components/providers/store-hydrator";

// Velora is a fully client-side app (themes, persisted stores, streaming
// chat). Disable static prerendering — it also dodges a Next 15 + React 19
// "Could not find module in Client Manifest" bundler bug we hit otherwise.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Velora — Intelligent Agent Orchestration",
  description:
    "Velora orchestrates intelligent agents — chat, organize, and run specialized assistants from one clean workspace.",
  openGraph: {
    title: "Velora — Intelligent Agent Orchestration",
    description:
      "Velora orchestrates intelligent agents — chat, organize, and run specialized assistants from one clean workspace.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          // Prevent flash of wrong theme by setting data-theme before paint
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('velora.theme');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`,
          }}
        />
      </head>
      <body className="min-h-screen overflow-hidden bg-[var(--bg)] text-[var(--text)]">
        <ThemeProvider>
          <MotionProvider>
            <StoreHydrator />
            <div className="flex h-screen w-screen">
              <Sidebar />
              <div className="flex-1 flex flex-col min-w-0">
                <Topbar />
                <main className="flex-1 overflow-auto bg-[var(--bg)]">
                  {children}
                </main>
              </div>
            </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
