import { db } from "@/lib/db";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

const tierLabel: Record<string, string> = {
  maang: "MAANG", bigtech: "Big Tech", ai: "AI Lab", hft: "HFT / Quant", fintech: "Finance", indian: "Indian",
};

export default async function CompaniesPage() {
  const companies = await db.company.findMany({
    orderBy: [{ priority: "desc" }, { name: "asc" }],
    include: { _count: { select: { jobs: { where: { status: "open" } } } } },
  });

  const grouped = companies.reduce<Record<string, typeof companies>>((acc, c) => {
    (acc[c.tier] ??= []).push(c);
    return acc;
  }, {});

  const order = ["maang", "bigtech", "ai", "hft", "fintech", "indian"];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">Companies</h2>
        <p className="text-[13px] text-muted mt-1">
          {companies.length} established employers. Public ATS feeds (Greenhouse, Lever, Ashby) are scanned automatically.
          Companies on a "manual" source expose only their careers URL.
        </p>
      </div>

      {order.map((tier) => {
        const list = grouped[tier];
        if (!list?.length) return null;
        return (
          <section key={tier} className="space-y-3">
            <h3 className="text-[13px] uppercase tracking-wider text-muted font-medium">{tierLabel[tier] ?? tier}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {list.map((c) => (
                <div key={c.id} className="panel-pad">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={`/jobs?q=&tier=${c.tier}`} className="text-[14.5px] font-semibold hover:underline underline-offset-2">
                        {c.name}
                      </Link>
                      <div className="mt-0.5 text-[12px] text-muted">{c.hq ?? "—"}</div>
                    </div>
                    <span className={c.sourceType && c.sourceType !== "manual" ? "chip-accent" : "chip"}>
                      {c.sourceType && c.sourceType !== "manual" ? c.sourceType : "manual"}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[12px]">
                    <span className="text-muted">Open openings</span>
                    <span className="tabular-nums font-medium">{c._count.jobs}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[12px]">
                    <span className="text-muted">Priority</span>
                    <span className="tabular-nums">{c.priority}</span>
                  </div>
                  {c.careersUrl && (
                    <a href={c.careersUrl} target="_blank" rel="noopener noreferrer" className="mt-4 btn w-full justify-center text-[12.5px]">
                      Careers <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
