import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { hashPassword, createSession, setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`register:${ip}`, 5, 60_000);

  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password || password.length < 8) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 400 });
  }

  await connectToDatabase();

  const existing = await User.findOne({ email });
  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    email,
    passwordHash,
    role: "guardian",
  });

  const { sessionId, expiresAt } = await createSession(user.id);
  const response = NextResponse.json({ ok: true });
  setSessionCookie(response, sessionId, expiresAt);
  return response;
}
