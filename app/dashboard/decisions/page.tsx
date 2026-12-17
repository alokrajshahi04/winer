"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  JOURNAL_KEY, readJournal, recordReview, localDay, reviewGroups, journalText,
  type Decision, type Verdict,
} from "@/lib/decision-journal";
import { Button } from "@/components/ui/Button";

const verdicts = { open: "Keep open", keep: "Keep direction", revise: "Revise plan", stop: "Stop experiment" } as const;

function DecisionCard({ row, onSaved }: { row: Decision; onSaved: (rows: Decision[]) => void }) {
  const [evidence, setEvidence] = useState(row.evidence);
  const [verdict, setVerdict] = useState<Verdict>(row.verdict);
  const [revision, setRevision] = useState(row.revision);
  const [notice, setNotice] = useState("");
  const dirty = evidence !== row.evidence || verdict !== row.verdict;
  const stale = revision !== row.revision;
  return (
    <article className="min-w-0 rounded-2xl glass p-5 space-y-4 break-words">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          {row.project && <p className="text-xs text-brand-300 uppercase tracking-wide">{row.project}</p>}
          <h3 className="font-semibold text-lg">{row.question}</h3>
        </div>
        <span className="text-sm text-gray-300">
          {row.verdict === "open" ? <>Review <time dateTime={row.reviewOn}>{row.reviewOn}</time></> : verdicts[row.verdict]}
        </span>
      </header>
      <dl className="text-sm grid gap-3 sm:grid-cols-2">
        <div><dt className="font-semibold text-gray-200">Test</dt><dd className="text-gray-300 whitespace-pre-wrap">{row.experiment}</dd></div>
        <div><dt className="font-semibold text-gray-200">Success signal</dt><dd className="text-gray-300 whitespace-pre-wrap">{row.success}</dd></div>
      </dl>
      {row.evidence && <p className="rounded-lg bg-surface-raised p-3 text-gray-300 text-sm whitespace-pre-wrap"><strong>Saved evidence: </strong>{row.evidence}</p>}
      <details className="min-w-0">
        <summary className="text-sm cursor-pointer text-brand-300">{row.verdict === "open" ? "Record what happened" : "Edit outcome or reopen"}</summary>
        <form className="mt-3 grid gap-3" onSubmit={event => {
          event.preventDefault();
          try {
            const rows = recordReview(localStorage, row.id, revision, verdict, evidence, new Date().toISOString());
            setRevision(revision + 1);
            onSaved(rows);
            setNotice(verdict === "open" ? "Evidence saved. Experiment remains open." : "Outcome saved.");
          } catch (error) {
            setNotice(error instanceof Error && !(error instanceof DOMException) ? error.message : "Could not save. Your text is still on this screen.");
          }
        }}>
          <label className="grid gap-1 text-sm">What did you observe?
            <textarea className="w-full min-h-24 rounded-lg bg-surface-raised p-3" maxLength={2000}
              value={evidence} onChange={event => { setEvidence(event.target.value); setNotice(""); }}
              placeholder="What happened? Include a count, example or concrete signal." />
          </label>
          <label className="grid gap-1 text-sm">Outcome
            <select aria-label="Outcome" className="w-full rounded-lg bg-surface-raised p-3" value={verdict}
              onChange={event => setVerdict(event.target.value as Verdict)}>
              {Object.entries(verdicts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {stale && <p className="text-amber-300 text-sm">A newer revision is saved. Review it above before replacing it.</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={stale || !dirty || (verdict !== "open" && !evidence.trim())}>Save outcome</Button>
            {stale && <Button type="button" size="sm" variant="secondary" onClick={() => {
              setRevision(row.revision);
              setNotice("Latest revision acknowledged. Review your edits before saving.");
            }}>Use newer revision as base</Button>}
          </div>
          <p role="status" className="text-sm">{notice}</p>
        </form>
      </details>
    </article>
  );
}

export default function DecisionJournalPage() {
  const [rows, setRows] = useState<Decision[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    function load() {
      try { setRows(readJournal(localStorage)); setError(""); }
      catch { setError("Could not read this browser’s journal. It was not overwritten."); }
      setLoaded(true);
    }
    function changed(event: StorageEvent) { if (event.key === JOURNAL_KEY || event.key === null) load(); }
    load();
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);

  const { due, upcoming, closed } = reviewGroups(rows, localDay(new Date()));
  return (
    <div className="max-w-4xl mx-auto space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-brand-300">Founder workspace</p>
          <h1 className="text-3xl font-bold">Decision journal</h1>
          <p className="mt-2 text-gray-400 text-sm">What you tested, what you observed, and what you’ll do next. Stored in this browser.</p>
        </div>
        <Link className="rounded-lg border border-white/10 px-4 py-2 text-brand-300" href="/dashboard">New decision</Link>
      </header>
      {error && <p className="text-amber-300" role="alert">{error}</p>}
      {!loaded && <p role="status">Loading your journal…</p>}
      {loaded && !error && rows.length === 0 && (
        <p className="glass rounded-xl p-5">No decisions yet. Start a founder brief and choose “Turn this into an experiment”.</p>
      )}
      {loaded && !error && rows.length > 0 && <>
        <section aria-label="Decision counts" className="grid grid-cols-3 gap-2 text-center">
          {[["Due", due.length], ["Planned", upcoming.length], ["Reviewed", closed.length]].map(([label, count]) =>
            <div key={label} className="glass rounded-xl p-3"><strong className="block text-2xl">{count}</strong><small>{label}</small></div>)}
        </section>
        <section className="space-y-3" aria-label="Decisions">
          {([["Due to review", due], ["Planned", upcoming], ["Reviewed", closed]] as const)
            .flatMap(([title, list]) => list.length === 0 ? [] : [
              <h2 key={title} className="pt-2 text-lg font-semibold">{title}</h2>,
              ...list.map(row => <DecisionCard key={row.id} row={row} onSaved={setRows} />),
            ])}
        </section>
        <Button variant="secondary" onClick={() => {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(new Blob([journalText(rows)], { type: "text/plain;charset=utf-8" }));
          link.download = "winer-decision-journal.txt";
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        }}>Download journal</Button>
      </>}
    </div>
  );
}
