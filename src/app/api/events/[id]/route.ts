import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Event } from "@/models/Event";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  await connectToDatabase();

  const event = await Event.findById(params.id).lean();

  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const response = NextResponse.json({
    event: {
      id: event._id,
      title: event.title,
      description: event.description ?? "",
      location: event.location ?? "",
      startAt: event.startAt,
      endAt: event.endAt ?? null,
      capacity: event.capacity ?? null,
    },
  });

  response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  return response;
}
