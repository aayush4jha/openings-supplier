"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Briefcase, Building2, LineChart, ListChecks,
  Activity, UserRound, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/salary", label: "Salary", icon: LineChart },
  { href: "/applications", label: "Applications", icon: ListChecks },
  { href: "/monitoring", label: "Monitoring", icon: Activity },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-[232px] shrink-0 border-r border-border bg-panel/50 flex flex-col">
      <div className="h-14 px-4 flex items-center gap-2 border-b border-border">
        <div className="w-7 h-7 rounded-md bg-text text-bg flex items-center justify-center">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="leading-tight">
          <div className="text-[13.5px] font-semibold">Openings</div>
          <div className="text-[10px] text-muted tracking-wider uppercase">2027 intelligence</div>
        </div>
      </div>
      <nav className="flex-1 p-2.5 space-y-0.5">
        {nav.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn(active ? "nav-link-active" : "nav-link")}>
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-border">
        <div className="text-[11px] text-muted leading-relaxed">
          Automated scans every 6 hours.<br />
          IST schedule · zero manual refresh.
        </div>
      </div>
    </aside>
  );
}
