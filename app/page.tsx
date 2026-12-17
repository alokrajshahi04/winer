import Link from "next/link";
import { ArrowRight, Beaker, ClipboardCheck, LockKeyhole, Mic } from "lucide-react";

export default function HomePage() {
  return <main className="min-h-screen overflow-hidden bg-[#120e1a] text-[#f3ecff]">
    <div className="mx-auto max-w-6xl px-4 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-violet-200/15 py-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#d9f387] font-mono text-[#221c2b]">W</span> Winer</Link>
        <Link href="/dashboard" className="rounded-lg border border-violet-200/25 px-3 py-2 text-sm">Open workspace</Link>
      </header>
      <section className="grid items-center gap-9 py-14 sm:py-20 lg:grid-cols-[1.18fr_1fr]">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[.2em] text-[#d9f387]">Voice rehearsal / for founders</p>
          <h1 className="mb-5 mt-4 text-[clamp(2.7rem,7vw,5.5rem)] font-extrabold leading-[0.96] tracking-tight">Talk through the call.<br /><span className="text-[#d9f387]">Leave with a test.</span></h1>
          <p className="max-w-lg text-lg leading-relaxed text-violet-100/80">Rehearse a decision aloud, listen back, and write a test worth running. Winer keeps recordings in the current tab and saves only the experiment you choose to keep.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/dashboard/rehearse" className="inline-flex items-center gap-2 rounded-xl bg-[#d9f387] px-4 py-3 font-bold text-[#1b1821]"><Mic size={17} aria-hidden /> Rehearse a decision</Link>
            <Link href="/dashboard" className="rounded-xl border border-white/20 px-4 py-3 font-semibold">Open text workspace</Link>
          </div>
          <p className="mt-4 text-sm text-violet-200">No account, key, or AI call needed. <Link href="/try" className="underline underline-offset-4">See a fictional example <ArrowRight size={13} className="inline" aria-hidden /></Link></p>
        </div>
        <aside className="rounded-[26px] border border-violet-300/20 bg-[#231933] p-6" aria-label="Example decision card">
          <p className="font-mono text-xs font-bold tracking-[.2em] text-violet-200">EXAMPLE · FILE 024</p>
          <h2 className="my-3 text-2xl font-bold">Is a paid launch ready?</h2>
          <dl className="grid gap-3">
            <div className="rounded-xl bg-white/5 p-4"><dt className="font-mono text-xs text-violet-200">TEST</dt><dd>Can five editors export a sample without help?</dd></div>
            <div className="rounded-xl bg-white/5 p-4"><dt className="font-mono text-xs text-violet-200">SIGNAL</dt><dd>Three or more finish an export unassisted.</dd></div>
            <div className="rounded-xl border border-[#d9f387]/40 bg-[#d9f387]/10 p-4"><dt className="font-mono text-xs text-[#d9f387]">FICTIONAL OUTCOME · 2/5</dt><dd>Revise the Export button. Run it again.</dd></div>
          </dl>
        </aside>
      </section>
      <section className="grid gap-3 border-t border-violet-300/20 py-9 sm:grid-cols-3" aria-label="How it works">
        {[
          [Beaker, "Test one assumption", "Give your experiment a clear threshold and review date."],
          [ClipboardCheck, "Keep the receipt", "Record what happened, what you decided, and take the text with you."],
          [LockKeyhole, "Private by default", "Journal data stays in this browser. Optional voice is separate and requires provider setup."],
        ].map(([Icon, title, copy]) => {
          const FeatureIcon = Icon as typeof LockKeyhole;
          return <div key={String(title)} className="rounded-xl border border-white/10 bg-white/5 p-4"><FeatureIcon size={22} className="mb-2 text-[#d9f387]" aria-hidden /><h2 className="font-semibold">{String(title)}</h2><p className="mt-1 text-sm text-violet-100/75">{String(copy)}</p></div>;
        })}
      </section>
      <footer className="border-t border-violet-300/20 py-5 text-sm text-violet-200">Built by Alok Raj Shahi · <a className="underline" href="https://github.com/alokrajshahi04/winer">Source and local setup</a></footer>
    </div>
  </main>;
}
