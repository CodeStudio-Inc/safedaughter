import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Session } from "@/models/Session";
import { User } from "@/models/User";

const SESSION_COOKIE = "sdi_session";
const SESSION_TTL_DAYS = 14;

function base64Url(input: Buffer) {
  return input.toString("base64url");
}

export async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key as Buffer);
    });
  });

  return `scrypt:${base64Url(salt)}:${base64Url(derived)}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [algorithm, saltB64, hashB64] = stored.split(":");
  if (algorithm !== "scrypt" || !saltB64 || !hashB64) {
    return false;
  }

  const salt = Buffer.from(saltB64, "base64url");
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, key) => {
      if (err) reject(err);
      else resolve(key as Buffer);
    });
  });

  return crypto.timingSafeEqual(derived, Buffer.from(hashB64, "base64url"));
}

export async function createSession(userId: string) {
  await connectToDatabase();
  const sessionId = base64Url(crypto.randomBytes(32));
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await Session.create({ userId, sessionId, expiresAt });

  return { sessionId, expiresAt };
}

export async function destroySession(sessionId: string) {
  await connectToDatabase();
  await Session.deleteOne({ sessionId });
}

export async function getSessionUserById(sessionId: string | undefined) {
  if (!sessionId) return null;

  await connectToDatabase();
  const session = await Session.findOne({ sessionId, expiresAt: { $gt: new Date() } });
  if (!session) return null;

  const user = await User.findById(session.userId).lean();
  if (!user) return null;

  return { user, sessionId };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  const result = await getSessionUserById(sessionId);
  return result?.user ?? null;
}

export function setSessionCookie(
  response: NextResponse,
  sessionId: string,
  expiresAt: Date
) {
  response.cookies.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(0),
    path: "/",
  });
}
