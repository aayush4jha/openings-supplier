import { fetchJson, stripHtml, type RawJob, type SourceAdapter } from "./types";

interface AshbyJob {
  id: string;
  title: string;
  publishedAt?: string;
  updatedAt?: string;
  jobUrl: string;
  applyUrl?: string;
  locationName?: string;
  department?: string;
  descriptionHtml?: string;
  descriptionPlain?: string;
}

export const ashby: SourceAdapter = {
  name: "ashby",
  async fetch(slug: string): Promise<RawJob[]> {
    // Public Ashby jobs API
    const url = `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}?includeCompensation=true`;
    const data = (await fetchJson(url)) as { jobs?: AshbyJob[] };
    const jobs = data.jobs ?? [];
    return jobs.map<RawJob>((j) => ({
      externalId: j.id,
      title: j.title,
      descriptionText: (j.descriptionPlain ?? stripHtml(j.descriptionHtml ?? "")).slice(0, 12000),
      descriptionUrl: j.jobUrl,
      applicationUrl: j.applyUrl || j.jobUrl,
      location: j.locationName ?? "",
      postedAt: j.publishedAt ? new Date(j.publishedAt) : j.updatedAt ? new Date(j.updatedAt) : null,
      sourceName: "ashby",
    }));
  },
};
