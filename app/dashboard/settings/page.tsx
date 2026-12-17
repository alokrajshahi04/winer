"use client";
import { useState } from "react";
import { JOURNAL_KEY } from "@/lib/decision-journal";
import { Button } from "@/components/ui/Button";

export default function SettingsPage() {
  const [message,setMessage] = useState("");
  return <section className="max-w-xl glass p-6 rounded-2xl space-y-5">
    <h1 className="font-bold text-2xl">Workspace settings</h1>
    <p>Projects, background and journal entries are saved locally in this browser. This is not an account. Anyone with access to this browser profile can see them.</p>
    {process.env.NEXT_PUBLIC_CLOUDFLARE_STATIC === "1" ? <p>The static preview supports local recording only. It has no voice provider connection or API key field.</p>
      : <p>Voice calls use the server’s ElevenLabs and model configuration. Enter only a workspace code on the call screen, never an API key. This version does not store provider keys in the browser.</p>}
    <Button variant="secondary" onClick={() => {
      if (!confirm("Remove old API keys saved by earlier Winer versions from this browser?")) return;
      try {
        localStorage.removeItem("winer_llm_config");
        localStorage.removeItem("winer_elevenlabs_key");
        setMessage("Legacy settings removed. Rotate previously stored keys with your provider.");
      } catch { setMessage("Storage unavailable."); }
    }}>Clear legacy key storage</Button>
    <Button variant="danger" onClick={() => {
      if (!confirm("Remove all Winer projects, background and decision journal entries from this browser?")) return;
      try {
        for (const key of ["winer:projects", "winer:background", "winer_user", JOURNAL_KEY]) localStorage.removeItem(key);
        setMessage("Local workspace cleared.");
      } catch { setMessage("Storage unavailable."); }
    }}>Clear local workspace</Button>
    <p role="status">{message}</p>
  </section>;
}
