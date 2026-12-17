import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

export const runtime = "nodejs";
const digest = (value: string) => createHash("sha256").update(value).digest();
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const agentId = process.env.SPEECH_ENGINE_ID;
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const access = process.env.WINER_VOICE_ACCESS_CODE;
  if (!agentId || !apiKey || !access || access.length < 24) {
    return NextResponse.json({ error: "Voice is not configured. Your local brief is still available." }, { status: 503, headers });
  }
  if (!timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest("Bearer " + access))) {
    return NextResponse.json({ error: "Enter the voice access code for this workspace." }, { status: 401, headers });
  }
  try {
    const client = new ElevenLabsClient({ apiKey });
    const { token } = await client.conversationalAi.conversations.getWebrtcToken({ agentId });
    if (!token) throw new Error("Missing token");
    return NextResponse.json({ token }, { headers });
  } catch {
    return NextResponse.json({ error: "Voice service unavailable. Please retry." }, { status: 502, headers });
  }
}
