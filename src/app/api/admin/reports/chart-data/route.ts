import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { SafetyReport } from "@/models/SafetyReport";

export async function GET() {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  
  // Reports by category
  const byCategory = await SafetyReport.aggregate([
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  // Reports by severity
  const bySeverity = await SafetyReport.aggregate([
    {
      $group: {
        _id: "$severity",
        count: { $sum: 1 },
      },
    },
  ]);

  // Reports over time (last 14 days)
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  fourteenDaysAgo.setHours(0, 0, 0, 0);

  const overTime = await SafetyReport.aggregate([
    {
      $match: {
        createdAt: { $gte: fourteenDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Fill missing dates with 0
  const dateMap = new Map<string, number>();
  overTime.forEach((entry: any) => {
    dateMap.set(entry._id, entry.count);
  });

  const timeSeries = [];
  for (let i = 13; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];
    timeSeries.push({
      date: dateStr,
      count: dateMap.get(dateStr) || 0,
    });
  }

  return NextResponse.json({
    byCategory: byCategory.map((cat: any) => ({
      category: cat._id,
      count: cat.count,
    })),
    bySeverity: bySeverity.map((sev: any) => ({
      severity: sev._id,
      count: sev.count,
    })),
    overTime: timeSeries,
  });
}
