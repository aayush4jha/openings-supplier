import { db } from "@/lib/db";
import { ProfileForm } from "./form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const profile = await db.profile.findUnique({ where: { id: "me" } });
  if (!profile) {
    return <div className="panel p-6 text-sm text-muted">Profile not seeded. Run <code className="kbd">npm run db:seed</code>.</div>;
  }
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[22px] font-semibold tracking-tight">Candidate profile</h2>
        <p className="text-[13px] text-muted mt-1">
          Every scan uses this to score matches. Changes take effect on the next scan.
        </p>
      </div>
      <ProfileForm
        initial={{
          name: profile.name,
          degree: profile.degree,
          university: profile.university,
          gradYear: profile.gradYear,
          cgpa: profile.cgpa,
          location: profile.location,
          email: profile.email,
          linkedin: profile.linkedin,
          skills: JSON.parse(profile.skills) as string[],
          internships: JSON.parse(profile.internships) as string[],
        }}
      />
    </div>
  );
}
