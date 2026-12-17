"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Download, LockKeyhole, Mic, RotateCcw, Square } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { appendDecision, localDay } from "@/lib/decision-journal";
import styles from "./rehearse.module.css";

const prompts = [
  { tag: "The decision", title: "What are you deciding?", cue: "Name the two options you’re actually choosing between. What changes if you wait?", field: "Decision to make", placeholder: "Should we offer the export before adding team billing?", max: 1400 },
  { tag: "The bet", title: "What could prove you wrong?", cue: "Say which assumption your plan depends on. Describe a small, reversible way to test it with a real person.", field: "Smallest test", placeholder: "Give five builders a sample and watch them make their first export without a walkthrough.", max: 1200 },
  { tag: "The signal", title: "What result changes your mind?", cue: "Pick a result you’ll actually be able to observe, then set a day to return to it.", field: "Success signal", placeholder: "At least three of five complete an export unassisted.", max: 600 },
] as const;
const MAX_SECONDS = 90;
type Clip = { url: string; kind: string; size: number };
type Take = { recorder: MediaRecorder; stream: MediaStream; step: number; chunks: Blob[]; started: number; timer: ReturnType<typeof setInterval> | null };
type RecordingState = "ready" | "asking" | "recording" | "finishing";

export default function RehearsePage() {
  const [step, setStep] = useState(0);
  const [notes, setNotes] = useState(["", "", ""]);
  const [project, setProject] = useState("");
  const [reviewOn, setReviewOn] = useState("");
  const [clips, setClips] = useState<(Clip | null)[]>([null, null, null]);
  const [status, setStatus] = useState<RecordingState>("ready");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const take = useRef<Take | null>(null);
  const clipRefs = useRef<(Clip | null)[]>([null, null, null]);
  const requestId = useRef(0);
  const mounted = useRef(false);
  const inSave = useRef(false);
  const current = prompts[step];
  const clip = clips[step];
  const working = status !== "ready";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      requestId.current += 1;
      const active = take.current;
      take.current = null;
      if (active) {
        if (active.timer) clearInterval(active.timer);
        active.recorder.onstop = null;
        if (active.recorder.state !== "inactive") active.recorder.stop();
        active.stream.getTracks().forEach(track => track.stop());
      }
      clipRefs.current.forEach(item => { if (item) URL.revokeObjectURL(item.url); });
    };
  }, []);

  function discard(n: number) {
    const old = clipRefs.current[n];
    if (old) URL.revokeObjectURL(old.url);
    clipRefs.current[n] = null;
    setClips([...clipRefs.current]);
  }

  function stop() {
    const active = take.current;
    if (!active) return;
    if (active.timer) clearInterval(active.timer);
    setStatus("finishing");
    if (active.recorder.state !== "inactive") active.recorder.stop();
    active.stream.getTracks().forEach(track => track.stop());
  }

  async function record() {
    if (working || take.current) return;
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Recording isn’t available in this browser. Open Winer on HTTPS or localhost, or type your notes below.");
      return;
    }
    setStatus("asking");
    const id = ++requestId.current;
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (!mounted.current || id !== requestId.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const recorder = new MediaRecorder(stream);
      const active: Take = { recorder, stream, step, chunks: [], started: Date.now(), timer: null };
      take.current = active;
      const finish = () => {
        if (active.timer) clearInterval(active.timer);
        active.stream.getTracks().forEach(track => track.stop());
        if (take.current !== active || !mounted.current) return false;
        take.current = null;
        setStatus("ready");
        return true;
      };
      recorder.ondataavailable = ({ data }) => { if (data.size) active.chunks.push(data); };
      recorder.onstop = () => {
        if (!finish()) return;
        const blob = new Blob(active.chunks, { type: recorder.mimeType || active.chunks[0]?.type });
        if (!blob.size) {
          setError("No audio was captured. Check the selected microphone or type your notes.");
          return;
        }
        const old = clipRefs.current[active.step];
        if (old) URL.revokeObjectURL(old.url);
        clipRefs.current[active.step] = { url: URL.createObjectURL(blob), kind: blob.type, size: blob.size };
        setClips([...clipRefs.current]);
      };
      recorder.onerror = () => {
        if (finish()) setError("Recording stopped unexpectedly. The previous take is unchanged.");
      };
      recorder.start();
      setSeconds(0);
      setStatus("recording");
      active.timer = setInterval(() => {
        const elapsed = Math.min(MAX_SECONDS, Math.floor((Date.now() - active.started) / 1000));
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS) stop();
      }, 200);
    } catch (e) {
      stream?.getTracks().forEach(track => track.stop());
      if (!mounted.current || id !== requestId.current) return;
      take.current = null;
      setStatus("ready");
      setError(e instanceof DOMException && e.name === "NotAllowedError"
        ? "Microphone permission was denied. Change it in your browser or type your notes."
        : "Could not open the microphone. Check that a device is connected, or type your notes.");
    }
  }

  function cancelRequest() {
    ++requestId.current;
    setStatus("ready");
  }

  function go(n: number) {
    if (working) return;
    setStep(n);
    setError("");
    setSeconds(0);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (working || inSave.current) return;
    const missing = notes.findIndex(n => !n.trim());
    if (missing !== -1) {
      go(missing);
      setError("Add your takeaway before saving. Winer does not transcribe your audio.");
      return;
    }
    inSave.current = true;
    setError("");
    try {
      appendDecision(localStorage, {
        project, question: notes[0], experiment: notes[1], success: notes[2], reviewOn,
      }, crypto.randomUUID(), new Date().toISOString());
      setSaved(true);
    } catch (e) {
      inSave.current = false;
      setError(e instanceof Error && ["Could not read", "This journal", "Check your"].some(prefix => e.message.startsWith(prefix)) ? e.message : "Could not save the experiment in this browser. Your audio and notes are still here.");
    }
  }

  const extension = clip?.kind.includes("mp4") ? "m4a" : clip?.kind.includes("ogg") ? "ogg" : clip?.kind.includes("wav") ? "wav" : "webm";

  return <div className={styles.desk}>
    <header className={styles.top}>
      <p className={styles.kicker}><span /> WINER / VOICE REHEARSAL</p>
      <h1>Think it through.<br /><em>Leave with a test.</em></h1>
      <p>Talk through a real founder decision. Listen back, write what matters, then put one test on the calendar.</p>
    </header>
    <div className={styles.grid}>
      <aside className={styles.rail} aria-label="Rehearsal outline">
        <div className={styles.railTitle}>SESSION OUTLINE <span>03 PROMPTS</span></div>
        <ol>{prompts.map((prompt, n) => <li key={prompt.tag}>
          <button type="button" disabled={working || saved} aria-current={n === step ? "step" : undefined} onClick={() => go(n)}>
            <span>{String(n + 1).padStart(2, "0")}</span><span>{prompt.tag}</span>
            {notes[n].trim() && <Check aria-label="Takeaway written" size={16} />}
          </button>
        </li>)}</ol>
        <p><LockKeyhole size={16} aria-hidden /> Audio stays in this tab. It is not uploaded, saved or transcribed.</p>
        <Link href="/dashboard" className={styles.subLink}>{process.env.NEXT_PUBLIC_CLOUDFLARE_STATIC === "1" ? "Open text brief" : "Text brief and optional live voice"} <ArrowRight size={14} aria-hidden /></Link>
      </aside>
      <section className={styles.card} aria-label="Voice rehearsal workspace">
        {saved ? <div className={styles.success}>
          <p className={styles.kicker}><span /> EXPERIMENT SAVED</p>
          <h2>You have a test.</h2>
          <p>{notes[1]}</p>
          <dl><dt>Success signal</dt><dd>{notes[2]}</dd><dt>Review date</dt><dd>{reviewOn}</dd></dl>
          <Link href="/dashboard/decisions" className={styles.primary}>Open decision journal <ArrowRight size={17} aria-hidden /></Link>
          {clips.some(Boolean) && <div className={styles.downloads}>
            <p>If you want to keep a take, download it before leaving.</p>
            {clips.map((item, i) => item && <a key={i} href={item.url} download={"winer-take-"+(i+1)+"."+(item.kind.includes("mp4") ? "m4a" : item.kind.includes("ogg") ? "ogg" : item.kind.includes("wav") ? "wav" : "webm")}><Download size={15} aria-hidden /> {prompts[i].tag}</a>)}
          </div>}
        </div> : <form onSubmit={save}>
          <div className={styles.counter}><span>0{step + 1} / 03</span><span>{current.tag.toUpperCase()}</span></div>
          <h2 ref={heading} tabIndex={-1}>{current.title}</h2>
          <p className={styles.cue}>{current.cue}</p>
          <div className={styles.recorder}>
            <div className={styles.transport}>
              <span className={styles.micBadge} data-recording={status === "recording"}><Mic size={23} aria-hidden /></span>
              <div><strong>{status === "recording" ? "Recording locally" : status === "asking" ? "Waiting for microphone" : status === "finishing" ? "Preparing playback" : clip ? "Take ready for playback" : "Speak a first take"}</strong>
                <span aria-live="off">{status === "recording" ? "0"+Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")+" / 1:30" : "Up to 90 seconds · optional"}</span>
              </div>
              {status === "recording" ? <button type="button" className={styles.record} onClick={stop}><Square size={16} aria-hidden /> Stop</button>
              : status === "asking" ? <button type="button" className={styles.record} onClick={cancelRequest}>Cancel</button>
              : <button type="button" disabled={working} className={styles.record} onClick={() => void record()}><Mic size={16} aria-hidden /> {clip ? "New take" : "Record"}</button>}
            </div>
            {clip && <div className={styles.playback}>
              <audio controls preload="metadata" aria-label="Play your recorded take" src={clip.url} />
              <div>
                <a href={clip.url} download={"winer-take-"+(step+1)+"."+extension}><Download size={16} aria-hidden /> Download take</a>
                <button type="button" disabled={working} onClick={() => discard(step)}><RotateCcw size={16} aria-hidden /> Discard</button>
              </div>
            </div>}
          </div>
          <label className={styles.label} htmlFor="winer-takeaway">{current.field}</label>
          <textarea id="winer-takeaway" rows={3} maxLength={current.max} placeholder={current.placeholder} value={notes[step]} onChange={e => setNotes(n => n.map((v, i) => i === step ? e.target.value : v))} />
          {step === 2 && <div className={styles.fields}>
            <label>Project <small>optional</small><input value={project} onChange={e => setProject(e.target.value)} maxLength={100} placeholder="Project name" /></label>
            <label>Review date<input value={reviewOn} onChange={e => setReviewOn(e.target.value)} type="date" min={localDay(new Date())} required /></label>
          </div>}
          {error && <p className={styles.error} role="alert">{error}</p>}
          <div className={styles.actions}>
            {step > 0 && <button type="button" className={styles.back} disabled={working} onClick={() => go(step - 1)}><ArrowLeft size={16} aria-hidden /> Back</button>}
            {step < 2 ? <button type="button" className={styles.primary} disabled={working} onClick={() => go(step + 1)}>Next prompt <ArrowRight size={17} aria-hidden /></button>
              : <button type="submit" className={styles.primary} disabled={working}>Save experiment <Check size={17} aria-hidden /></button>}
          </div>
        </form>}
      </section>
    </div>
  </div>;
}

