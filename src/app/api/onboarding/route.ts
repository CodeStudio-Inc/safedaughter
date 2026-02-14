import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { minorRoles, roles, type Role } from "@/lib/roles";
import { User } from "@/models/User";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("sdi_session")?.value;
  const session = await getSessionUserById(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const roleInput = body.role ? String(body.role) : null;
  const role = (roleInput ?? session.user.role) as Role;
  const age = Number(body.age ?? 0);
  const language = String(body.language ?? "");
  const location = String(body.location ?? "");
  const goals = String(body.goals ?? "");
  const guardianConsentGranted = Boolean(body.guardianConsentGranted);

  if (!roles.includes(role) || Number.isNaN(age) || age <= 0) {
    return NextResponse.json({ error: "Invalid onboarding data" }, { status: 400 });
  }

  const isMinor = age < 18 && minorRoles.includes(role);
  const guardianConsent = isMinor
    ? {
        status: guardianConsentGranted ? "granted" : "pending",
        timestamp: guardianConsentGranted ? new Date() : undefined,
      }
    : { status: "granted", timestamp: new Date() };

  await connectToDatabase();

  await User.findByIdAndUpdate(session.user._id, {
    role,
    profile: {
      age,
      language,
      location,
      goals,
    },
    guardianConsent,
    onboardingCompleted: true,
  });

  return NextResponse.json({ ok: true });
}
