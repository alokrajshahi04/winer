"use client";

import { useConversation } from "@elevenlabs/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceSessionState } from "@/lib/types";

export function useVoiceSession() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [transcript, setTranscript] = useState<string[]>([]);
  const request = useRef<AbortController | null>(null);
  const conversation = useConversation({
    onMessage: ({ source, message }) => setTranscript(t => [...t, (source === "user" ? "You: " : "Winer: ") + message]),
    onError: () => setError("Could not connect. Check microphone access and your speech engine, then retry."),
    onConnect: () => setError(""),
  });
  const { startSession, endSession, status, mode } = conversation;
  useEffect(() => () => { request.current?.abort(); }, []);
  const start = useCallback(async (access: string) => {
    if (request.current || status === "connecting" || status === "connected") return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/token", {
        method: "POST",
        headers: { Authorization: "Bearer " + access.trim() },
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || !data.token) {
        setError(data.error || "No voice token received.");
        return;
      }
      setTranscript([]);
      // The SDK owns microphone capture and releases it on disconnect.
      startSession({ connectionType: "webrtc", conversationToken: data.token });
    } catch {
      if (!controller.signal.aborted) setError("Unable to start voice. Please retry.");
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }, [startSession, status]);
  const stop = () => {
    request.current?.abort();
    request.current = null;
    setPending(false);
    endSession();
    setError("");
  };
  const state: VoiceSessionState = pending ? "connecting" : error || status === "error" ? "error" :
    status === "connected" ? mode : status === "connecting" ? "connecting" : "idle";
  return { state, error, transcript, start, stop, conversation };
}
