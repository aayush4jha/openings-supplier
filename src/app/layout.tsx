import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { ThemeScript } from "@/components/ThemeScript";

export const metadata: Metadata = {
  title: "Openings Supplier — 2027 Graduate Intelligence",
  description: "Automated discovery of highest-paying 2027 graduate opportunities at MAANG, Big Tech, AI labs and HFT firms.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-y-auto">
              <div className="mx-auto max-w-[1400px] px-6 py-6">{children}</div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
