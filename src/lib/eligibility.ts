// Deterministic eligibility & extraction from raw job description text.
// All regex matching is case-insensitive. Rules are conservative: when the
// description is ambiguous we classify as needs_verification, never confirmed.

export type Eligibility = "confirmed" | "needs_verification" | "not_eligible";

export interface EligibilityResult {
  eligibility: Eligibility;
  reason: string;
  category: "swe" | "aiml" | "hft" | "data" | "infra" | "other";
  isNewGrad: boolean;
  requiresExp: boolean;
  requiresAdvancedDegree: boolean;
  gradYear: number | null;
  country: string | null;
  city: string | null;
  workMode: "remote" | "hybrid" | "onsite" | null;
  isFullTime: boolean;
  isIntern: boolean;
  salary: {
    base: number | null;
    total: number | null;
    currency: string | null;
    confidence: "verified" | "estimated" | "undisclosed";
  };
}

const NEW_GRAD_PATTERNS = [
  /\bnew\s+grad(uate)?s?\b/i,
  /\buniversity\s+grad(uate)?s?\b/i,
  /\bcampus\s+hiring?\b/i,
  /\bentry[-\s]?level\b/i,
  /\brecent\s+grad(uate)?s?\b/i,
  /\bgraduate\s+program(me)?\b/i,
  /\bearly\s+career\b/i,
  /\bgraduating\s+in\s+20(2[567])\b/i,
  /\b(class|batch)\s+of\s+20(2[567])\b/i,
  /\b2027\s+grad(uate)?s?\b/i,
  /\bsoftware\s+engineer\s+(i|1|one)\b/i,
  /\bsde\s*(i|1|one)\b/i,
  /\bapprentice(ship)?\b/i,
];

const INTERN_PATTERNS = [
  /\bintern(ship)?\b/i,
  /\bsummer\s+intern/i,
  /\bco[-\s]?op\b/i,
  /\bworking\s+student\b/i,
];

const EXP_REQ_PATTERNS = [
  /\b(\d+)\+?\s*(-\s*\d+\s*)?years?\s+of\s+(professional\s+)?(full[-\s]?time\s+)?(software\s+|engineering\s+|industry\s+)?experience\b/i,
  /\b(minimum|at\s+least)\s+(\d+)\s+years?/i,
  /\bsenior\b|\bstaff\b|\bprincipal\b|\blead\b/i,
];

const GRAD_YEAR_RE = /\b(?:graduating|graduate|grad(?:uation)?|complete|class\s+of|batch\s+of)\D{0,30}?(20\d{2})\b/gi;
const EXPLICIT_YEAR_RE = /\b20(2[4-9])\b/g;

const CATEGORY_MAP: Array<{ key: EligibilityResult["category"]; patterns: RegExp[] }> = [
  { key: "hft", patterns: [/\b(quant|trading|low[-\s]?latency|market\s+maker|hft|systematic)\b/i] },
  { key: "aiml", patterns: [/\b(machine\s+learning|ml\b|ai\b|a\.i\.|deep\s+learning|nlp\b|llm|generative|computer\s+vision|applied\s+scientist|research\s+engineer)\b/i] },
  { key: "data", patterns: [/\b(data\s+scientist|data\s+engineer|analytics\s+engineer|data\s+analyst)\b/i] },
  { key: "infra", patterns: [/\b(platform\s+engineer|infrastructure|site\s+reliability|sre\b|devops|cloud\s+engineer|systems\s+engineer)\b/i] },
  { key: "swe", patterns: [/\b(software|backend|frontend|full[-\s]?stack|sde|developer|engineer)\b/i] },
];

