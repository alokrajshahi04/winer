"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";

export function ContextImporter({ onSave }: { onSave: (value: string) => void }) {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("winer:background") ?? "";
      setValue(saved);
      onSave(saved);
    } catch { setStatus("Local storage is unavailable."); }
  }, [onSave]);
  function save() {
    const text = value.trim();
    onSave(text);
    try {
      if (text) localStorage.setItem("winer:background", text);
      else localStorage.removeItem("winer:background");
      setStatus(text ? "Saved on this device" : "Removed from this device");
    } catch { setStatus("Used in this brief only. Storage unavailable."); }
  }
  return <details className="text-sm">
    <summary className="cursor-pointer text-brand-300">Background for this brief</summary>
    <p className="text-gray-400 my-2">Saved in this browser, not encrypted. Leave out secrets. Save an empty field to clear it.</p>
    <textarea aria-label="Founder background" value={value} maxLength={2000} onChange={e => { setValue(e.target.value); setStatus(""); }}
      className="w-full min-h-24 p-3 rounded-xl bg-surface-raised" placeholder="What should a collaborator know?" />
    <Button size="sm" onClick={save}>Save background</Button>
    <p role="status" className="mt-2 text-gray-300">{status}</p>
  </details>;
}
