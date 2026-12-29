import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { formatINR, formatMoney, timeAgo } from "@/lib/utils";

export interface JobRow {
  id: string;
  title: string;
  company: { name: string; tier: string };
  country: string | null;
  city: string | null;
  category: string;
  baseSalary: number | null;
  salaryCurrency: string | null;
  salaryInrEq: number | null;
  compConfidence: string | null;
  matchScore: number | null;
  eligibility: string;
  gradYear: number | null;
  postedAt: Date | string | null;
  discoveredAt: Date | string | null;
  applicationUrl: string;
  status: string;
}

const categoryLabel: Record<string, string> = {
  swe: "SWE", aiml: "AI/ML", hft: "HFT", data: "Data", infra: "Infra", other: "Other",
};

function eligibilityChip(e: string) {
  if (e === "confirmed") return <span className="chip-success">Confirmed</span>;
  if (e === "needs_verification") return <span className="chip-warn">Verify</span>;
  return <span className="chip-danger">Not eligible</span>;
}

function tierChip(t: string) {
  const map: Record<string, string> = { maang: "MAANG", hft: "HFT", ai: "AI Lab", bigtech: "Big Tech", fintech: "Finance", indian: "India" };
  return <span className="chip">{map[t] ?? t}</span>;
}

function matchDot(score: number | null) {
  if (score == null) return <span className="text-muted">—</span>;
  const color = score >= 80 ? "bg-success" : score >= 60 ? "bg-accent" : score >= 40 ? "bg-warn" : "bg-danger";
  return (
    <div className="flex items-center gap-2">
      <div className={`w-1.5 h-1.5 rounded-full ${color}`} />
      <span className="tabular-nums text-[13px] font-medium">{score}</span>
    </div>
  );
}

export function JobTable({ rows, empty }: { rows: JobRow[]; empty?: React.ReactNode }) {
  if (rows.length === 0) {
    return (
      <div className="panel p-10 text-center text-sm text-muted">
        {empty ?? "No jobs match these filters yet. Run a scan to populate the feed."}
      </div>
    );
  }

  return (
    <div className="panel overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px]">
          <thead className="bg-subtle/60">
            <tr>
              <th className="table-head">Company</th>
              <th className="table-head">Role</th>
              <th className="table-head">Location</th>
              <th className="table-head">Category</th>
              <th className="table-head">Base</th>
              <th className="table-head">INR eq</th>
              <th className="table-head">Match</th>
              <th className="table-head">Eligibility</th>
              <th className="table-head">Found</th>
              <th className="table-head text-right">Apply</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((j) => (
              <tr key={j.id} className="table-row hover:bg-subtle/40">
                <td className="table-cell">
                  <div className="flex items-center gap-2">
                    <div className="font-medium">{j.company.name}</div>
                    {tierChip(j.company.tier)}
                  </div>
                </td>
                <td className="table-cell max-w-[320px]">
                  <Link href={`/jobs/${j.id}`} className="font-medium hover:underline underline-offset-2 line-clamp-1">
                    {j.title}
                  </Link>
                </td>
                <td className="table-cell text-muted text-[13px]">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {j.country ? j.country : <span className="text-muted/70">—</span>}
                  </div>
                  {j.city && <div className="text-[11px] text-muted/70 pl-4 truncate max-w-[160px]">{j.city}</div>}
                </td>
                <td className="table-cell"><span className="chip">{categoryLabel[j.category] ?? j.category}</span></td>
                <td className="table-cell tabular-nums text-[13px]">
                  {j.baseSalary ? formatMoney(j.baseSalary, j.salaryCurrency) : <span className="text-muted/70">undisclosed</span>}
                </td>
                <td className="table-cell tabular-nums text-[13px]">{formatINR(j.salaryInrEq)}</td>
                <td className="table-cell">{matchDot(j.matchScore)}</td>
                <td className="table-cell">{eligibilityChip(j.eligibility)}</td>
                <td className="table-cell text-[12px] text-muted whitespace-nowrap">{timeAgo(j.discoveredAt)}</td>
                <td className="table-cell text-right">
                  <a href={j.applicationUrl} target="_blank" rel="noopener noreferrer" className="btn h-7 px-2 text-[12px]">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
