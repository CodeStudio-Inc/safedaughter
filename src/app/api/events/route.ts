import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getPaginationParams } from "@/lib/pagination";
import { Event } from "@/models/Event";

export async function GET(request: NextRequest) {
  await connectToDatabase();
  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 12,
  });
  const events = await Event.find({})
    .sort({ startAt: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = events.length > pageSize;
  const pageItems = hasMore ? events.slice(0, pageSize) : events;

  const response = NextResponse.json({
    events: pageItems.map((event) => ({
      id: event._id,
      title: event.title,
      description: event.description ?? "",
      location: event.location ?? "",
      startAt: event.startAt,
      endAt: event.endAt ?? null,
      capacity: event.capacity ?? null,
    })),
    meta: {
      page,
      pageSize,
      hasMore,
    },
  });

  response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  return response;
}
