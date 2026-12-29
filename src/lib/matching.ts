import type { EligibilityResult } from "./eligibility";

export interface Profile {
  skills: string[];
  gradYear: number;
  location: string;
}

export interface MatchBreakdown {
  skills: number;       // 0-30
  roleRelevance: number;// 0-20
  academic: number;     // 0-15
  experience: number;   // 0-15
  locationVisa: number; // 0-10
  compensation: number; // 0-10
  total: number;        // 0-100
  missingSkills: string[];
  matchingSkills: string[];
  notes: string[];
}

export function computeMatch(
  profile: Profile,
  title: string,
  descriptionText: string,
  assessment: EligibilityResult,
  salaryInr: number | null,
): MatchBreakdown {
  const text = (title + "\n" + descriptionText).toLowerCase();
  const matchingSkills: string[] = [];
  const missingSkills: string[] = [];
  const notes: string[] = [];

  // Normalize profile skills to an inclusive detection set.
  const skillAliases: Record<string, string[]> = {
    "c++": ["c++", "cpp"],
    python: ["python"],
    javascript: ["javascript", "js", "node.js", "typescript"],
    typescript: ["typescript"],
    react: ["react", "react.js"],
    "next.js": ["next.js", "nextjs"],
    "node.js": ["node.js", "nodejs"],
    postgresql: ["postgresql", "postgres"],
    mysql: ["mysql"],
    mongodb: ["mongodb", "mongo"],
    pytorch: ["pytorch", "torch"],
    tensorflow: ["tensorflow"],
    "machine learning": ["machine learning", "ml ", " ml,", "ml."],
    "deep learning": ["deep learning"],
    llm: ["llm", "large language model"],
    rag: ["rag ", "retrieval augmented"],
    cnn: ["cnn", "convolutional"],
    rnn: ["rnn", "recurrent"],
    docker: ["docker", "containers"],
    sql: ["sql"],
    graphql: ["graphql"],
    "data structures": ["data structures", "dsa"],
  };

  for (const s of profile.skills) {
    const key = s.toLowerCase();
    const aliases = skillAliases[key] ?? [key];
    if (aliases.some((a) => text.includes(a))) matchingSkills.push(s);
    else missingSkills.push(s);
  }

  const skillsScore = Math.min(30, Math.round((matchingSkills.length / Math.max(1, profile.skills.length)) * 30));

  // Role relevance from category.
  const roleRelevance =
    assessment.category === "swe" ? 20 :
    assessment.category === "aiml" ? 20 :
    assessment.category === "hft" ? 18 :
    assessment.category === "data" ? 16 :
    assessment.category === "infra" ? 14 : 8;

  // Academic eligibility: 2027 grad year or compatible with new-grad program.
  let academic = 0;
  if (assessment.gradYear === profile.gradYear) academic = 15;
  else if (assessment.isNewGrad) academic = 12;
  else academic = 5;

  // Experience fit: must not require experience.
  let experience = 0;
  if (!assessment.requiresExp && !assessment.isIntern) experience = 15;
  else if (!assessment.requiresExp) experience = 10;

  // Location & visa.
  let locationVisa = 5;
  if (assessment.country === "India") locationVisa = 10;
  else if (assessment.country && ["United States", "Singapore", "United Kingdom", "Germany", "Netherlands", "Canada"].includes(assessment.country)) locationVisa = 8;

  // Compensation attractiveness.
  let compensation = 3;
  if (salaryInr != null) {
    if (salaryInr >= 10_000_000) compensation = 10;         // ≥ ₹1 Cr
    else if (salaryInr >= 5_000_000) compensation = 8;      // ≥ ₹50 L
    else if (salaryInr >= 2_000_000) compensation = 6;      // ≥ ₹20 L
    else if (salaryInr >= 1_000_000) compensation = 4;      // ≥ ₹10 L
  }

  if (assessment.eligibility === "not_eligible") notes.push("Eligibility rules flagged this role as not eligible.");
  if (assessment.eligibility === "needs_verification") notes.push("Verify 2027 eligibility on the official description.");

  const total = skillsScore + roleRelevance + academic + experience + locationVisa + compensation;

  return {
    skills: skillsScore,
    roleRelevance,
    academic,
    experience,
    locationVisa,
    compensation,
    total,
    matchingSkills,
    missingSkills,
    notes,
  };
}
