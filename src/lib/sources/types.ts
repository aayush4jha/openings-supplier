export interface RawJob {
  externalId: string;
  title: string;
  descriptionText: string;
  descriptionUrl: string;
  applicationUrl: string;
  location: string;
  postedAt?: Date | null;
  sourceName: string;
}

export interface SourceAdapter {
  name: string;
  fetch(sourceKey: string): Promise<RawJob[]>;
}

export class SourceError extends Error {
  constructor(message: string, readonly cause?: unknown) {
    super(message);
    this.name = "SourceError";
  }
}

export async function fetchJson(url: string, timeoutMs = 20000): Promise<unknown> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "openings-supplier/1.0 (personal job research tool)",
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new SourceError(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } catch (e) {
    throw new SourceError(`Fetch failed for ${url}`, e);
  } finally {
    clearTimeout(t);
  }
}

export function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}
