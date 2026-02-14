import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getPaginationParams } from "@/lib/pagination";
import { Program } from "@/models/Program";

export async function GET(request: NextRequest) {
  await connectToDatabase();

  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 12,
  });

  const programs = await Program.find({})
    .sort({ title: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = programs.length > pageSize;
  const pageItems = hasMore ? programs.slice(0, pageSize) : programs;

  const response = NextResponse.json({
    programs: pageItems.map((program) => ({
      id: program._id,
      slug: program.slug,
      title: program.title,
      summary: program.summary,
      objectives: program.objectives ?? [],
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
