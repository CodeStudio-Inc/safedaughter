import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearSessionCookie, destroySession } from "@/lib/auth";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("sdi_session")?.value;

  if (sessionId) {
    await destroySession(sessionId);
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
