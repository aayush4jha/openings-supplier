import { db } from "./db";
import { adapters } from "./sources";
import type { RawJob } from "./sources";
import { assessJob } from "./eligibility";
import { computeMatch, type Profile } from "./matching";
import { toINR } from "./utils";

interface ScanSummary {
  companyName: string;
  source: string;
  totalFetched: number;
  newJobs: number;
  updatedJobs: number;
  status: "success" | "failed" | "skipped";
  error?: string;
  durationMs: number;
}

async function getProfile(): Promise<Profile> {
  const p = await db.profile.findUnique({ where: { id: "me" } });
  if (!p) {
    return {
      skills: ["C++", "Python", "JavaScript", "React", "Next.js", "Node.js", "PostgreSQL", "MySQL", "MongoDB", "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow", "Docker", "SQL", "GraphQL", "Data Structures"],
      gradYear: 2027,
      location: "India",
    };
  }
  return {
    skills: JSON.parse(p.skills) as string[],
    gradYear: p.gradYear,
    location: p.location,
  };
}

async function processJob(
  companyId: string,
  raw: RawJob,
  profile: Profile,
): Promise<"new" | "updated" | "skipped"> {
  const assessment = assessJob(raw.title, raw.descriptionText, raw.location);

  // Hard filter: never store anything that isn't a 2027-batch / fresher / zero-exp candidate.
  // This keeps the DB and every view clean — no senior, experienced, internship,
  // or non-2027 postings ever leak through.
  if (assessment.eligibility === "not_eligible") return "skipped";

  const salaryInr = toINR(assessment.salary.base, assessment.salary.currency);
  const match = computeMatch(profile, raw.title, raw.descriptionText, assessment, salaryInr);

  const existing = await db.job.findUnique({
    where: { companyId_externalId: { companyId, externalId: raw.externalId } },
  });

  const data = {
    title: raw.title,
    category: assessment.category,
    country: assessment.country,
    city: raw.location || assessment.city,
    workMode: assessment.workMode,
    description: raw.descriptionText.slice(0, 8000),
    descriptionUrl: raw.descriptionUrl,
    applicationUrl: raw.applicationUrl,
    baseSalary: assessment.salary.base,
    totalComp: assessment.salary.total,
    salaryCurrency: assessment.salary.currency,
    salaryInrEq: salaryInr,
    compConfidence: assessment.salary.confidence,
    visaSponsor: null,
    sourceName: raw.sourceName,
    postedAt: raw.postedAt ?? null,
    deadlineAt: null,
    status: "open" as const,
    eligibility: assessment.eligibility,
    eligibilityReason: assessment.reason,
    matchScore: match.total,
    matchBreakdown: JSON.stringify(match),
    isNewGrad: assessment.isNewGrad,
    requiresExp: assessment.requiresExp,
    requiresAdvancedDegree: assessment.requiresAdvancedDegree,
    gradYear: assessment.gradYear,
    lastSeenAt: new Date(),
  };

  if (!existing) {
    await db.job.create({
      data: { ...data, companyId, externalId: raw.externalId },
    });
    return "new";
  }

  // Detect changes we care about.
  const changes: Array<{ field: string; oldValue: string | null; newValue: string | null }> = [];
  if (existing.title !== data.title) changes.push({ field: "title", oldValue: existing.title, newValue: data.title });
  if (existing.eligibility !== data.eligibility) changes.push({ field: "eligibility", oldValue: existing.eligibility, newValue: data.eligibility });
  if (existing.baseSalary !== data.baseSalary) changes.push({ field: "baseSalary", oldValue: String(existing.baseSalary ?? ""), newValue: String(data.baseSalary ?? "") });

  await db.job.update({ where: { id: existing.id }, data });
  if (changes.length) {
    await db.jobHistory.createMany({
      data: changes.map((c) => ({ jobId: existing.id, ...c })),
    });
    return "updated";
  }
  return "updated";
}

export async function scanCompany(companySlug: string): Promise<ScanSummary> {
  const start = Date.now();
  const company = await db.company.findUnique({ where: { slug: companySlug } });
  if (!company) {
    return { companyName: companySlug, source: "unknown", totalFetched: 0, newJobs: 0, updatedJobs: 0, status: "failed", error: "company not seeded", durationMs: 0 };
  }

  const run = await db.scanRun.create({
    data: { companyId: company.id, source: company.sourceType ?? "manual", status: "running" },
  });

  if (!company.sourceType || company.sourceType === "manual" || !company.sourceKey) {
    await db.scanRun.update({
      where: { id: run.id },
      data: { finishedAt: new Date(), status: "success", totalFetched: 0, newJobs: 0, updatedJobs: 0, error: "manual source — no auto feed" },
    });
    return {
      companyName: company.name,
      source: company.sourceType ?? "manual",
      totalFetched: 0, newJobs: 0, updatedJobs: 0,
      status: "skipped",
      error: "manual source — use careers URL",
      durationMs: Date.now() - start,
    };
  }

  const adapter = adapters[company.sourceType];
  if (!adapter) {
    await db.scanRun.update({ where: { id: run.id }, data: { finishedAt: new Date(), status: "failed", error: `no adapter for ${company.sourceType}` } });
    return { companyName: company.name, source: company.sourceType, totalFetched: 0, newJobs: 0, updatedJobs: 0, status: "failed", error: `no adapter`, durationMs: Date.now() - start };
  }

  const profile = await getProfile();
  try {
    const raws = await adapter.fetch(company.sourceKey);
    let newCount = 0;
    let updatedCount = 0;
    for (const raw of raws) {
      const r = await processJob(company.id, raw, profile);
      if (r === "new") newCount += 1;
      else if (r === "updated") updatedCount += 1;
    }
    await db.scanRun.update({
      where: { id: run.id },
      data: {
        finishedAt: new Date(),
        status: "success",
        totalFetched: raws.length,
        newJobs: newCount,
        updatedJobs: updatedCount,
      },
    });
    return { companyName: company.name, source: company.sourceType, totalFetched: raws.length, newJobs: newCount, updatedJobs: updatedCount, status: "success", durationMs: Date.now() - start };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await db.scanRun.update({ where: { id: run.id }, data: { finishedAt: new Date(), status: "failed", error: msg } });
    return { companyName: company.name, source: company.sourceType, totalFetched: 0, newJobs: 0, updatedJobs: 0, status: "failed", error: msg, durationMs: Date.now() - start };
  }
}

export async function scanAll(): Promise<ScanSummary[]> {
  const companies = await db.company.findMany({ where: { active: true, sourceType: { in: ["greenhouse", "lever", "ashby"] } } });
  const out: ScanSummary[] = [];
  // Light concurrency so we don't hammer boards.
  const concurrency = 3;
  for (let i = 0; i < companies.length; i += concurrency) {
    const chunk = companies.slice(i, i + concurrency);
    const results = await Promise.all(chunk.map((c) => scanCompany(c.slug)));
    out.push(...results);
  }
  return out;
}
