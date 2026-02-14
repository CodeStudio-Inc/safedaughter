import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { SafetyReport } from "@/models/SafetyReport";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  await connectToDatabase();

  const report = await SafetyReport.findById(params.id).lean();
  
  if (!report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    report: {
      id: report._id,
      title: report.title ?? "",
      description: report.description,
      category: report.category,
      tags: report.tags ?? [],
      
      severity: report.severity,
      status: report.status,
      
      happenedWhen: report.happenedWhen ?? null,
      happenedWhenApprox: report.happenedWhenApprox ?? "",
      happenedWhere: report.happenedWhere ?? "",
      
      peopleInvolved: report.peopleInvolved ?? "",
      witnesses: report.witnesses ?? "",
      
      injuriesOrDamage: report.injuriesOrDamage ?? "",
      immediateDanger: report.immediateDanger,
      
      contactedSomeoneAlready: report.contactedSomeoneAlready ?? "",
      responseDetails: report.responseDetails ?? "",
      
      reporterType: report.reporterType,
      linkToAccount: report.linkToAccount,
      userId: report.userId ?? null,
      
      contactInfo: report.contactInfo ?? "",
      preferredContactMethod: report.preferredContactMethod ?? "",
      safeTimeToContact: report.safeTimeToContact ?? "",
      
      attachments: (report.attachments ?? []).map((att: any) => ({
        name: att.name,
        type: att.type,
        size: att.size,
        url: att.storedUrl,
      })),
      
      assignedTo: report.assignedTo ?? null,
      internalNotes: report.internalNotes ?? [],
      linkedInstitutions: report.linkedInstitutions ?? [],
      linkedIndividuals: report.linkedIndividuals ?? [],
      flags: report.flags ?? [],
      
      auditTrail: report.auditTrail ?? [],
      
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    },
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  const body = await request.json();
  
  await connectToDatabase();

  const report = await SafetyReport.findById(params.id);
  
  if (!report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const actorUserId = session.user._id;
  const auditEntries = [];
  
  // Update severity
  if (body.severity && ["low", "medium", "high"].includes(body.severity)) {
    const before = report.severity;
    const after = body.severity;
    if (before !== after) {
      report.severity = after;
      auditEntries.push({
        actorUserId,
        actionType: "severity_change",
        timestamp: new Date(),
        before,
        after,
      });
    }
  }
  
  // Update status
  if (body.status && ["new", "in_review", "escalated", "closed"].includes(body.status)) {
    const before = report.status;
    const after = body.status;
    if (before !== after) {
      report.status = after;
      auditEntries.push({
        actorUserId,
        actionType: "status_change",
        timestamp: new Date(),
        before,
        after,
      });
    }
  }
  
  // Update assignment
  if (body.assignedTo !== undefined) {
    const before = report.assignedTo ? String(report.assignedTo) : "none";
    const after = body.assignedTo || "none";
    if (before !== after) {
      report.assignedTo = body.assignedTo || undefined;
      auditEntries.push({
        actorUserId,
        actionType: "assignment_change",
        timestamp: new Date(),
        before,
        after,
      });
    }
  }
  
  // Add internal note
  if (body.addNote && typeof body.addNote === "string") {
    const note = body.addNote.trim().slice(0, 2000);
    if (note) {
      report.internalNotes.push(note);
      auditEntries.push({
        actorUserId,
        actionType: "note_added",
        timestamp: new Date(),
        note: `Added note: ${note.slice(0, 50)}...`,
      });
    }
  }
  
  // Add flag
  if (body.addFlag && typeof body.addFlag === "string") {
    const flag = body.addFlag.trim().slice(0, 100);
    if (flag && !report.flags.includes(flag)) {
      report.flags.push(flag);
      auditEntries.push({
        actorUserId,
        actionType: "flag_added",
        timestamp: new Date(),
        after: flag,
      });
    }
  }
  
  // Remove flag
  if (body.removeFlag && typeof body.removeFlag === "string") {
    const index = report.flags.indexOf(body.removeFlag);
    if (index > -1) {
      report.flags.splice(index, 1);
      auditEntries.push({
        actorUserId,
        actionType: "flag_removed",
        timestamp: new Date(),
        before: body.removeFlag,
      });
    }
  }
  
  // Add linked institution
  if (body.addLinkedInstitution && typeof body.addLinkedInstitution === "string") {
    const institution = body.addLinkedInstitution.trim().slice(0, 200);
    if (institution && !report.linkedInstitutions.includes(institution)) {
      report.linkedInstitutions.push(institution);
      auditEntries.push({
        actorUserId,
        actionType: "link_added",
        timestamp: new Date(),
        note: `Institution: ${institution}`,
      });
    }
  }
  
  // Remove linked institution
  if (body.removeLinkedInstitution && typeof body.removeLinkedInstitution === "string") {
    const index = report.linkedInstitutions.indexOf(body.removeLinkedInstitution);
    if (index > -1) {
      report.linkedInstitutions.splice(index, 1);
      auditEntries.push({
        actorUserId,
        actionType: "link_removed",
        timestamp: new Date(),
        note: `Institution: ${body.removeLinkedInstitution}`,
      });
    }
  }
  
  // Add linked individual
  if (body.addLinkedIndividual && typeof body.addLinkedIndividual === "string") {
    const individual = body.addLinkedIndividual.trim().slice(0, 200);
    if (individual && !report.linkedIndividuals.includes(individual)) {
      report.linkedIndividuals.push(individual);
      auditEntries.push({
        actorUserId,
        actionType: "link_added",
        timestamp: new Date(),
        note: `Individual: ${individual}`,
      });
    }
  }
  
  // Remove linked individual
  if (body.removeLinkedIndividual && typeof body.removeLinkedIndividual === "string") {
    const index = report.linkedIndividuals.findIndex((i: any) => String(i) === body.removeLinkedIndividual);
    if (index > -1) {
      report.linkedIndividuals.splice(index, 1);
      auditEntries.push({
        actorUserId,
        actionType: "link_removed",
        timestamp: new Date(),
        note: `Individual: ${body.removeLinkedIndividual}`,
      });
    }
  }
  
  // Push all audit entries
  auditEntries.forEach(entry => report.auditTrail.push(entry));
  
  await report.save();

  return NextResponse.json({
    ok: true,
    report: {
      id: report._id,
      severity: report.severity,
      status: report.status,
      assignedTo: report.assignedTo ?? null,
      internalNotes: report.internalNotes,
      linkedInstitutions: report.linkedInstitutions,
      linkedIndividuals: report.linkedIndividuals,
      flags: report.flags,
    },
  });
}
