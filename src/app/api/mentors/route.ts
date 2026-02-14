import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getPaginationParams } from "@/lib/pagination";
import { MentorProfile } from "@/models/MentorProfile";

export async function GET(request: NextRequest) {
  await connectToDatabase();
  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 12,
  });
  const mentors = await MentorProfile.find({})
    .sort({ name: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = mentors.length > pageSize;
  const pageItems = hasMore ? mentors.slice(0, pageSize) : mentors;

  const response = NextResponse.json({
    mentors: pageItems.map((mentor) => ({
      id: mentor._id,
      name: mentor.name,
      bio: mentor.bio ?? "",
      topics: mentor.topics ?? [],
      location: mentor.location ?? "",
      availabilityNote: mentor.availabilityNote ?? "",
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
