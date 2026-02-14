import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { SafetyReport } from "@/models/SafetyReport";
import { rateLimit } from "@/lib/rateLimit";
import * as XLSX from "xlsx";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate limit: 10 exports per minute per admin
  const clientIp = request.headers.get("x-forwarded-for") ?? "unknown";
  const rateLimitResult = rateLimit(`export-excel:${clientIp}`, 10, 60 * 1000);
  if (!rateLimitResult.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  await connectToDatabase();

  const { searchParams } = new URL(request.url);
  const reportId = searchParams.get("id");
  
  // Single report export
  if (reportId) {
    const report = await SafetyReport.findById(reportId).lean();
    
    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Create workbook with two sheets
    const workbook = XLSX.utils.book_new();

    // Sheet 1: Report Details
    const detailsData = [
      ["Field", "Value"],
      ["Reference ID", String(report._id).slice(0, 12).toUpperCase()],
      ["Created At", new Date(report.createdAt).toISOString()],
      ["Updated At", new Date(report.updatedAt).toISOString()],
      [""],
      ["Category", report.category],
      ["Severity", report.severity],
      ["Status", report.status],
      ["Immediate Danger", report.immediateDanger ? "YES" : "NO"],
      [""],
      ["Title", report.title || ""],
      ["Description", report.description],
      [""],
      ["Happened When", report.happenedWhen ? new Date(report.happenedWhen).toISOString() : report.happenedWhenApprox || ""],
      ["Happened Where", report.happenedWhere || ""],
      ["People Involved", report.peopleInvolved || ""],
      ["Witnesses", report.witnesses || ""],
      ["Injuries/Damage", report.injuriesOrDamage || ""],
      [""],
      ["Contacted Someone", report.contactedSomeoneAlready || ""],
      ["Response Details", report.responseDetails || ""],
      [""],
      ["Reporter Type", report.reporterType],
      ["Linked to Account", report.linkToAccount ? "YES" : "NO"],
      ["Contact Info", report.contactInfo || ""],
      ["Preferred Contact", report.preferredContactMethod || ""],
      ["Safe Time to Contact", report.safeTimeToContact || ""],
      [""],
      ["Assigned To", report.assignedTo || ""],
      ["Flags", (report.flags || []).join(", ")],
      ["Linked Institutions", (report.linkedInstitutions || []).join(", ")],
      ["Internal Notes Count", (report.internalNotes || []).length],
    ];

    const detailsSheet = XLSX.utils.aoa_to_sheet(detailsData);
    XLSX.utils.book_append_sheet(workbook, detailsSheet, "Report Details");

    // Sheet 2: Audit Trail
    const auditData = [
      ["Timestamp", "Action Type", "Actor User ID", "Note"],
    ];
    
    (report.auditTrail || []).forEach((entry: any) => {
      auditData.push([
        new Date(entry.timestamp).toISOString(),
        entry.actionType,
        entry.actorUserId ? String(entry.actorUserId) : "System",
        entry.note || "",
      ]);
    });

    const auditSheet = XLSX.utils.aoa_to_sheet(auditData);
    XLSX.utils.book_append_sheet(workbook, auditSheet, "Audit Trail");

    // Generate Excel file
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

    return new NextResponse(excelBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="report-${String(report._id).slice(0, 12)}.xlsx"`,
      },
    });
  }

  // List export with filters
  const status = searchParams.get("status");
  const severity = searchParams.get("severity");
  const category = searchParams.get("category");
  const immediateDanger = searchParams.get("immediateDanger") === "true";
  const search = searchParams.get("search");

  const filter: Record<string, any> = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (category) filter.category = category;
  if (immediateDanger) filter.immediateDanger = true;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const reports = await SafetyReport.find(filter)
    .sort({ createdAt: -1 })
    .limit(1000)
    .lean();

  const data = [
    [
      "Reference ID",
      "Created At",
      "Category",
      "Severity",
      "Status",
      "Immediate Danger",
      "Reporter Type",
      "Title",
      "Description",
      "Assigned To",
    ],
  ];

  reports.forEach((report: any) => {
    data.push([
      String(report._id).slice(0, 12).toUpperCase(),
      new Date(report.createdAt).toISOString(),
      report.category,
      report.severity,
      report.status,
      report.immediateDanger ? "YES" : "NO",
      report.reporterType,
      report.title || "",
      report.description.slice(0, 200),
      report.assignedTo || "",
    ]);
  });

  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, worksheet, "Reports");

  const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  const timestamp = new Date().toISOString().split("T")[0];
  return new NextResponse(excelBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="safety-reports-${timestamp}.xlsx"`,
    },
  });
}
