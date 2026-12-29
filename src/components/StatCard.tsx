import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label, value, hint, icon: Icon, tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: LucideIcon;
  tone?: "default" | "accent" | "success" | "warn" | "danger";
}) {
  return (
    <div className="panel-pad flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="stat-label">{label}</div>
        <div className={cn("mt-1 stat-value tabular-nums",
          tone === "accent" && "text-accent",
          tone === "success" && "text-success",
          tone === "warn" && "text-warn",
          tone === "danger" && "text-danger",
        )}>
          {value}
        </div>
        {hint && <div className="mt-1 text-[12px] text-muted">{hint}</div>}
      </div>
      {Icon && (
        <div className="w-9 h-9 rounded-lg bg-subtle flex items-center justify-center text-muted shrink-0">
          <Icon className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
