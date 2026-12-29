import { db } from "@/lib/db";
import Link from "next/link";
import { timeAgo, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

const stages = [
  "discovered", "shortlisted", "referral_requested", "applied",
  "online_assessment", "technical_interview", "hr_interview",
  "offer_received", "rejected", "withdrawn",
];

const stageLabel = (s: string) => s.replace(/_/g, " ");

export default async function ApplicationsPage() {
  const apps = await db.application.findMany({
    include: { job: { include: { company: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const counts = stages.map((s) => ({ stage: s, count: apps.filter((a) => a.stage === s).length }));
  const totalApplied = apps.filter((a) => ["applied", "online_assessment", "technical_interview", "hr_interview", "offer_received"].includes(a.stage)).length;
  const offers = apps.filter((a) => a.stage === "offer_received").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">Applications</h2>
        <p className="text-[13px] text-muted mt-1">
          Nothing is ever submitted automatically. Everything here is tracked by you, from the "Track" button on any job.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatBox label="Tracked" value={apps.length} />
        <StatBox label="In-flight" value={totalApplied} />
        <StatBox label="Offers" value={offers} tone="success" />
        <StatBox label="Rejections" value={apps.filter((a) => a.stage === "rejected").length} tone="danger" />
        <StatBox label="Pipeline health" value={`${totalApplied > 0 ? Math.round((offers / totalApplied) * 100) : 0}%`} />
      </div>

      <section className="panel overflow-hidden">
        <div className="px-5 py-3 border-b border-border text-[13px] font-medium">Pipeline</div>
        <div className="grid grid-cols-2 md:grid-cols-5">
          {counts.map((c) => (
            <div key={c.stage} className="p-4 border-r border-b border-border last:border-r-0">
              <div className="text-[11px] uppercase tracking-wider text-muted">{stageLabel(c.stage)}</div>
              <div className="mt-1 text-xl font-semibold tabular-nums">{c.count}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel overflow-hidden">
        <table className="w-full">
          <thead className="bg-subtle/60">
            <tr>
              <th className="table-head">Company</th>
              <th className="table-head">Role</th>
              <th className="table-head">Stage</th>
              <th className="table-head">Salary</th>
              <th className="table-head">Updated</th>
            </tr>
          </thead>
          <tbody>
            {apps.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-sm text-muted">
                  No applications yet. Open a <Link className="underline underline-offset-2" href="/jobs">job</Link> and click Track.
                </td>
              </tr>
            )}
            {apps.map((a) => (
              <tr key={a.id} className="table-row">
                <td className="table-cell font-medium">{a.job.company.name}</td>
                <td className="table-cell">
                  <Link href={`/jobs/${a.job.id}`} className="hover:underline underline-offset-2">{a.job.title}</Link>
                </td>
                <td className="table-cell"><span className="chip">{stageLabel(a.stage)}</span></td>
                <td className="table-cell tabular-nums">{formatINR(a.job.salaryInrEq)}</td>
                <td className="table-cell text-muted text-[12px]">{timeAgo(a.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function StatBox({ label, value, tone }: { label: string; value: number | string; tone?: "success" | "danger" }) {
  return (
    <div className="panel-pad">
      <div className="stat-label">{label}</div>
      <div className={`mt-1 stat-value tabular-nums ${tone === "success" ? "text-success" : tone === "danger" ? "text-danger" : ""}`}>{value}</div>
    </div>
  );
}
