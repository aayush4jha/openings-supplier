import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { ExternalLink, Calendar, MapPin, Building2, Clock } from "lucide-react";
import { formatINR, formatMoney, timeAgo } from "@/lib/utils";
import { SaveApplication } from "./save";

export const dynamic = "force-dynamic";

export default async function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = await db.job.findUnique({
    where: { id },
    include: { company: true, applications: true, history: { orderBy: { changedAt: "desc" }, take: 20 } },
  });
  if (!job) return notFound();
  const breakdown = job.matchBreakdown ? JSON.parse(job.matchBreakdown) as {
    skills: number; roleRelevance: number; academic: number; experience: number;
    locationVisa: number; compensation: number; total: number;
    matchingSkills: string[]; missingSkills: string[]; notes: string[];
  } : null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[12px] text-muted">
            <Building2 className="w-3.5 h-3.5" />
            {job.company.name} <span className="mx-1">·</span>
            <span className="capitalize">{job.company.tier}</span>
          </div>
          <h2 className="mt-1 text-[22px] font-semibold tracking-tight">{job.title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-[12.5px] text-muted">
            <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{job.country ?? "Location TBD"}{job.city ? ` · ${job.city}` : ""}</span>
            <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />Posted {timeAgo(job.postedAt)}</span>
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />Discovered {timeAgo(job.discoveredAt)}</span>
            {job.workMode && <span className="chip capitalize">{job.workMode}</span>}
            {job.eligibility === "confirmed" && <span className="chip-success">Confirmed 2027</span>}
            {job.eligibility === "needs_verification" && <span className="chip-warn">Verify 2027</span>}
            {job.eligibility === "not_eligible" && <span className="chip-danger">Not eligible</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SaveApplication jobId={job.id} existing={job.applications[0] ?? null} />
          <a className="btn-primary" href={job.applicationUrl} target="_blank" rel="noopener noreferrer">
            Apply <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 panel-pad">
          <h3 className="text-[13px] uppercase tracking-wider text-muted">Description</h3>
          <p className="mt-3 text-[13.5px] leading-relaxed text-text/90 whitespace-pre-wrap">
            {job.description.slice(0, 3000)}
            {job.description.length > 3000 ? "…" : ""}
          </p>
          <div className="mt-4 text-[12px] text-muted">
            Original listing: <a className="underline underline-offset-2 hover:text-text" href={job.descriptionUrl} target="_blank" rel="noopener noreferrer">{job.descriptionUrl}</a>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="panel-pad">
            <div className="stat-label">Compensation</div>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-xl font-semibold tabular-nums">{job.baseSalary ? formatMoney(job.baseSalary, job.salaryCurrency) : "Undisclosed"}</span>
              {job.salaryInrEq && <span className="text-[12px] text-muted">≈ {formatINR(job.salaryInrEq)}</span>}
            </div>
            <div className="mt-1 text-[11px] text-muted capitalize">{job.compConfidence ?? "unknown"} · extracted from description</div>
          </div>

          <div className="panel-pad">
            <div className="stat-label">Eligibility</div>
            <div className="mt-2 text-[13px]">{job.eligibilityReason ?? "—"}</div>
            <ul className="mt-3 text-[12px] text-muted space-y-1">
              <li>Graduation year detected: <b className="text-text">{job.gradYear ?? "not stated"}</b></li>
              <li>Full-time experience required: <b className="text-text">{job.requiresExp ? "yes" : "no"}</b></li>
              <li>Advanced degree required: <b className="text-text">{job.requiresAdvancedDegree ? "yes (Master's / PhD)" : "no — Bachelor's OK"}</b></li>
              <li>New-grad language: <b className="text-text">{job.isNewGrad ? "present" : "not detected"}</b></li>
            </ul>
          </div>

          {breakdown && (
            <div className="panel-pad">
              <div className="flex items-center justify-between">
                <span className="stat-label">Match score</span>
                <span className="text-xl font-semibold tabular-nums">{breakdown.total}<span className="text-muted text-[12px] font-normal">/100</span></span>
              </div>
              <div className="mt-3 space-y-1.5 text-[12px]">
                <Bar label="Skills" value={breakdown.skills} max={30} />
                <Bar label="Role relevance" value={breakdown.roleRelevance} max={20} />
                <Bar label="Academic" value={breakdown.academic} max={15} />
                <Bar label="Experience" value={breakdown.experience} max={15} />
                <Bar label="Location & visa" value={breakdown.locationVisa} max={10} />
                <Bar label="Compensation" value={breakdown.compensation} max={10} />
              </div>
              {breakdown.matchingSkills.length > 0 && (
                <div className="mt-3">
                  <div className="text-[11px] text-muted uppercase tracking-wider">Matches your skills</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {breakdown.matchingSkills.map((s) => <span key={s} className="chip-success">{s}</span>)}
                  </div>
                </div>
              )}
              {breakdown.missingSkills.length > 0 && (
                <div className="mt-3">
                  <div className="text-[11px] text-muted uppercase tracking-wider">Prep topics</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {breakdown.missingSkills.slice(0, 8).map((s) => <span key={s} className="chip">{s}</span>)}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-muted"><span>{label}</span><span className="tabular-nums text-text">{value}/{max}</span></div>
      <div className="h-1 bg-subtle rounded-full mt-1">
        <div className="h-1 bg-text/80 rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
