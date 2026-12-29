"use client";
import { useState } from "react";
import { Bookmark, Check } from "lucide-react";

const stages = [
  "discovered", "shortlisted", "referral_requested", "applied",
  "online_assessment", "technical_interview", "hr_interview",
  "offer_received", "rejected", "withdrawn",
];

export function SaveApplication({ jobId, existing }: { jobId: string; existing: { id: string; stage: string } | null }) {
  const [stage, setStage] = useState(existing?.stage ?? "shortlisted");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(Boolean(existing));

  const save = async () => {
    setSaving(true);
    try {
      await fetch("/api/applications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId, stage }),
      });
      setSaved(true);
    } finally { setSaving(false); }
  };

  return (
    <div className="flex items-center gap-1.5">
      <select className="input h-9" value={stage} onChange={(e) => setStage(e.target.value)}>
        {stages.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
      </select>
      <button className="btn" onClick={save} disabled={saving}>
        {saved ? <Check className="w-3.5 h-3.5 text-success" /> : <Bookmark className="w-3.5 h-3.5" />}
        {saved ? "Saved" : "Track"}
      </button>
    </div>
  );
}
