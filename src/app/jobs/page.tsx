import { db } from "@/lib/db";
import { JobTable } from "@/components/JobTable";
import { Filters } from "./filters";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

interface Search {
  q?: string;
  tier?: string;
  category?: string;
  country?: string;
  eligibility?: string;
  sort?: string;
  minMatch?: string;
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  // Default: only 2027 confirmed + needs-verification. Never surface not-eligible roles.
  const where: Prisma.JobWhereInput = {
    status: "open",
    eligibility: sp.eligibility ? sp.eligibility : { in: ["confirmed", "needs_verification"] },
  };

  if (sp.q) where.title = { contains: sp.q };
  if (sp.tier) where.company = { tier: sp.tier };
  if (sp.category) where.category = sp.category;
  if (sp.country) where.country = sp.country;
  if (sp.minMatch) where.matchScore = { gte: parseInt(sp.minMatch, 10) };

  const sort = sp.sort ?? "newest";
  const orderBy: Prisma.JobOrderByWithRelationInput =
    sort === "salary" ? { salaryInrEq: "desc" } :
    sort === "match" ? { matchScore: "desc" } :
    sort === "base" ? { baseSalary: "desc" } :
    { discoveredAt: "desc" };

  const [jobs, countriesRaw, total] = await Promise.all([
    db.job.findMany({ where, include: { company: true }, orderBy, take: 200 }),
    db.job.findMany({ where: { country: { not: null } }, select: { country: true }, distinct: ["country"] }),
    db.job.count({ where }),
  ]);
  const countries = countriesRaw.map((c) => c.country!).filter(Boolean).sort();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">Jobs</h2>
        <p className="text-[13px] text-muted mt-1">{total.toLocaleString()} total openings · filtered to open status.</p>
      </div>

      <Filters countries={countries} initial={sp} />

      <JobTable
        rows={jobs.map((j) => ({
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
        }))}
      />
    </div>
  );
}