const COUNTRY_MAP: Array<[RegExp, string]> = [
  [/\b(india|bengaluru|bangalore|hyderabad|pune|mumbai|gurgaon|gurugram|noida|chennai|delhi|kolkata|ahmedabad)\b/i, "India"],
  [/\b(united\s+states|usa\b|u\.s\.|us\b|san\s+francisco|new\s+york|nyc\b|seattle|austin|boston|mountain\s+view|sunnyvale|cupertino|menlo\s+park|redmond|chicago|los\s+angeles|miami)\b/i, "United States"],
  [/\bsingapore\b/i, "Singapore"],
  [/\b(united\s+kingdom|london|uk\b|england|scotland)\b/i, "United Kingdom"],
  [/\b(switzerland|zurich|geneva)\b/i, "Switzerland"],
  [/\b(germany|berlin|munich|hamburg|frankfurt)\b/i, "Germany"],
  [/\b(netherlands|amsterdam|hague|rotterdam)\b/i, "Netherlands"],
  [/\b(ireland|dublin)\b/i, "Ireland"],
  [/\b(canada|toronto|vancouver|montreal)\b/i, "Canada"],
  [/\b(australia|sydney|melbourne)\b/i, "Australia"],
  [/\b(uae|dubai|abu\s+dhabi)\b/i, "UAE"],
  [/\b(japan|tokyo|osaka)\b/i, "Japan"],
  [/\b(south\s+korea|seoul)\b/i, "South Korea"],
  [/\b(sweden|stockholm)\b/i, "Sweden"],
  [/\b(france|paris)\b/i, "France"],
  [/\b(hong\s+kong)\b/i, "Hong Kong"],
];

function detectCategory(text: string): EligibilityResult["category"] {
  for (const { key, patterns } of CATEGORY_MAP) {
    if (patterns.some((p) => p.test(text))) return key;
  }
  return "other";
}

function detectLocation(text: string): { country: string | null; city: string | null } {
  for (const [re, country] of COUNTRY_MAP) {
    const m = text.match(re);
    if (m) return { country, city: m[0] };
  }
  return { country: null, city: null };
}

function detectWorkMode(text: string): EligibilityResult["workMode"] {
  if (/\bfully\s+remote\b|\bremote[-\s]?first\b|\bwork\s+from\s+anywhere\b/i.test(text)) return "remote";
  if (/\bhybrid\b/i.test(text)) return "hybrid";
  if (/\bon[-\s]?site\b|\bin[-\s]?office\b/i.test(text)) return "onsite";
  if (/\bremote\b/i.test(text)) return "remote";
  return null;
}

function detectGradYears(text: string): number[] {
  const years: number[] = [];
  let m: RegExpExecArray | null;
  const r1 = new RegExp(GRAD_YEAR_RE.source, "gi");
  while ((m = r1.exec(text)) !== null) {
    const y = parseInt(m[1], 10);
    if (y >= 2024 && y <= 2029) years.push(y);
  }
  return Array.from(new Set(years));
}

// Salary patterns: $120,000 - $160,000 / ₹20,00,000 / INR 25 LPA / 85K - 120K USD
const SALARY_RANGE_RE =
  /(?:USD|US\$|\$|₹|INR|SGD|S\$|GBP|£|EUR|€|CAD|C\$|AUD|A\$|CHF|JPY|¥)\s*([\d,]+(?:\.\d+)?)\s*(?:k|K|lakh|LPA|L)?\s*(?:-|–|to)\s*(?:USD|US\$|\$|₹|INR|SGD|S\$|GBP|£|EUR|€|CAD|C\$|AUD|A\$|CHF|JPY|¥)?\s*([\d,]+(?:\.\d+)?)\s*(k|K|lakh|LPA|L)?/;

function parseAmount(raw: string, unit?: string): number {
  const n = parseFloat(raw.replace(/,/g, ""));
  if (!unit) return Math.round(n);
  const u = unit.toLowerCase();
  if (u === "k") return Math.round(n * 1000);
  if (u === "l" || u === "lpa" || u === "lakh") return Math.round(n * 100000);
  return Math.round(n);
}

