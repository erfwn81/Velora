import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export const metadata: Metadata = {
  title: "Ruflo — Mars Mission Control",
  description:
    "Multi-agent orchestration for the Martian colony — live agent telemetry, swarm topology, and persistent memory.",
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
