import { db } from "@/lib/db";
import { SalaryCharts } from "./charts";
import { formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SalaryPage() {
  const jobs = await db.job.findMany({
    where: {
      status: "open",
      salaryInrEq: { not: null },
      eligibility: { in: ["confirmed", "needs_verification"] },
    },
    include: { company: true },
    orderBy: { salaryInrEq: "desc" },
    take: 500,
  });

  // Aggregate by company.
  const byCompany = new Map<string, { name: string; count: number; max: number; avg: number; sum: number }>();
  const byCountry = new Map<string, { count: number; sum: number }>();
  const byCategory = new Map<string, { count: number; sum: number }>();

  for (const j of jobs) {
    const v = j.salaryInrEq ?? 0;
    const bc = byCompany.get(j.company.name) ?? { name: j.company.name, count: 0, max: 0, avg: 0, sum: 0 };
    bc.count += 1; bc.sum += v; bc.max = Math.max(bc.max, v); bc.avg = Math.round(bc.sum / bc.count);
    byCompany.set(j.company.name, bc);

    const country = j.country ?? "Unknown";
    const cc = byCountry.get(country) ?? { count: 0, sum: 0 };
    cc.count += 1; cc.sum += v; byCountry.set(country, cc);

    const cat = j.category;
    const kat = byCategory.get(cat) ?? { count: 0, sum: 0 };
    kat.count += 1; kat.sum += v; byCategory.set(cat, kat);
  }

  const companyRows = Array.from(byCompany.values()).sort((a, b) => b.max - a.max).slice(0, 15);
  const countryRows = Array.from(byCountry.entries()).map(([k, v]) => ({ country: k, avg: Math.round(v.sum / Math.max(1, v.count)), count: v.count })).sort((a, b) => b.avg - a.avg);
  const categoryRows = Array.from(byCategory.entries()).map(([k, v]) => ({ category: k.toUpperCase(), avg: Math.round(v.sum / Math.max(1, v.count)), count: v.count }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">Salary explorer</h2>
        <p className="text-[13px] text-muted mt-1">
          Compensation extracted from live job descriptions. INR equivalents use static FX rates — informational only.
        </p>
      </div>

      {jobs.length === 0 ? (
        <div className="panel p-10 text-center text-sm text-muted">
          No jobs with disclosed compensation yet. Run a scan to populate this view.
        </div>
      ) : (
        <>
          <SalaryCharts companyRows={companyRows} countryRows={countryRows} categoryRows={categoryRows} />

          <section className="panel overflow-hidden">
            <div className="px-5 py-3 border-b border-border text-[13px] font-medium">Top 25 highest-paying openings</div>
            <table className="w-full">
              <thead className="bg-subtle/60">
                <tr>
                  <th className="table-head">#</th>
                  <th className="table-head">Company</th>
                  <th className="table-head">Role</th>
                  <th className="table-head">Country</th>
                  <th className="table-head text-right">INR equivalent</th>
                </tr>
              </thead>
              <tbody>
                {jobs.slice(0, 25).map((j, i) => (
                  <tr key={j.id} className="table-row">
                    <td className="table-cell text-muted tabular-nums">{i + 1}</td>
                    <td className="table-cell font-medium">{j.company.name}</td>
                    <td className="table-cell">{j.title}</td>
                    <td className="table-cell text-muted">{j.country ?? "—"}</td>
                    <td className="table-cell text-right tabular-nums font-medium">{formatINR(j.salaryInrEq)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
