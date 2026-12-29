import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const p = await db.profile.upsert({
    where: { id: "me" },
    update: {
      name: body.name,
      degree: body.degree,
      university: body.university,
      gradYear: body.gradYear,
      cgpa: body.cgpa,
      location: body.location,
      email: body.email,
      linkedin: body.linkedin,
      skills: JSON.stringify(body.skills ?? []),
      internships: JSON.stringify(body.internships ?? []),
    },
    create: {
      id: "me",
      name: body.name,
      degree: body.degree,
      university: body.university,
      gradYear: body.gradYear,
      cgpa: body.cgpa,
      location: body.location,
      email: body.email,
      linkedin: body.linkedin,
      skills: JSON.stringify(body.skills ?? []),
      internships: JSON.stringify(body.internships ?? []),
    },
  });
  return NextResponse.json({ ok: true, profile: p });
}
