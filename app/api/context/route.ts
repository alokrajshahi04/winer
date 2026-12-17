import { NextResponse } from "next/server";

// Do not accept founder notes under a client-supplied identity. The dashboard
// keeps them in this browser until real per-user storage is configured.
export function GET() {
  return NextResponse.json({ error: "Use the local workspace for founder notes." }, { status: 410 });
}
export const POST = GET;
