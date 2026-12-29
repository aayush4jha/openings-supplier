"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useTransition } from "react";

const tiers = [
  { v: "", l: "All tiers" },
  { v: "maang", l: "MAANG" },
  { v: "bigtech", l: "Big Tech" },
  { v: "ai", l: "AI Labs" },
  { v: "hft", l: "HFT / Quant" },
  { v: "fintech", l: "Finance" },
  { v: "indian", l: "Indian MNCs" },
];

const categories = [
  { v: "", l: "All roles" },
  { v: "swe", l: "SWE" },
  { v: "aiml", l: "AI / ML" },
  { v: "hft", l: "HFT" },
  { v: "data", l: "Data" },
  { v: "infra", l: "Infra / Platform" },
];

const sorts = [
  { v: "newest", l: "Newest" },
  { v: "match", l: "Match score" },
  { v: "salary", l: "INR equivalent" },
  { v: "base", l: "Base salary" },
];

const eligibilities = [
  { v: "", l: "All eligibility" },
  { v: "confirmed", l: "Confirmed 2027" },
  { v: "needs_verification", l: "Needs verification" },
];

export function Filters({ countries, initial }: {
  countries: string[];
  initial: { q?: string; tier?: string; category?: string; country?: string; eligibility?: string; sort?: string; minMatch?: string };
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [pending, start] = useTransition();

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value); else next.delete(key);
    start(() => router.push(`/jobs?${next.toString()}`));
  };

  const hasAny = Boolean(initial.q || initial.tier || initial.category || initial.country || initial.eligibility || initial.minMatch);

  return (
    <div className="panel p-3 flex flex-wrap gap-2 items-center">
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
        <input
          className="input pl-7 w-64"
          placeholder="Search title…"
          defaultValue={initial.q ?? ""}
          onKeyDown={(e) => { if (e.key === "Enter") set("q", e.currentTarget.value); }}
        />
      </div>
      <select className="input" defaultValue={initial.tier ?? ""} onChange={(e) => set("tier", e.target.value)}>
        {tiers.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
      </select>
      <select className="input" defaultValue={initial.category ?? ""} onChange={(e) => set("category", e.target.value)}>
        {categories.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
      </select>
      <select className="input" defaultValue={initial.country ?? ""} onChange={(e) => set("country", e.target.value)}>
        <option value="">All countries</option>
        {countries.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select className="input" defaultValue={initial.eligibility ?? ""} onChange={(e) => set("eligibility", e.target.value)}>
        {eligibilities.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
      </select>
      <select className="input" defaultValue={initial.minMatch ?? ""} onChange={(e) => set("minMatch", e.target.value)}>
        <option value="">Any match</option>
        <option value="60">Match ≥ 60</option>
        <option value="75">Match ≥ 75</option>
        <option value="85">Match ≥ 85</option>
      </select>
      <div className="flex-1" />
      <select className="input" defaultValue={initial.sort ?? "newest"} onChange={(e) => set("sort", e.target.value)}>
        {sorts.map((s) => <option key={s.v} value={s.v}>Sort · {s.l}</option>)}
      </select>
      {hasAny && (
        <button className="btn h-9 px-2" onClick={() => start(() => router.push("/jobs"))}>
          <X className="w-3.5 h-3.5" /> Clear
        </button>
      )}
      {pending && <span className="text-[11px] text-muted">Updating…</span>}
    </div>
  );
}
