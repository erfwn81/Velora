import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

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
    <html lang="en">
      <body className="min-h-screen overflow-hidden">
        <div className="flex h-screen w-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <Topbar />
            <main className="flex-1 overflow-auto scanline">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