function detectCurrency(sample: string): string {
  if (/₹|INR|LPA|lakh/i.test(sample)) return "INR";
  if (/SGD|S\$/.test(sample)) return "SGD";
  if (/£|GBP/.test(sample)) return "GBP";
  if (/€|EUR/.test(sample)) return "EUR";
  if (/CAD|C\$/.test(sample)) return "CAD";
  if (/AUD|A\$/.test(sample)) return "AUD";
  if (/CHF/.test(sample)) return "CHF";
  if (/¥|JPY/.test(sample)) return "JPY";
  return "USD";
}

function detectSalary(text: string): EligibilityResult["salary"] {
  const m = text.match(SALARY_RANGE_RE);
  if (m) {
    const [whole, lo, hi, unit] = m;
    const low = parseAmount(lo, unit);
    const high = parseAmount(hi, unit);
    const currency = detectCurrency(whole);
    // Take the midpoint as the base-salary estimate.
    const base = Math.round((low + high) / 2);
    return { base, total: null, currency, confidence: "verified" };
  }
  return { base: null, total: null, currency: null, confidence: "undisclosed" };
}

export function assessJob(title: string, descriptionText: string, locationHint = ""): EligibilityResult {
  const text = `${title}\n${descriptionText}\n${locationHint}`.toLowerCase();
  const titleLower = title.toLowerCase();

  const isIntern =
    INTERN_PATTERNS.some((p) => p.test(title)) ||
    /\b(intern|internship|co[-\s]?op|summer|working\s+student|trainee)\b/i.test(titleLower);

  const isFullTime = !isIntern;

  const isNewGrad = NEW_GRAD_PATTERNS.some((p) => p.test(text));

  // Count explicit professional experience requirements.
  let requiresExp = false;
  const expYearRe = /\b(\d+)\+?\s*(?:-\s*\d+\s*)?years?\s+of\s+(?:professional\s+|full[-\s]?time\s+|industry\s+|relevant\s+|software\s+|engineering\s+)*(?:experience|exp)\b/i;
  const expMatch = text.match(expYearRe);
  if (expMatch) {
    const yrs = parseInt(expMatch[1], 10);
    if (yrs >= 1) requiresExp = true;
  }
  // Minimum-years phrasing: "minimum of 2 years", "at least 3 years".
  const minYearRe = /\b(?:minimum|at\s+least)\s+(?:of\s+)?(\d+)\+?\s+years?\b/i;
  const minMatch = text.match(minYearRe);
  if (minMatch && parseInt(minMatch[1], 10) >= 1) requiresExp = true;

  // Senior / level markers in title → disqualify. The new-grad path below
  // cannot override this.
  const seniorTitleRe = /\b(senior|sr\.?|staff|principal|lead|director|head\s+of|manager|mgr\.?|vp|chief|architect)\b/i;
  const levelRomanRe = /\b(software\s+engineer|engineer|developer|sde|sd|scientist|researcher)\s*[,\-]?\s*(ii|iii|iv|v|2|3|4|5)\b/i;
  const levelCodeRe = /\b(l[2-9]|ic[3-9]|t[4-9]|p[3-9])\b/i; // L3+, IC3+, T4+, P3+
  const experiencedTrackRe = /\b(experienced|mid[-\s]?level|experienced\s+hire|lateral\s+hire)\b/i;

  if (seniorTitleRe.test(titleLower)) requiresExp = true;
  if (levelRomanRe.test(title)) requiresExp = true;
  if (levelCodeRe.test(title)) requiresExp = true;
  if (experiencedTrackRe.test(titleLower)) requiresExp = true;

  // Bachelor's-only policy: reject when Master's / PhD is required.
  // Keep roles where it's only "preferred" or listed as an alternative to Bachelor's.
  let requiresAdvancedDegree = false;

  // 1) Title-level markers are definitive.
  const titleAdvancedRe = /\b(ms|m\.s\.|msc|master'?s?|graduate\s+degree|phd|ph\.d|doctoral|doctorate)\b/i;
  if (titleAdvancedRe.test(title)) requiresAdvancedDegree = true;

  // 2) Description-level: require the role itself, not an aspiration.
  //    "Master's required", "must have a PhD", "PhD in X" (as a hard req).
  const hardMastersRe = /\b(master'?s?|ms|msc|graduate\s+degree|phd|ph\.d|doctoral|doctorate)\b[^.]{0,80}\b(required|is\s+required|must\s+have|mandatory|needed|minimum)\b/i;
  const hardMastersRe2 = /\b(required|must\s+have|mandatory|minimum)\b[^.]{0,30}\b(master'?s?|ms|msc|graduate\s+degree|phd|ph\.d|doctoral|doctorate)\b/i;
  if (hardMastersRe.test(descriptionText) || hardMastersRe2.test(descriptionText)) {
    requiresAdvancedDegree = true;
  }

  // 3) Explicit Bachelor's acceptance OVERRIDES advanced-degree signals from
  //    the description (common pattern: "Bachelor's degree, Master's preferred").
  const acceptsBachelorsRe = /\b(bachelor'?s?|ba\b|bs\b|b\.s\.|btech|b\.tech|be\b|b\.e\.|undergraduate)\b/i;
  const prefersAdvancedRe = /\b(master'?s?|ms|phd)\b[^.]{0,40}\b(preferred|a\s+plus|nice[-\s]to[-\s]have|bonus|preferred)\b/i;
  const bachelorsOrMastersRe = /\b(bachelor'?s?|bs|ba|btech|b\.tech)\b[^.]{0,30}\b(or|and\/or)\b[^.]{0,30}\b(master'?s?|ms|advanced\s+degree)\b/i;
  if (
    !titleAdvancedRe.test(title) &&
    (bachelorsOrMastersRe.test(descriptionText) ||
      (acceptsBachelorsRe.test(descriptionText) && prefersAdvancedRe.test(descriptionText)))
  ) {
    requiresAdvancedDegree = false;
  }

  const gradYears = detectGradYears(text);
  const gradYear = gradYears.includes(2027) ? 2027 : gradYears[0] ?? null;

  const { country, city } = detectLocation(text);
  const workMode = detectWorkMode(text);
  const category = detectCategory(titleLower + " " + text);
  const salary = detectSalary(descriptionText);

  // Decide eligibility. 2027-batch only; freshers only; zero-experience only.
  let eligibility: Eligibility;
  let reason: string;

  if (isIntern) {
    eligibility = "not_eligible";
    reason = "Internship / co-op / trainee role, not full-time graduate hiring.";
  } else if (requiresExp) {
    eligibility = "not_eligible";
    reason = "Requires prior full-time professional experience, senior title, or a numeric level ≥ II / L3.";
  } else if (requiresAdvancedDegree) {
    eligibility = "not_eligible";
    reason = "Requires a Master's / PhD; candidate is a Bachelor's (B.Tech) 2027 passout.";
  } else if (gradYears.length && !gradYears.includes(2027)) {
    eligibility = "not_eligible";
    reason = `Targets graduation year(s) ${gradYears.join(", ")}, not 2027.`;
  } else if (isNewGrad && gradYears.includes(2027)) {
    eligibility = "confirmed";
    reason = "Explicit 2027 new-grad position.";
  } else if (isNewGrad) {
    eligibility = "needs_verification";
    reason = "New-grad / fresher signal present; graduation year not explicitly stated — verify on the description.";
  } else {
    // No new-grad language anywhere → reject. The platform is 2027-only.
    eligibility = "not_eligible";
    reason = "No fresher / new-grad / 2027 language anywhere in the posting.";
  }

  return {
    eligibility,
    reason,
    category,
    isNewGrad,
    requiresExp,
    requiresAdvancedDegree,
    gradYear,
    country,
    city,
    workMode,
    isFullTime,
    isIntern,
    salary,
  };
}
