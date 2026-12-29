"use client";
import { useState } from "react";
import { Check } from "lucide-react";

interface Initial {
  name: string;
  degree: string;
  university: string;
  gradYear: number;
  cgpa: number;
  location: string;
  email: string;
  linkedin: string;
  skills: string[];
  internships: string[];
}

export function ProfileForm({ initial }: { initial: Initial }) {
  const [form, setForm] = useState(initial);
  const [skillInput, setSkillInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Initial>(k: K, v: Initial[K]) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true); setSaved(false);
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  };

  return (
    <form className="grid grid-cols-1 lg:grid-cols-3 gap-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="lg:col-span-2 panel-pad space-y-4">
        <h3 className="text-[13px] uppercase tracking-wider text-muted">Identity</h3>
        <Field label="Full name"><input className="input w-full" value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email"><input className="input w-full" value={form.email} onChange={(e) => set("email", e.target.value)} /></Field>
          <Field label="LinkedIn"><input className="input w-full" value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} /></Field>
        </div>
        <h3 className="text-[13px] uppercase tracking-wider text-muted pt-2">Academic</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Degree"><input className="input w-full" value={form.degree} onChange={(e) => set("degree", e.target.value)} /></Field>
          <Field label="University"><input className="input w-full" value={form.university} onChange={(e) => set("university", e.target.value)} /></Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Graduation year"><input className="input w-full" type="number" value={form.gradYear} onChange={(e) => set("gradYear", parseInt(e.target.value, 10))} /></Field>
          <Field label="CGPA"><input className="input w-full" type="number" step="0.01" value={form.cgpa} onChange={(e) => set("cgpa", parseFloat(e.target.value))} /></Field>
          <Field label="Location"><input className="input w-full" value={form.location} onChange={(e) => set("location", e.target.value)} /></Field>
        </div>
      </div>

      <div className="panel-pad space-y-4">
        <h3 className="text-[13px] uppercase tracking-wider text-muted">Skills</h3>
        <div className="flex gap-2">
          <input className="input flex-1" placeholder="Add a skill…" value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (skillInput.trim()) { set("skills", [...form.skills, skillInput.trim()]); setSkillInput(""); } } }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {form.skills.map((s, i) => (
            <button type="button" key={s + i} className="chip hover:chip-danger"
              onClick={() => set("skills", form.skills.filter((_, j) => j !== i))}>
              {s} ×
            </button>
          ))}
        </div>
        <h3 className="text-[13px] uppercase tracking-wider text-muted pt-2">Internships</h3>
        <div className="flex flex-wrap gap-1.5">
          {form.internships.map((s) => <span key={s} className="chip">{s}</span>)}
        </div>
        <div className="pt-2">
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
            {saved ? <><Check className="w-3.5 h-3.5" /> Saved</> : saving ? "Saving…" : "Save profile"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] uppercase tracking-wider text-muted mb-1">{label}</div>
      {children}
    </label>
  );
}
