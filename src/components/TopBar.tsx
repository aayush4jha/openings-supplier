"use client";
import { useEffect, useState } from "react";
import { Moon, Sun, RefreshCw } from "lucide-react";

export function TopBar() {
  const [isDark, setIsDark] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [lastMsg, setLastMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  };

  const triggerScan = async () => {
    setScanning(true);
    setLastMsg(null);
    try {
      const r = await fetch("/api/scan", { method: "POST" });
      const data = await r.json();
      setLastMsg(`Scan complete · ${data.summary?.newJobs ?? 0} new, ${data.summary?.updatedJobs ?? 0} updated`);
      // Hint pages to refresh their data.
      setTimeout(() => window.location.reload(), 400);
    } catch {
      setLastMsg("Scan failed — see server logs");
    } finally {
      setScanning(false);
    }
  };

  return (
    <header className="h-14 border-b border-border bg-panel/70 backdrop-blur px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-[15px] font-medium tracking-tight">Graduate Job Intelligence</h1>
        <span className="chip-accent">Batch 2027</span>
        <span className="chip">Zero-experience</span>
      </div>
      <div className="flex items-center gap-2">
        {lastMsg && <span className="text-[12px] text-muted mr-2">{lastMsg}</span>}
        <button className="btn" onClick={triggerScan} disabled={scanning}>
          <RefreshCw className={`w-3.5 h-3.5 ${scanning ? "animate-spin" : ""}`} />
          {scanning ? "Scanning…" : "Run scan"}
        </button>
        <button className="btn" onClick={toggleTheme} aria-label="Toggle theme">
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>
    </header>
  );
}
