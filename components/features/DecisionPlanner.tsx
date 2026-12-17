"use client";
import Link from "next/link";
import { useState } from "react";
import { appendDecision, localDay, validPlan } from "@/lib/decision-journal";
import { Button } from "@/components/ui/Button";

export function DecisionPlanner({ question, project }: { question: string; project: string }) {
  const [experiment, setExperiment] = useState("");
  const [success, setSuccess] = useState("");
  const [reviewOn, setReviewOn] = useState("");
  const [notice, setNotice] = useState("");
  const [savedSignature, setSavedSignature] = useState("");
  const plan = { question, project: project.slice(0, 100), experiment, success, reviewOn };
  const signature = JSON.stringify(Object.values(plan).map(value => value.trim()));

  return (
    <details className="rounded-xl border border-white/10 p-4">
      <summary className="cursor-pointer text-brand-300 font-semibold">Turn this into an experiment</summary>
      <p className="mt-3 text-sm text-gray-400">Pick one test, one observable success signal, and a day to check the result. The plan stays in this browser. Don’t enter credentials or confidential customer data.</p>
      <form className="mt-4 grid gap-3" onSubmit={event => {
        event.preventDefault();
        if (!validPlan(plan) || signature === savedSignature) return;
        try {
          appendDecision(localStorage, plan, crypto.randomUUID(), new Date().toISOString());
          setSavedSignature(signature);
          setNotice("Saved to your decision journal.");
        } catch (error) {
          setNotice(error instanceof Error && !(error instanceof DOMException) ? error.message : "Could not save in this browser. Your draft is still on this screen.");
        }
      }}>
        {!question.trim() && <p className="text-sm text-amber-300">Write a decision above to begin.</p>}
        <label className="grid gap-1 text-sm">
          Smallest useful test
          <textarea className="w-full min-h-20 rounded-lg bg-surface-raised p-3" maxLength={1200} required
            value={experiment} onChange={event => { setExperiment(event.target.value); setNotice(""); }}
            placeholder="Show the prototype to five people who edit a podcast." />
        </label>
        <label className="grid gap-1 text-sm">
          Success signal
          <input className="min-w-0 w-full rounded-lg bg-surface-raised p-3" required maxLength={600}
            value={success} onChange={event => { setSuccess(event.target.value); setNotice(""); }}
            placeholder="Three try an export without help." />
        </label>
        <label className="grid gap-1 text-sm">
          Review date
          <input type="date" className="w-full min-w-0 rounded-lg bg-surface-raised p-3" required min={localDay(new Date())}
            value={reviewOn} onChange={event => { setReviewOn(event.target.value); setNotice(""); }} />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={!validPlan(plan) || signature === savedSignature}>Save experiment</Button>
          <Link href="/dashboard/decisions" className="text-sm text-brand-300 underline">Open journal</Link>
        </div>
        <p className="text-sm" role="status">{notice}</p>
      </form>
    </details>
  );
}
