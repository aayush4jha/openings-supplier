import { fetchJson, stripHtml, type RawJob, type SourceAdapter } from "./types";

interface LeverJob {
  id: string;
  text: string;
  createdAt: number;
  hostedUrl: string;
  applyUrl: string;
  categories?: { team?: string; location?: string; commitment?: string };
  description?: string;
  descriptionPlain?: string;
  lists?: Array<{ text?: string; content?: string }>;
  additionalPlain?: string;
}

export const lever: SourceAdapter = {
  name: "lever",
  async fetch(slug: string): Promise<RawJob[]> {
    const url = `https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`;
    const data = (await fetchJson(url)) as LeverJob[];
    return (Array.isArray(data) ? data : []).map<RawJob>((j) => {
      const desc = [
        stripHtml(j.description ?? ""),
        ...(j.lists ?? []).map((l) => `${l.text ?? ""}: ${stripHtml(l.content ?? "")}`),
        j.additionalPlain ?? "",
      ].join(" \n ");
      return {
        externalId: j.id,
        title: j.text,
        descriptionText: desc.slice(0, 12000),
        descriptionUrl: j.hostedUrl,
        applicationUrl: j.applyUrl || j.hostedUrl,
        location: j.categories?.location ?? "",
        postedAt: j.createdAt ? new Date(j.createdAt) : null,
        sourceName: "lever",
      };
    });
  },
};
