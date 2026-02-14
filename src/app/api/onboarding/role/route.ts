import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { roles, type Role } from "@/lib/roles";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("sdi_session")?.value;
  const session = await getSessionUserById(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const role = String(body.role ?? "") as Role;

  if (!roles.includes(role) || role === "admin") {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  await connectToDatabase();

  await User.findByIdAndUpdate(session.user._id, {
    role,
    onboardingCompleted: true,
  });

  return NextResponse.json({ ok: true });
}
