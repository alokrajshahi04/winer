"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { VoiceInterface } from "@/components/features/VoiceInterface";
import { ModeSelector } from "@/components/features/ModeSelector";
import { ContextImporter } from "@/components/features/ContextImporter";
import type { CofounderMode, Project } from "@/lib/types";
import { DecisionPlanner } from "@/components/features/DecisionPlanner";
import { Button } from "@/components/ui/Button";

const prompts: Record<CofounderMode, string> = {
  brainstorm: "Offer three genuinely different approaches. Pick the cheapest way to disprove your favorite.",
  strategy: "Compare the two strongest options, name the deciding trade-off and propose a one-week test.",
  review: "Identify the weakest assumption, what evidence is missing, and a concrete revision.",
  debug: "Separate observations from hypotheses and propose the smallest reproducible test.",
  motivate: "Break the blocker into a 15-minute first step and define a stopping point.",
  research: "List the unknowns in priority order and draft three non-leading customer interview questions.",
};

export default function DashboardPage() {
  const [mode, setMode] = useState<CofounderMode | undefined>("strategy");
  const [projects, setProjects] = useState<Project[]>([]);
  const [id, setId] = useState("");
  const [question, setQuestion] = useState("");
  const [background, setBackground] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem("winer:projects") ?? "[]");
      if (Array.isArray(list)) setProjects(list.filter(p => p && typeof p.name === "string" && typeof p.id === "string"));
    } catch { setStatus("Could not load saved projects. You can still write a brief."); }
  }, []);
  const project = projects.find(p => p.id === id);
  const brief = question.trim() ? [
    project && "Project: " + project.name + " · " + project.description,
    background && "Background: " + background,
    "Decision: " + question.trim(),
    prompts[mode || "strategy"],
  ].filter(Boolean).join("\n\n") : "";
  function download() {
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "founder-brief.txt"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="max-w-4xl mx-auto">
    <h1 className="font-bold text-3xl text-white mb-2">What’s the decision?</h1>
    <p className="text-gray-300 mb-3">Draft a founder brief here, then take it to a teammate or a live call. No account needed.</p><Link className="inline-flex mb-6 font-semibold text-brand-200 underline underline-offset-4" href="/dashboard/rehearse">Prefer to think aloud? Rehearse with your microphone</Link>
    <div className="grid gap-5 md:grid-cols-[1.5fr_1fr] items-start">
      <section className="min-w-0 glass p-5 space-y-5 rounded-2xl">
        <div className="flex items-center justify-between gap-3">
          <select aria-label="Project" className="bg-surface-overlay p-3 rounded-lg min-w-0" value={id} onChange={e => setId(e.target.value)}>
            <option value="">No project selected</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <Link className="text-sm text-brand-300" href="/dashboard/projects">Add project</Link>
        </div>
        <ContextImporter onSave={setBackground} />
        <ModeSelector activeMode={mode} onModeChange={next => setMode(next || "strategy")} />
        <textarea aria-label="Decision" maxLength={1400} className="p-4 bg-surface-raised rounded-xl w-full min-h-28" value={question} onChange={e => {setQuestion(e.target.value); setStatus("");}}
          placeholder="Should we launch the free version now or wait for team billing?" />
        <div className="text-xs font-semibold text-brand-300 uppercase tracking-widest">Brief preview · local template</div>
        <p className="text-sm whitespace-pre-wrap break-words text-gray-200">{brief || prompts[mode || "strategy"]}</p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!brief} onClick={async () => {
            try { await navigator.clipboard.writeText(brief); setStatus("Copied"); }
            catch { setStatus("Clipboard blocked. Download or select the brief instead."); }
          }}>Copy brief</Button>
          <Button variant="secondary" disabled={!brief} onClick={download}>Download brief</Button>
        </div>
        <p role="status" className="text-sm">{status}</p>
        <DecisionPlanner question={question} project={project?.name ?? ""} />
      </section>
      {process.env.NEXT_PUBLIC_CLOUDFLARE_STATIC === "1" ? <aside className="glass rounded-2xl p-5">
        <h2 className="font-semibold text-white">Voice rehearsal</h2>
        <p className="my-2 text-sm text-gray-300">Speak and play back a take without sending it anywhere. This browser-only build does not include provider calls.</p>
        <Link href="/dashboard/rehearse" className="text-brand-200 underline underline-offset-4">Open local microphone</Link>
      </aside> : <VoiceInterface brief={brief} />}
    </div>
  </div>;
}
