import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { MentorProfile } from "@/models/MentorProfile";
import { MentorshipRequest } from "@/models/MentorshipRequest";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`mentor:${ip}`, 10, 60_000);

  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  await connectToDatabase();
  const mentor = await MentorProfile.findById(params.id).lean();

  if (!mentor) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const message = String(body.message ?? "").trim();
  const topic = String(body.topic ?? "").trim();

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const requestDoc = await MentorshipRequest.create({
    mentorId: mentor._id,
    requesterId: session.user._id,
    message,
    topic,
  });

  return NextResponse.json({
    request: {
      id: requestDoc._id,
      status: requestDoc.status,
    },
  });
}
