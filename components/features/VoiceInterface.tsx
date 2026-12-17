"use client";

import { useState } from "react";
import { ConversationProvider } from "@elevenlabs/react";
import { VoiceOrb } from "./VoiceOrb";
import { useVoiceSession } from "@/lib/hooks/useVoiceSession";

export function VoiceInterface({ brief }: { brief: string }) {
  return <ConversationProvider><Session brief={brief} /></ConversationProvider>;
}

function Session({ brief }: { brief: string }) {
  const [access, setAccess] = useState("");
  const [sent, setSent] = useState("");
  const { state, start, stop, transcript, error, conversation } = useVoiceSession();
  const connected = conversation.status === "connected";
  const active = connected || state === "connecting";
  return <section className="glass p-5 rounded-2xl flex flex-col items-center gap-4">
    <h2 className="font-semibold text-white">Live voice · optional</h2>
    <p className="text-sm text-gray-300 text-center">Starting a call sends microphone audio to ElevenLabs and conversation text to the configured model. Your brief stays local unless you share it.</p>
    {!active && <label className="text-sm text-gray-300 w-full">Workspace voice code
      <input value={access} type="password" autoComplete="off" onChange={e => setAccess(e.target.value)} className="mt-2 w-full rounded-xl p-3 bg-surface-raised" placeholder="Not an API key" />
    </label>}
    <VoiceOrb size="md" state={state} onClick={() => {
      if (active) stop();
      else { setSent(""); void start(access); }
    }} />
    {error && <p role="alert" className="text-sm text-amber-300">{error}</p>}
    {active && <button className="text-sm text-gray-200 underline" onClick={stop}>{connected ? "End call" : "Cancel"}</button>}
    {connected && <button disabled={!brief || sent === brief} className="text-brand-300 disabled:text-gray-500" onClick={() => {
      conversation.sendUserMessage(brief);
      setSent(brief);
    }}>{sent && sent === brief ? "Brief shared this call" : "Share current brief with Winer"}</button>}
    <div aria-live="polite" className="w-full text-sm space-y-2 break-words">{transcript.map((line,i) => <p key={i}>{line}</p>)}</div>
  </section>;
}
