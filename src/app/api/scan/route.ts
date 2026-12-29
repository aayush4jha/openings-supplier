import { NextResponse } from "next/server";
import { scanAll, scanCompany } from "@/lib/scanner";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("company");
  try {
    if (slug) {
      const r = await scanCompany(slug);
      return NextResponse.json({ ok: true, result: r });
    }
    const results = await scanAll();
    const summary = {
      companies: results.length,
      success: results.filter((r) => r.status === "success").length,
      failed: results.filter((r) => r.status === "failed").length,
      newJobs: results.reduce((s, r) => s + r.newJobs, 0),
      updatedJobs: results.reduce((s, r) => s + r.updatedJobs, 0),
    };
    return NextResponse.json({ ok: true, summary, results });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: "POST to trigger a scan. ?company=<slug> for a single company." });
}
