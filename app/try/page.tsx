"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowRight, Check, FlaskConical, SquareActivity } from "lucide-react";
import { fictionalReceipt, trials } from "@/lib/demo";

const options = [
  ["Keep direction", "The signal is strong enough to continue."],
  ["Revise and retest", "Change one thing, then compare again."],
  ["Stop the experiment", "This assumption isn’t worth a second test."],
];

export default function TryPage() {
  const [stage, setStage] = useState(1);
  const [choice, setChoice] = useState<number>(0);
  const [outcome, setOutcome] = useState("");
  const [notice, setNotice] = useState("");
  const trial = trials[choice];

  function download() {
    if (!outcome) return;
    const a = document.createElement("a");
    const url = URL.createObjectURL(new Blob([fictionalReceipt(trial, outcome)], {type: "text/plain;charset=utf-8"}));
    a.href = url; a.download = "winer-example-decision.txt"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Fictional decision card downloaded.");
  }

  return <main className="min-h-screen bg-[#120e1a] text-[#f3ecff]">
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
      <nav className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-violet-200"><ArrowLeft size={16} aria-hidden /> Winer</Link>
        <span className="rounded-full border border-violet-300/25 px-3 py-1 text-xs font-semibold tracking-wide text-violet-200">SAFE SANDBOX · NOTHING SAVED</span>
      </nav>
      <div className="grid gap-4 lg:grid-cols-[1.08fr_1fr]">
        <section className="min-w-0 rounded-[28px] border border-violet-300/20 bg-[#231933] p-5 sm:p-8">
          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[.18em] text-[#d9f387]">Decision file / 024</p>
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl">Is a paid launch ready?</h1>
          <p className="mt-3 max-w-prose text-violet-100/75">In this fictional example, you’re building an editor for podcasts. You can test one assumption this week. Pick the one you’d want evidence for before charging.</p>
          <ol aria-label="Demo steps" className="my-6 grid grid-cols-3 gap-2">
            {["Pick a test", "Read evidence", "Decide"].map((label, i) => (
              <li key={label} aria-current={stage === i + 1 ? "step" : undefined} className={"rounded-xl border p-2 text-xs sm:p-3 " + (stage === i + 1 ? "border-[#d9f387] bg-[#d9f387] font-semibold text-[#222022]" : "border-white/15 text-violet-100")}>
                <span className="mb-1 block font-mono">{stage > i + 1 ? <Check size={14} aria-label="Done" /> : "0" + (i + 1)}</span>{label}
              </li>
            ))}
          </ol>
          {stage === 1 && <fieldset>
            <legend className="mb-2 font-semibold">Pick the smallest useful test</legend>
            <div className="grid gap-2">
              {trials.map((item, i) => (
                <label key={item.id} className={"flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm " + (choice === i ? "border-violet-300/70 bg-violet-300/10" : "border-white/15")}>
                  <input name="trial" type="radio" className="mt-1 accent-[#d9f387]" checked={choice === i} onChange={() => {setChoice(i);setOutcome("");setNotice("");}} />
                  <span><strong className="block">{item.label}</strong><span className="mt-1 block text-violet-100/70">{item.signal}</span></span>
                </label>
              ))}
            </div>
            <button type="button" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#d9f387] px-4 py-3 font-bold text-[#191620]" onClick={() => setStage(2)}>Reveal fictional evidence <ArrowRight size={17} aria-hidden /></button>
          </fieldset>}
          {stage === 2 && <div>
            <p className="mb-2 font-semibold">The test was run in this fictional scenario.</p>
            <p className="rounded-xl border border-violet-300/30 bg-black/20 p-4 text-lg leading-snug">{trial.observed}</p>
            <p className="my-4 text-sm text-violet-200">A small sample can guide the next experiment, not prove product-market fit.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="rounded-xl border border-white/20 px-4 py-3" onClick={() => {setStage(1);setOutcome("");}}>Change test</button>
              <button type="button" className="rounded-xl bg-[#d9f387] px-4 py-3 font-bold text-[#191620]" onClick={() => setStage(3)}>Choose the outcome</button>
            </div>
          </div>}
          {stage === 3 && <div>
            <fieldset>
              <legend className="mb-2 font-semibold">What would you do next?</legend>
              <div className="grid gap-2">
                {options.map(([label, detail]) => <label key={label} className={"flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm " + (outcome === label ? "border-violet-300/70 bg-violet-300/10" : "border-white/15")}>
                  <input name="outcome" type="radio" className="mt-1 accent-[#d9f387]" checked={outcome === label} onChange={() => {setOutcome(label);setNotice("");}} />
                  <span><strong className="block">{label}</strong><span className="mt-1 block text-violet-100/70">{detail}</span></span>
                </label>)}
              </div>
            </fieldset>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-[#d9f387] px-4 py-3 font-bold text-[#191620] disabled:opacity-40" disabled={!outcome} onClick={download}><ArrowDownToLine size={17} aria-hidden /> Export decision card</button>
              <button type="button" className="rounded-xl border border-white/20 px-4 py-3" onClick={() => {setStage(1);setOutcome("");setNotice("");}}>Restart sandbox</button>
            </div>
            <p role="status" className="mt-2 text-sm text-violet-200">{notice}</p>
          </div>}
        </section>
        <aside className="min-w-0 self-start rounded-[28px] border border-violet-300/20 bg-[#191325] p-5 sm:p-8" aria-label="Decision card">
          <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[.18em] text-violet-200"><SquareActivity size={17} aria-hidden /> Fictional decision card</p>
          <h2 className="mt-4 text-2xl font-bold">{trial.label}</h2>
          <p className="mt-2 text-sm text-violet-200">Signal: {trial.signal}</p>
          <div className="my-6 grid grid-cols-5 gap-2" aria-label={stage > 1 ? trial.numerator + " of 5 met the criterion, fictional" : "Waiting for fictional observations"}>
            {Array.from({length: 5}, (_, i) => <span aria-hidden key={i} className={"grid aspect-square place-items-center rounded-lg border border-violet-200/20 font-mono text-sm sm:rounded-xl " + (stage > 1 && i < trial.numerator ? "bg-[#d9f387] text-[#191620]" : "bg-violet-300/5 text-violet-300")}>{stage > 1 && i < trial.numerator ? "✓" : "·"}</span>)}
          </div>
          <dl className="grid gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3"><dt className="text-xs uppercase tracking-wide text-violet-200">Evidence</dt><dd className="mt-1 text-sm">{stage > 1 ? trial.observed : "Not revealed yet."}</dd></div>
            {stage > 1 && <div className="rounded-xl border border-white/10 bg-white/5 p-3"><dt className="text-xs uppercase tracking-wide text-violet-200">Possible follow-up</dt><dd className="mt-1 text-sm">{trial.suggestion}</dd></div>}
            {outcome && <div className="rounded-xl border border-[#d9f387]/40 bg-[#d9f387]/10 p-3"><dt className="text-xs uppercase tracking-wide text-[#d9f387]">Your call</dt><dd className="mt-1 text-sm font-semibold">{outcome}</dd></div>}
          </dl>
          <Link href="/dashboard" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#d9f387] underline underline-offset-4"><FlaskConical size={17} aria-hidden /> Run a real decision in your local workspace</Link>
        </aside>
      </div>
    </div>
  </main>;
}
