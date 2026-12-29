import { db } from "../src/lib/db";
import { COMPANIES } from "../src/lib/companies";

async function main() {
  // Default candidate profile.
  const skills = [
    "C++", "Python", "JavaScript", "TypeScript",
    "React", "Next.js", "Node.js", "GraphQL",
    "PostgreSQL", "MySQL", "MongoDB",
    "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow",
    "LLM", "RAG", "CNN", "RNN",
    "Docker", "Git", "SQL", "Data Structures",
  ];
  const internships = ["Wells Fargo", "Dholakia Ventures"];

  await db.profile.upsert({
    where: { id: "me" },
    update: {
      name: "Aayush Jha",
      degree: "B.Tech in Artificial Intelligence",
      university: "SVNIT Surat",
      gradYear: 2027,
      cgpa: 9.43,
      location: "India",
      email: "aayush4jha@gmail.com",
      linkedin: "https://www.linkedin.com/in/aayush4jha",
      skills: JSON.stringify(skills),
      internships: JSON.stringify(internships),
    },
    create: {
      id: "me",
      name: "Aayush Jha",
      degree: "B.Tech in Artificial Intelligence",
      university: "SVNIT Surat",
      gradYear: 2027,
      cgpa: 9.43,
      location: "India",
      email: "aayush4jha@gmail.com",
      linkedin: "https://www.linkedin.com/in/aayush4jha",
      skills: JSON.stringify(skills),
      internships: JSON.stringify(internships),
    },
  });

  for (const c of COMPANIES) {
    await db.company.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        tier: c.tier,
        priority: c.priority,
        hq: c.hq ?? null,
        careersUrl: c.careersUrl ?? null,
        sourceType: c.sourceType,
        sourceKey: c.sourceKey ?? null,
        active: c.active ?? true,
      },
      create: {
        name: c.name,
        slug: c.slug,
        tier: c.tier,
        priority: c.priority,
        hq: c.hq ?? null,
        careersUrl: c.careersUrl ?? null,
        sourceType: c.sourceType,
        sourceKey: c.sourceKey ?? null,
        active: c.active ?? true,
      },
    });
  }

  await db.setting.upsert({
    where: { key: "lastSeededAt" },
    update: { value: new Date().toISOString() },
    create: { key: "lastSeededAt", value: new Date().toISOString() },
  });

  const count = await db.company.count();
  console.log(`Seeded profile and ${count} companies.`);
}

main().then(() => process.exit(0)).catch((e) => {
  console.error(e);
  process.exit(1);
});
