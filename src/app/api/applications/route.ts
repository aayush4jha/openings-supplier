import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const { jobId, stage, notes, recruiter, referral } = body as {
    jobId: string; stage: string; notes?: string; recruiter?: string; referral?: string;
  };

  const existing = await db.application.findFirst({ where: { jobId } });
  const appliedAt = stage === "applied" ? new Date() : undefined;

  if (existing) {
    const app = await db.application.update({
      where: { id: existing.id },
      data: { stage, notes, recruiter, referral, appliedAt: appliedAt ?? existing.appliedAt },
    });
    return NextResponse.json({ ok: true, application: app });
  }
  const app = await db.application.create({
    data: { jobId, stage, notes, recruiter, referral, appliedAt },
  });
  return NextResponse.json({ ok: true, application: app });
}
