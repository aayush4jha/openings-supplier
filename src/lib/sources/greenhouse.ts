import { fetchJson, stripHtml, type RawJob, type SourceAdapter } from "./types";

interface GHJob {
  id: number;
  internal_job_id?: number;
  title: string;
  updated_at: string;
  absolute_url: string;
  location?: { name?: string };
  content?: string; // HTML, when ?content=true
}

export const greenhouse: SourceAdapter = {
  name: "greenhouse",
  async fetch(boardSlug: string): Promise<RawJob[]> {
    const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardSlug)}/jobs?content=true`;
    const data = (await fetchJson(url)) as { jobs?: GHJob[] };
    const jobs = data.jobs ?? [];
    return jobs.map<RawJob>((j) => ({
      externalId: String(j.id),
      title: j.title,
      descriptionText: stripHtml(j.content ?? "").slice(0, 12000),
      descriptionUrl: j.absolute_url,
      applicationUrl: j.absolute_url,
      location: j.location?.name ?? "",
      postedAt: j.updated_at ? new Date(j.updated_at) : null,
      sourceName: "greenhouse",
    }));
  },
};
