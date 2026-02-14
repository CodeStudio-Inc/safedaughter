import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { Event } from "@/models/Event";
import { EventRegistration } from "@/models/EventRegistration";
import { sendNotification } from "@/lib/notifications";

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
  const limit = rateLimit(`event:${ip}`, 10, 60_000);

  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  await connectToDatabase();
  const event = await Event.findById(params.id).lean();

  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const registration = await EventRegistration.findOneAndUpdate(
    { eventId: event._id, userId: session.user._id },
    { status: "registered" },
    { upsert: true, new: true }
  );

  await sendNotification({
    to: session.user.email,
    subject: `Registered: ${event.title}`,
    message: "You are registered for the event. We will share updates soon.",
  });

  return NextResponse.json({
    registration: {
      id: registration._id,
      status: registration.status,
    },
  });
}
