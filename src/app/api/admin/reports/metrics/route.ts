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
  
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  // New reports (last 7 days)
  const newReportsCount = await SafetyReport.countDocuments({
    createdAt: { $gte: sevenDaysAgo },
  });
  
  // Open high severity
  const highSeverityCount = await SafetyReport.countDocuments({
    severity: "high",
    status: { $in: ["new", "in_review", "escalated"] },
  });
  
  // Open immediate danger
  const immediateDangerCount = await SafetyReport.countDocuments({
    immediateDanger: true,
    status: { $in: ["new", "in_review", "escalated"] },
  });
  
  // Top categories
  const topCategories = await SafetyReport.aggregate([
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  return NextResponse.json({
    newReportsLast7Days: newReportsCount,
    openHighSeverity: highSeverityCount,
    openImmediateDanger: immediateDangerCount,
    topCategories: topCategories.map((cat: any) => ({
      category: cat._id,
      count: cat.count,
    })),
  });
}
