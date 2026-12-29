// Approved employers. Every entry must be an established company.
// sourceType "greenhouse" | "lever" | "ashby" uses public job board APIs.
// sourceKey is the board/company slug.

export type SourceType = "greenhouse" | "lever" | "ashby" | "manual";
export type Tier = "maang" | "bigtech" | "hft" | "ai" | "fintech" | "indian";

export interface CompanySeed {
  name: string;
  slug: string;
  tier: Tier;
  priority: number;
  industry?: string;
  hq?: string;
  careersUrl?: string;
  sourceType: SourceType;
  sourceKey?: string;
  active?: boolean;
  notes?: string;
}

// Only confirmed-live public boards are listed. Workday/custom portals are
// marked "manual" (interface present but not auto-scanned) so we never claim
// integration we don't have.
export const COMPANIES: CompanySeed[] = [
  // Priority 1: MAANG & Big Tech
  { name: "Google", slug: "google", tier: "maang", priority: 100, hq: "Mountain View, US", careersUrl: "https://careers.google.com/jobs/results/", sourceType: "manual" },
  { name: "Microsoft", slug: "microsoft", tier: "maang", priority: 100, hq: "Redmond, US", careersUrl: "https://careers.microsoft.com/", sourceType: "manual" },
  { name: "Amazon", slug: "amazon", tier: "maang", priority: 100, hq: "Seattle, US", careersUrl: "https://www.amazon.jobs/", sourceType: "manual" },
  { name: "Apple", slug: "apple", tier: "maang", priority: 100, hq: "Cupertino, US", careersUrl: "https://jobs.apple.com/", sourceType: "manual" },
  { name: "Meta", slug: "meta", tier: "maang", priority: 100, hq: "Menlo Park, US", careersUrl: "https://www.metacareers.com/", sourceType: "manual" },
  { name: "Netflix", slug: "netflix", tier: "maang", priority: 95, hq: "Los Gatos, US", careersUrl: "https://jobs.netflix.com/", sourceType: "manual" },
  { name: "NVIDIA", slug: "nvidia", tier: "maang", priority: 100, hq: "Santa Clara, US", careersUrl: "https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite", sourceType: "manual" },

  // Priority 2: Global product/tech MNCs with public boards
  { name: "Airbnb", slug: "airbnb", tier: "bigtech", priority: 90, hq: "San Francisco, US", careersUrl: "https://careers.airbnb.com/", sourceType: "greenhouse", sourceKey: "airbnb" },
  { name: "Stripe", slug: "stripe", tier: "bigtech", priority: 95, hq: "San Francisco, US", careersUrl: "https://stripe.com/jobs", sourceType: "greenhouse", sourceKey: "stripe" },
  { name: "Snowflake", slug: "snowflake", tier: "bigtech", priority: 90, hq: "Bozeman, US", careersUrl: "https://careers.snowflake.com/", sourceType: "manual" },
  { name: "Databricks", slug: "databricks", tier: "bigtech", priority: 95, hq: "San Francisco, US", careersUrl: "https://www.databricks.com/company/careers", sourceType: "greenhouse", sourceKey: "databricks" },
  { name: "Palantir", slug: "palantir", tier: "bigtech", priority: 90, hq: "Denver, US", careersUrl: "https://jobs.lever.co/palantir", sourceType: "lever", sourceKey: "palantir" },
  { name: "Cloudflare", slug: "cloudflare", tier: "bigtech", priority: 85, hq: "San Francisco, US", careersUrl: "https://www.cloudflare.com/careers/", sourceType: "greenhouse", sourceKey: "cloudflare" },
  { name: "Atlassian", slug: "atlassian", tier: "bigtech", priority: 80, hq: "Sydney, AU", careersUrl: "https://www.atlassian.com/company/careers", sourceType: "manual" },
  { name: "ServiceNow", slug: "servicenow", tier: "bigtech", priority: 80, hq: "Santa Clara, US", careersUrl: "https://careers.servicenow.com/", sourceType: "manual" },
  { name: "Adobe", slug: "adobe", tier: "bigtech", priority: 85, hq: "San Jose, US", careersUrl: "https://careers.adobe.com/", sourceType: "manual" },
  { name: "Salesforce", slug: "salesforce", tier: "bigtech", priority: 85, hq: "San Francisco, US", careersUrl: "https://careers.salesforce.com/", sourceType: "manual" },
  { name: "Oracle", slug: "oracle", tier: "bigtech", priority: 70, hq: "Austin, US", careersUrl: "https://careers.oracle.com/", sourceType: "manual" },
  { name: "Qualcomm", slug: "qualcomm", tier: "bigtech", priority: 75, hq: "San Diego, US", careersUrl: "https://careers.qualcomm.com/", sourceType: "manual" },
  { name: "Cisco", slug: "cisco", tier: "bigtech", priority: 75, hq: "San Jose, US", careersUrl: "https://jobs.cisco.com/", sourceType: "manual" },
  { name: "IBM", slug: "ibm", tier: "bigtech", priority: 70, hq: "Armonk, US", careersUrl: "https://careers.ibm.com/", sourceType: "manual" },
  { name: "Intel", slug: "intel", tier: "bigtech", priority: 75, hq: "Santa Clara, US", careersUrl: "https://jobs.intel.com/", sourceType: "manual" },
  { name: "AMD", slug: "amd", tier: "bigtech", priority: 80, hq: "Santa Clara, US", careersUrl: "https://careers.amd.com/", sourceType: "manual" },
  { name: "Samsung Electronics", slug: "samsung", tier: "bigtech", priority: 75, hq: "Suwon, KR", careersUrl: "https://www.samsung.com/global/business/semiconductor/careers/", sourceType: "manual" },
  { name: "Intuit", slug: "intuit", tier: "bigtech", priority: 75, hq: "Mountain View, US", careersUrl: "https://www.intuit.com/careers/", sourceType: "manual" },
  { name: "PayPal", slug: "paypal", tier: "fintech", priority: 75, hq: "San Jose, US", careersUrl: "https://careers.pypl.com/", sourceType: "manual" },
  { name: "Bloomberg", slug: "bloomberg", tier: "fintech", priority: 90, hq: "New York, US", careersUrl: "https://careers.bloomberg.com/", sourceType: "manual" },
  { name: "LinkedIn", slug: "linkedin", tier: "bigtech", priority: 85, hq: "Sunnyvale, US", careersUrl: "https://careers.linkedin.com/", sourceType: "manual" },
  { name: "Uber", slug: "uber", tier: "bigtech", priority: 85, hq: "San Francisco, US", careersUrl: "https://www.uber.com/us/en/careers/", sourceType: "manual" },

  // Priority 3: AI Labs
  { name: "OpenAI", slug: "openai", tier: "ai", priority: 100, hq: "San Francisco, US", careersUrl: "https://openai.com/careers", sourceType: "ashby", sourceKey: "openai" },
  { name: "Anthropic", slug: "anthropic", tier: "ai", priority: 100, hq: "San Francisco, US", careersUrl: "https://www.anthropic.com/careers", sourceType: "greenhouse", sourceKey: "anthropic" },
  { name: "xAI", slug: "xai", tier: "ai", priority: 90, hq: "San Francisco, US", careersUrl: "https://x.ai/careers", sourceType: "manual" },
  { name: "Mistral AI", slug: "mistral", tier: "ai", priority: 85, hq: "Paris, FR", careersUrl: "https://jobs.ashbyhq.com/mistralai", sourceType: "ashby", sourceKey: "mistralai" },
  { name: "Cohere", slug: "cohere", tier: "ai", priority: 85, hq: "Toronto, CA", careersUrl: "https://cohere.com/careers", sourceType: "ashby", sourceKey: "cohere" },
  { name: "Google DeepMind", slug: "deepmind", tier: "ai", priority: 100, hq: "London, UK", careersUrl: "https://deepmind.google/about/careers/", sourceType: "manual" },

  // Priority 4: HFT / Quant
  { name: "Jane Street", slug: "jane-street", tier: "hft", priority: 100, hq: "New York, US", careersUrl: "https://www.janestreet.com/join-jane-street/", sourceType: "manual" },
  { name: "Citadel", slug: "citadel", tier: "hft", priority: 100, hq: "Miami, US", careersUrl: "https://www.citadel.com/careers/", sourceType: "manual" },
  { name: "Citadel Securities", slug: "citadel-securities", tier: "hft", priority: 100, hq: "Miami, US", careersUrl: "https://www.citadelsecurities.com/careers/", sourceType: "manual" },
  { name: "Hudson River Trading", slug: "hrt", priority: 100, tier: "hft", hq: "New York, US", careersUrl: "https://www.hudsonrivertrading.com/careers/", sourceType: "manual" },
  { name: "Two Sigma", slug: "two-sigma", tier: "hft", priority: 95, hq: "New York, US", careersUrl: "https://careers.twosigma.com/", sourceType: "manual" },
  { name: "D. E. Shaw", slug: "de-shaw", tier: "hft", priority: 95, hq: "New York, US", careersUrl: "https://www.deshaw.com/careers", sourceType: "manual" },
  { name: "Tower Research Capital", slug: "tower", tier: "hft", priority: 90, hq: "New York, US", careersUrl: "https://www.tower-research.com/careers/", sourceType: "manual" },
  { name: "Optiver", slug: "optiver", tier: "hft", priority: 95, hq: "Amsterdam, NL", careersUrl: "https://optiver.com/working-at-optiver/career-opportunities/", sourceType: "manual" },
  { name: "IMC Trading", slug: "imc", tier: "hft", priority: 90, hq: "Amsterdam, NL", careersUrl: "https://www.imc.com/eu/careers/", sourceType: "manual" },
  { name: "SIG (Susquehanna)", slug: "sig", tier: "hft", priority: 90, hq: "Bala Cynwyd, US", careersUrl: "https://careers.sig.com/", sourceType: "manual" },
  { name: "Jump Trading", slug: "jump", tier: "hft", priority: 95, hq: "Chicago, US", careersUrl: "https://www.jumptrading.com/careers/", sourceType: "manual" },
  { name: "Millennium", slug: "millennium", tier: "hft", priority: 90, hq: "New York, US", careersUrl: "https://www.mlp.com/careers/", sourceType: "manual" },
  { name: "DRW", slug: "drw", tier: "hft", priority: 85, hq: "Chicago, US", careersUrl: "https://drw.com/work-at-drw", sourceType: "greenhouse", sourceKey: "drweng" },
  { name: "Akuna Capital", slug: "akuna", tier: "hft", priority: 85, hq: "Chicago, US", careersUrl: "https://akunacapital.com/careers", sourceType: "manual" },
  { name: "Flow Traders", slug: "flow-traders", tier: "hft", priority: 80, hq: "Amsterdam, NL", careersUrl: "https://www.flowtraders.com/careers", sourceType: "manual" },
  { name: "XTX Markets", slug: "xtx", tier: "hft", priority: 95, hq: "London, UK", careersUrl: "https://www.xtxmarkets.com/careers", sourceType: "manual" },
  { name: "Point72", slug: "point72", tier: "hft", priority: 85, hq: "Stamford, US", careersUrl: "https://careers.point72.com/", sourceType: "manual" },
  { name: "G-Research", slug: "g-research", tier: "hft", priority: 90, hq: "London, UK", careersUrl: "https://www.gresearch.com/careers/", sourceType: "manual" },

  // Financial institutions
  { name: "Goldman Sachs", slug: "goldman", tier: "fintech", priority: 90, hq: "New York, US", careersUrl: "https://www.goldmansachs.com/careers/", sourceType: "manual" },
  { name: "JPMorgan Chase", slug: "jpmc", tier: "fintech", priority: 85, hq: "New York, US", careersUrl: "https://careers.jpmorgan.com/", sourceType: "manual" },
  { name: "Morgan Stanley", slug: "morgan-stanley", tier: "fintech", priority: 85, hq: "New York, US", careersUrl: "https://www.morganstanley.com/people-opportunities/students-graduates", sourceType: "manual" },
  { name: "Visa", slug: "visa", tier: "fintech", priority: 80, hq: "San Francisco, US", careersUrl: "https://corporate.visa.com/en/careers.html", sourceType: "manual" },
  { name: "Mastercard", slug: "mastercard", tier: "fintech", priority: 80, hq: "Purchase, US", careersUrl: "https://careers.mastercard.com/", sourceType: "manual" },
  { name: "American Express", slug: "amex", tier: "fintech", priority: 75, hq: "New York, US", careersUrl: "https://aexp.eightfold.ai/careers", sourceType: "manual" },

  // Priority 5: Indian established companies
  { name: "Flipkart", slug: "flipkart", tier: "indian", priority: 85, hq: "Bengaluru, IN", careersUrl: "https://www.flipkartcareers.com/", sourceType: "manual" },
  { name: "PhonePe", slug: "phonepe", tier: "indian", priority: 85, hq: "Bengaluru, IN", careersUrl: "https://www.phonepe.com/careers/", sourceType: "manual" },
];

export function getCompanyBySlug(slug: string) {
  return COMPANIES.find((c) => c.slug === slug);
}
