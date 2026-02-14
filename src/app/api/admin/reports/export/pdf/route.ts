import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { SafetyReport } from "@/models/SafetyReport";
import { rateLimit } from "@/lib/rateLimit";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Rate limit: 10 exports per minute per admin
  const clientIp = request.headers.get("x-forwarded-for") ?? "unknown";
  const rateLimitResult = rateLimit(`export-pdf:${clientIp}`, 10, 60 * 1000);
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

    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.text("Safety Report", 14, 20);

    // Reference ID
    doc.setFontSize(10);
    doc.text(`Reference: ${String(report._id).slice(0, 12).toUpperCase()}`, 14, 28);
    doc.text(`Created: ${new Date(report.createdAt).toLocaleDateString()}`, 14, 34);

    // Status badge
    let yPosition = 44;
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text("Status Information", 14, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    autoTable(doc, {
      startY: yPosition,
      head: [["Field", "Value"]],
      body: [
        ["Category", report.category],
        ["Severity", report.severity],
        ["Status", report.status],
        ["Immediate Danger", report.immediateDanger ? "YES ⚠️" : "NO"],
      ],
      theme: "grid",
      headStyles: { fillColor: [71, 85, 105] },
      styles: { fontSize: 9 },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    // Incident Details
    doc.setFontSize(12);
    doc.text("Incident Details", 14, yPosition);
    yPosition += 8;

    autoTable(doc, {
      startY: yPosition,
      head: [["Field", "Information"]],
      body: [
        ["Title", report.title || "N/A"],
        ["Description", report.description],
        ["When", report.happenedWhen ? new Date(report.happenedWhen).toLocaleDateString() : report.happenedWhenApprox || "N/A"],
        ["Where", report.happenedWhere || "N/A"],
        ["People Involved", report.peopleInvolved || "N/A"],
        ["Witnesses", report.witnesses || "N/A"],
        ["Injuries/Damage", report.injuriesOrDamage || "N/A"],
      ],
      theme: "grid",
      headStyles: { fillColor: [71, 85, 105] },
      styles: { fontSize: 9, cellWidth: "wrap" },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 140 },
      },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    // Reporter Information
    if (yPosition > 240) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(12);
    doc.text("Reporter Information", 14, yPosition);
    yPosition += 8;

    autoTable(doc, {
      startY: yPosition,
      head: [["Field", "Value"]],
      body: [
        ["Reporter Type", report.reporterType],
        ["Linked to Account", report.linkToAccount ? "YES" : "NO"],
        ["Contact Info", report.contactInfo || "N/A"],
        ["Preferred Contact", report.preferredContactMethod || "N/A"],
        ["Safe Time to Contact", report.safeTimeToContact || "N/A"],
      ],
      theme: "grid",
      headStyles: { fillColor: [71, 85, 105] },
      styles: { fontSize: 9 },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    // Admin Actions
    if (yPosition > 240) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(12);
    doc.text("Admin Triage", 14, yPosition);
    yPosition += 8;

    autoTable(doc, {
      startY: yPosition,
      head: [["Field", "Value"]],
      body: [
        ["Assigned To", report.assignedTo || "Unassigned"],
        ["Flags", (report.flags || []).join(", ") || "None"],
        ["Linked Institutions", (report.linkedInstitutions || []).join(", ") || "None"],
        ["Internal Notes", `${(report.internalNotes || []).length} note(s)`],
      ],
      theme: "grid",
      headStyles: { fillColor: [71, 85, 105] },
      styles: { fontSize: 9 },
    });

    // Audit Trail
    if ((report.auditTrail || []).length > 0) {
      yPosition = (doc as any).lastAutoTable.finalY + 10;

      if (yPosition > 240) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(12);
      doc.text("Audit Trail", 14, yPosition);
      yPosition += 8;

      const auditRows = (report.auditTrail || []).slice(0, 20).map((entry: any) => [
        new Date(entry.timestamp).toLocaleString(),
        entry.actionType,
        entry.note || "",
      ]);

      autoTable(doc, {
        startY: yPosition,
        head: [["Timestamp", "Action", "Note"]],
        body: auditRows,
        theme: "striped",
        headStyles: { fillColor: [71, 85, 105] },
        styles: { fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 38 },
          1: { cellWidth: 50 },
          2: { cellWidth: 100 },
        },
      });
    }

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(
        `Page ${i} of ${pageCount} | SafeDaughter MDR System | Confidential`,
        14,
        doc.internal.pageSize.height - 10
      );
    }

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="report-${String(report._id).slice(0, 12)}.pdf"`,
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
    .limit(500)
    .lean();

  const doc = new jsPDF();

  // Header
  doc.setFontSize(18);
  doc.text("Safety Reports Export", 14, 20);

  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
  doc.text(`Total Reports: ${reports.length}`, 14, 34);

  // Reports table
  const tableData = reports.map((report: any) => [
    String(report._id).slice(0, 8),
    new Date(report.createdAt).toLocaleDateString(),
    report.category.slice(0, 15),
    report.severity,
    report.status,
    report.immediateDanger ? "YES" : "NO",
    (report.title || "").slice(0, 30),
  ]);

  autoTable(doc, {
    startY: 42,
    head: [["ID", "Date", "Category", "Severity", "Status", "Danger", "Title"]],
    body: tableData,
    theme: "striped",
    headStyles: { fillColor: [71, 85, 105] },
    styles: { fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 25 },
      2: { cellWidth: 30 },
      3: { cellWidth: 20 },
      4: { cellWidth: 22 },
      5: { cellWidth: 15 },
      6: { cellWidth: 55 },
    },
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128);
    doc.text(
      `Page ${i} of ${pageCount} | SafeDaughter MDR System | Confidential`,
      14,
      doc.internal.pageSize.height - 10
    );
  }

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

  const timestamp = new Date().toISOString().split("T")[0];
  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="safety-reports-${timestamp}.pdf"`,
    },
  });
}
