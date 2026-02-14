import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { getSessionUserById } from "@/lib/auth";
import { SafetyReport } from "@/models/SafetyReport";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`safety:${ip}`, 5, 60_000);

  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  const body = await request.json();
  
  // Required fields
  const description = String(body.description ?? "").trim();
  const category = String(body.category ?? "other");
  
  if (!description || description.length > 10000) {
    return NextResponse.json(
      { error: "Description is required and must be under 10,000 characters" },
      { status: 400 }
    );
  }
  
  const validCategories = [
    "harassment",
    "abuse",
    "forced_marriage_risk",
    "trafficking_risk",
    "domestic_violence",
    "online_exploitation",
    "other",
  ];
  
  if (!validCategories.includes(category)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }
  
  // Optional fields with validation
  const title = body.title ? String(body.title).trim().slice(0, 200) : undefined;
  const tags = Array.isArray(body.tags) ? body.tags.map((t: string) => String(t).slice(0, 50)).slice(0, 10) : undefined;
  
  const happenedWhen = body.happenedWhen ? new Date(body.happenedWhen) : undefined;
  const happenedWhenApprox = body.happenedWhenApprox ? String(body.happenedWhenApprox).slice(0, 500) : undefined;
  const happenedWhere = body.happenedWhere ? String(body.happenedWhere).slice(0, 500) : undefined;
  
  const peopleInvolved = body.peopleInvolved ? String(body.peopleInvolved).slice(0, 2000) : undefined;
  const witnesses = body.witnesses ? String(body.witnesses).slice(0, 2000) : undefined;
  
  const injuriesOrDamage = body.injuriesOrDamage ? String(body.injuriesOrDamage).slice(0, 2000) : undefined;
  const immediateDanger = Boolean(body.immediateDanger);
  
  const validContactedOptions = ["none", "guardian", "mentor", "clinic", "police", "other"];
  const contactedSomeoneAlready = body.contactedSomeoneAlready && validContactedOptions.includes(body.contactedSomeoneAlready)
    ? body.contactedSomeoneAlready
    : undefined;
  const responseDetails = body.responseDetails ? String(body.responseDetails).slice(0, 2000) : undefined;
  
  // Reporter info
  const anonymous = Boolean(body.anonymous ?? true);
  const linkToAccount = !anonymous && Boolean(body.linkToAccount);
  const userId = linkToAccount && session?.user?._id ? session.user._id : undefined;
  
  const contactInfo = body.contactInfo ? String(body.contactInfo).slice(0, 500) : undefined;
  const validContactMethods = ["none", "phone", "email"];
  const preferredContactMethod = body.preferredContactMethod && validContactMethods.includes(body.preferredContactMethod)
    ? body.preferredContactMethod
    : undefined;
  const safeTimeToContact = body.safeTimeToContact ? String(body.safeTimeToContact).slice(0, 500) : undefined;

  // Attachments
  const attachments = Array.isArray(body.attachments) 
    ? body.attachments.map((att: any) => ({
        name: String(att.name || "").slice(0, 255),
        type: String(att.type || "").slice(0, 100),
        size: Number(att.size) || 0,
        storedUrl: String(att.url || "").slice(0, 500),
      }))
    : [];

  await connectToDatabase();

  const report = await SafetyReport.create({
    title,
    description,
    category,
    tags,
    
    severity: immediateDanger ? "high" : "medium",
    status: "new",
    
    happenedWhen,
    happenedWhenApprox,
    happenedWhere,
    
    peopleInvolved,
    witnesses,
    
    injuriesOrDamage,
    immediateDanger,
    
    contactedSomeoneAlready,
    responseDetails,
    
    reporterType: anonymous ? "anonymous" : "user",
    linkToAccount,
    userId,
    
    contactInfo,
    preferredContactMethod,
    safeTimeToContact,
    
    attachments,
    internalNotes: [],
    linkedInstitutions: [],
    linkedIndividuals: [],
    flags: immediateDanger ? ["immediate_danger"] : [],
    
    auditTrail: [
      {
        actorUserId: userId,
        actionType: "report_created",
        timestamp: new Date(),
        note: anonymous ? "Anonymous report" : "User report",
      },
    ],
  });

  return NextResponse.json({ reportId: report._id, ok: true });
}
