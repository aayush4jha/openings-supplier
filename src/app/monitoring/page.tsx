import { db } from "@/lib/db";
import { StatCard } from "@/components/StatCard";
import { Activity, CheckCircle2, AlertTriangle, Database } from "lucide-react";
import { timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MonitoringPage() {
  const now = new Date();
  const d1 = new Date(now.getTime() - 24 * 3600 * 1000);

  const [
    lastScan, scansToday, failedToday, totalScans,
    companies, operationalCount, jobsToday, verifyCount, expiredCount, recent,
  ] = await Promise.all([
    db.scanRun.findFirst({ orderBy: { startedAt: "desc" } }),
    db.scanRun.count({ where: { startedAt: { gte: d1 } } }),
    db.scanRun.count({ where: { startedAt: { gte: d1 }, status: "failed" } }),
    db.scanRun.count(),
    db.company.count({ where: { active: true } }),
    db.company.count({ where: { active: true, sourceType: { in: ["greenhouse", "lever", "ashby"] } } }),
    db.job.count({ where: { discoveredAt: { gte: d1 } } }),
    db.job.count({ where: { eligibility: "needs_verification", status: "open" } }),
    db.job.count({ where: { status: { not: "open" } } }),
    db.scanRun.findMany({ include: { company: true }, orderBy: { startedAt: "desc" }, take: 25 }),
  ]);

  // Next scheduled IST tick (3,9,15,21).
  const istHour = (now.getUTCHours() + 5 + (now.getUTCMinutes() >= 30 ? 1 : 0)) % 24;
  const slots = [3, 9, 15, 21];
  const nextHourIst = slots.find((h) => h > istHour) ?? slots[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">Monitoring</h2>
        <p className="text-[13px] text-muted mt-1">Automation health and scan history. All scheduling is in IST.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Last scan" value={lastScan ? timeAgo(lastScan.startedAt) : "—"} hint={lastScan?.status ?? ""} icon={Activity} tone={lastScan?.status === "failed" ? "danger" : "success"} />
        <StatCard label="Next scan" value={`${String(nextHourIst).padStart(2, "0")}:00 IST`} hint="Start `npm run cron` to run it automatically." icon={Activity} />
        <StatCard label="Scans today" value={scansToday} hint={`${failedToday} failed`} icon={CheckCircle2} />
        <StatCard label="Total scans" value={totalScans} icon={Database} />
        <StatCard label="Companies monitored" value={companies} hint={`${operationalCount} with live feeds`} />
        <StatCard label="Jobs discovered today" value={jobsToday} />
        <StatCard label="Needs verification" value={verifyCount} tone="warn" icon={AlertTriangle} />
        <StatCard label="Closed / expired" value={expiredCount} />
      </div>

      <section className="panel overflow-hidden">
        <div className="px-5 py-3 border-b border-border text-[13px] font-medium">Recent scan history</div>
        <table className="w-full">
          <thead className="bg-subtle/60">
            <tr>
              <th className="table-head">When</th>
              <th className="table-head">Company</th>
              <th className="table-head">Source</th>
              <th className="table-head">Status</th>
              <th className="table-head">Fetched</th>
              <th className="table-head">New</th>
              <th className="table-head">Updated</th>
              <th className="table-head">Error</th>
            </tr>
          </thead>
          <tbody>
            {recent.length === 0 && (
              <tr><td colSpan={8} className="p-10 text-center text-sm text-muted">No scans yet. Click Run scan at the top.</td></tr>
            )}
            {recent.map((r) => (
              <tr key={r.id} className="table-row">
                <td className="table-cell text-muted text-[12px] whitespace-nowrap">{timeAgo(r.startedAt)}</td>
                <td className="table-cell">{r.company?.name ?? "—"}</td>
                <td className="table-cell"><span className="chip">{r.source}</span></td>
                <td className="table-cell">
                  {r.status === "success" ? <span className="chip-success">success</span>
                    : r.status === "failed" ? <span className="chip-danger">failed</span>
                    : <span className="chip-warn">running</span>}
                </td>
                <td className="table-cell tabular-nums">{r.totalFetched}</td>
                <td className="table-cell tabular-nums">{r.newJobs}</td>
                <td className="table-cell tabular-nums">{r.updatedJobs}</td>
                <td className="table-cell text-[12px] text-muted max-w-[260px] truncate">{r.error ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
