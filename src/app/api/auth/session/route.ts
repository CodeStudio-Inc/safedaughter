import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionUserById } from "@/lib/auth";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("sdi_session")?.value;
  const result = await getSessionUserById(sessionId);

  if (!result) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: result.user._id,
      email: result.user.email,
      role: result.user.role,
      profile: result.user.profile,
      onboardingCompleted: result.user.onboardingCompleted ?? false,
    },
  });
}
