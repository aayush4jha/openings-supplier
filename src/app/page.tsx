import { db } from "@/lib/db";
import { StatCard } from "@/components/StatCard";
import { JobTable } from "@/components/JobTable";
import {
  Briefcase, Flame, Globe, Sparkles, TrendingUp, Clock, Building2, Cpu, Brain,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function loadDashboard() {
  const now = new Date();
  const d1 = new Date(now.getTime() - 24 * 3600 * 1000);
  const d7 = new Date(now.getTime() - 7 * 24 * 3600 * 1000);

  // Platform-wide filter: 2027 batch · freshers · zero experience only.
  const ELIGIBLE = { status: "open", eligibility: { in: ["confirmed", "needs_verification"] } } as const;

  const [
    totalEligible, newToday, new7d, maang, hft, aiml, swe,
    recent, topPaying, lastScan, companyCount,
  ] = await Promise.all([
    db.job.count({ where: { ...ELIGIBLE, eligibility: "confirmed" } }),
    db.job.count({ where: { ...ELIGIBLE, discoveredAt: { gte: d1 } } }),
    db.job.count({ where: { ...ELIGIBLE, discoveredAt: { gte: d7 } } }),
    db.job.count({ where: { ...ELIGIBLE, company: { tier: "maang" } } }),
    db.job.count({ where: { ...ELIGIBLE, OR: [{ company: { tier: "hft" } }, { category: "hft" }] } }),
    db.job.count({ where: { ...ELIGIBLE, category: "aiml" } }),
    db.job.count({ where: { ...ELIGIBLE, category: "swe" } }),
    db.job.findMany({
      where: ELIGIBLE,
      include: { company: true },
      orderBy: [{ discoveredAt: "desc" }],
      take: 15,
    }),
    db.job.findMany({
      where: { ...ELIGIBLE, salaryInrEq: { not: null } },
      include: { company: true },
      orderBy: [{ salaryInrEq: "desc" }],
      take: 10,
    }),
    db.scanRun.findFirst({ orderBy: { startedAt: "desc" } }),
    db.company.count({ where: { active: true } }),
  ]);

  return { totalEligible, newToday, new7d, maang, hft, aiml, swe, recent, topPaying, lastScan, companyCount };
}

export default async function Dashboard() {
  const d = await loadDashboard();

  const toRow = (j: Awaited<ReturnType<typeof loadDashboard>>["recent"][number]) => ({
    id: j.id,
    title: j.title,
    company: { name: j.company.name, tier: j.company.tier },
    country: j.country,
    city: j.city,
    category: j.category,
    baseSalary: j.baseSalary,
    salaryCurrency: j.salaryCurrency,
    salaryInrEq: j.salaryInrEq,
    compConfidence: j.compConfidence,
    matchScore: j.matchScore,
    eligibility: j.eligibility,
    gradYear: j.gradYear,
    postedAt: j.postedAt,
    discoveredAt: j.discoveredAt,
    applicationUrl: j.applicationUrl,
    status: j.status,
  });

  const needsFirstScan = d.lastScan == null;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-6 flex-wrap">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">Dashboard</h2>
          <p className="text-[13px] text-muted mt-1">
            Live view of every 2027 graduate opening the engine has discovered across {d.companyCount} approved employers.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-muted">
          <Clock className="w-3.5 h-3.5" />
          {d.lastScan
            ? <>Last scan {new Date(d.lastScan.startedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</>
            : <>No scan yet — click <b className="text-text">Run scan</b> above.</>
          }
        </div>
      </div>

      {needsFirstScan && (
        <div className="panel p-5 flex items-start gap-3 border-accent/30 bg-accent/5">
          <Sparkles className="w-5 h-5 text-accent mt-0.5" />
          <div className="text-[13px]">
            <div className="font-medium">First-run checklist</div>
            <div className="text-muted mt-1">
              Click <b>Run scan</b> (top right) once to populate the feed from every company configured with a public ATS (Greenhouse, Lever, Ashby).
              Scheduled scans run every 6 hours when the <code className="kbd">npm run cron</code> process is up.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Eligible jobs" value={d.totalEligible} hint="Confirmed 2027 · zero experience" icon={Briefcase} tone="success" />
        <StatCard label="New today" value={d.newToday} hint="Discovered in last 24h" icon={Flame} tone="accent" />
        <StatCard label="New in 7d" value={d.new7d} icon={TrendingUp} />
        <StatCard label="Companies tracked" value={d.companyCount} icon={Building2} />
        <StatCard label="MAANG openings" value={d.maang} icon={Sparkles} />
        <StatCard label="HFT openings" value={d.hft} icon={Cpu} />
        <StatCard label="AI/ML openings" value={d.aiml} icon={Brain} />
        <StatCard label="SWE openings" value={d.swe} icon={Globe} />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold tracking-tight">Recently discovered</h3>
          <Link href="/jobs" className="text-[12px] text-muted hover:text-text">View all →</Link>
        </div>
        <JobTable rows={d.recent.map(toRow)} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[15px] font-semibold tracking-tight">Highest-paying new openings</h3>
          <Link href="/salary" className="text-[12px] text-muted hover:text-text">Salary explorer →</Link>
        </div>
        <JobTable rows={d.topPaying.map(toRow)} empty="No openings with disclosed compensation yet." />
      </section>
    </div>
  );
}
