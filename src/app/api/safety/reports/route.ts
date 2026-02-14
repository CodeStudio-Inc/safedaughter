import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { getPaginationParams } from "@/lib/pagination";
import { SafetyReport } from "@/models/SafetyReport";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  
  const url = new URL(request.url);
  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 25,
  });
  
  // Build filter query
  const filter: Record<string, unknown> = {};
  
  const status = url.searchParams.get("status");
  if (status) filter.status = status;
  
  const severity = url.searchParams.get("severity");
  if (severity) filter.severity = severity;
  
  const category = url.searchParams.get("category");
  if (category) filter.category = category;
  
  const immediateDanger = url.searchParams.get("immediateDanger");
  if (immediateDanger === "true") filter.immediateDanger = true;
  
  // Date range filter
  const fromDate = url.searchParams.get("fromDate");
  const toDate = url.searchParams.get("toDate");
  if (fromDate || toDate) {
    filter.createdAt = {};
    if (fromDate) (filter.createdAt as Record<string, unknown>).$gte = new Date(fromDate);
    if (toDate) (filter.createdAt as Record<string, unknown>).$lte = new Date(toDate);
  }
  
  // Search query (keyword search on title/description/ID)
  const search = url.searchParams.get("search");
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { _id: search.length === 24 ? search : undefined },
    ];
  }
  
  // Sort option
  const sort = url.searchParams.get("sort") || "newest";
  let sortQuery: Record<string, 1 | -1> = { createdAt: -1 };
  
  if (sort === "severity_high") {
    sortQuery = { severity: 1, createdAt: -1 };
  } else if (sort === "immediate_danger") {
    sortQuery = { immediateDanger: -1, createdAt: -1 };
  }
  
  const reports = await SafetyReport.find(filter)
    .sort(sortQuery)
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = reports.length > pageSize;
  const pageItems = hasMore ? reports.slice(0, pageSize) : reports;

  return NextResponse.json({
    reports: pageItems.map((report: any) => ({
      id: report._id,
      title: report.title ?? "",
      description: report.description.slice(0, 150) + "...",
      category: report.category,
      severity: report.severity,
      status: report.status,
      immediateDanger: report.immediateDanger,
      reporterType: report.reporterType,
      anonymous: report.reporterType === "anonymous",
      createdAt: report.createdAt,
    })),
    meta: {
      page,
      pageSize,
      hasMore,
    },
  });
}
