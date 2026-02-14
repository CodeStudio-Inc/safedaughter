import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Program } from "@/models/Program";
import { Module } from "@/models/Module";
import { Lesson } from "@/models/Lesson";
import { Resource } from "@/models/Resource";
import { SafetyReport } from "@/models/SafetyReport";
import { User } from "@/models/User";
import { seedPrograms } from "@/data/seed";

export async function POST(request: Request) {
  const seedKey = request.headers.get("x-seed-key");

  if (!process.env.SEED_KEY || seedKey !== process.env.SEED_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();

  const results = [];

  for (const programSeed of seedPrograms) {
    const program = await Program.findOneAndUpdate(
      { slug: programSeed.slug },
      {
        slug: programSeed.slug,
        title: programSeed.title,
        summary: programSeed.summary,
        objectives: programSeed.objectives,
      },
      { new: true, upsert: true }
    );

    for (const moduleSeed of programSeed.modules ?? []) {
      const module = await Module.findOneAndUpdate(
        { programId: program._id, title: moduleSeed.title },
        {
          programId: program._id,
          title: moduleSeed.title,
          order: moduleSeed.order ?? 0,
        },
        { new: true, upsert: true }
      );

      for (const lessonSeed of moduleSeed.lessons ?? []) {
        await Lesson.findOneAndUpdate(
          { moduleId: module._id, title: lessonSeed.title },
          {
            moduleId: module._id,
            title: lessonSeed.title,
            content: lessonSeed.content,
            videoUrl: "videoUrl" in lessonSeed ? lessonSeed.videoUrl : undefined,
            pdfUrl: "pdfUrl" in lessonSeed ? lessonSeed.pdfUrl : undefined,
            quiz: "quiz" in lessonSeed ? lessonSeed.quiz : undefined,
          },
          { new: true, upsert: true }
        );
      }
    }

    for (const resourceSeed of programSeed.resources ?? []) {
      await Resource.findOneAndUpdate(
        { programId: program._id, title: resourceSeed.title },
        {
          programId: program._id,
          title: resourceSeed.title,
          type: resourceSeed.type,
          url: resourceSeed.url,
        },
        { new: true, upsert: true }
      );
    }

    results.push({ slug: program.slug });
  }

  // Seed Safety Reports for dashboard testing
  const users = await User.find({ role: { $ne: "admin" } }).limit(5);
  const categories = [
    "harassment",
    "abuse",
    "forced_marriage_risk",
    "trafficking_risk",
    "domestic_violence",
    "online_exploitation",
    "other",
  ];
  const severities = ["low", "medium", "high"];
  const statuses = ["new", "in_review", "escalated", "closed"];
  
  const reportTemplates = [
    {
      title: "Concerning Messages from Unknown Contact",
      description: "I received several threatening messages on social media from someone I don't know. They have my personal information and are demanding money.",
      category: "online_exploitation",
      severity: "high",
      status: "new",
      immediateDanger: false,
    },
    {
      title: "Workplace Harassment Incident",
      description: "My supervisor has been making inappropriate comments and unwanted advances. This has been happening for the past two weeks.",
      category: "harassment",
      severity: "medium",
      status: "in_review",
      immediateDanger: false,
    },
    {
      title: "Family Pressure for Marriage",
      description: "My family is pressuring me to marry someone I've never met. They say I have no choice and must go through with it next month.",
      category: "forced_marriage_risk",
      severity: "high",
      status: "escalated",
      immediateDanger: true,
    },
    {
      title: "Domestic Violence at Home",
      description: "There is ongoing physical violence at home. I'm scared and don't know where to turn for help.",
      category: "domestic_violence",
      severity: "high",
      status: "new",
      immediateDanger: true,
    },
    {
      title: "Suspicious Job Offer",
      description: "I was offered a job abroad but the contract seems strange. They're asking me to surrender my documents and the pay structure is unclear.",
      category: "trafficking_risk",
      severity: "medium",
      status: "in_review",
      immediateDanger: false,
    },
    {
      title: "Verbal Abuse from Family Member",
      description: "I'm experiencing constant verbal abuse and emotional manipulation at home. It's affecting my mental health.",
      category: "abuse",
      severity: "medium",
      status: "closed",
      immediateDanger: false,
    },
    {
      title: "Online Stalking and Doxxing",
      description: "Someone has posted my personal information online including my address and phone number. I'm receiving threatening calls.",
      category: "online_exploitation",
      severity: "high",
      status: "escalated",
      immediateDanger: true,
    },
    {
      title: "Discrimination at School",
      description: "I'm facing discrimination and bullying at school based on my gender. The teachers are not taking it seriously.",
      category: "harassment",
      severity: "low",
      status: "in_review",
      immediateDanger: false,
    },
    {
      title: "Forced to Drop Out of School",
      description: "My family wants me to drop out of school to help with household duties. They say education is not important for girls.",
      category: "other",
      severity: "medium",
      status: "new",
      immediateDanger: false,
    },
    {
      title: "Physical Abuse from Partner",
      description: "My partner has become physically violent. I need help but I'm afraid to tell anyone.",
      category: "domestic_violence",
      severity: "high",
      status: "new",
      immediateDanger: true,
    },
    {
      title: "Catfishing and Financial Scam",
      description: "Someone I met online has been asking for money and making promises. I think I'm being scammed.",
      category: "online_exploitation",
      severity: "low",
      status: "closed",
      immediateDanger: false,
    },
    {
      title: "Workplace Sexual Harassment",
      description: "A coworker has been making unwanted sexual advances and inappropriate touching. Management has not responded to my complaints.",
      category: "harassment",
      severity: "high",
      status: "in_review",
      immediateDanger: false,
    },
    {
      title: "Emotional Abuse and Control",
      description: "My partner controls all my movements, monitors my phone, and isolates me from friends and family.",
      category: "abuse",
      severity: "high",
      status: "escalated",
      immediateDanger: false,
    },
    {
      title: "Threatened with Honor Violence",
      description: "My family discovered I have a boyfriend and they're threatening serious consequences. I fear for my safety.",
      category: "domestic_violence",
      severity: "high",
      status: "new",
      immediateDanger: true,
    },
    {
      title: "Inappropriate Teacher Behavior",
      description: "A teacher at my school has been making inappropriate comments and requesting private meetings outside school hours.",
      category: "harassment",
      severity: "medium",
      status: "in_review",
      immediateDanger: false,
    },
  ];

  const safetyReports: any[] = [];

  for (let i = 0; i < reportTemplates.length; i++) {
    const template = reportTemplates[i];
    const daysAgo = Math.floor(Math.random() * 30); // Random date in last 30 days
    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - daysAgo);

    const isAnonymous = Math.random() > 0.6; // 40% linked to accounts
    const user = isAnonymous ? null : users[i % users.length];

    const report = {
      title: template.title,
      description: template.description,
      category: template.category,
      tags: [template.category, template.severity],
      severity: template.severity,
      status: template.status,
      immediateDanger: template.immediateDanger,
      
      happenedWhen: new Date(createdDate.getTime() - 86400000 * Math.floor(Math.random() * 7)), // Within a week before report
      happenedWhere: isAnonymous ? undefined : "Local area",
      
      reporterType: isAnonymous ? "anonymous" : "user",
      linkToAccount: !isAnonymous,
      userId: user?._id,
      
      contactInfo: isAnonymous ? undefined : "Contact via platform messages",
      preferredContactMethod: isAnonymous ? "none" : "email",
      
      assignedTo: template.severity === "high" ? "Admin Team" : undefined,
      internalNotes: template.status !== "new" ? ["Initial review completed"] : [],
      flags: template.immediateDanger ? ["immediate_danger", "needs_follow_up"] : [],
      
      auditTrail: [
        {
          actionType: "report_created",
          timestamp: createdDate,
          note: "Report submitted",
          before: undefined,
          after: undefined,
        },
      ] as Array<{
        actionType: string;
        timestamp: Date;
        note?: string;
        before?: string;
        after?: string;
      }>,
      
      createdAt: createdDate,
      updatedAt: createdDate,
    };

    if (template.status === "in_review") {
      report.auditTrail.push({
        actionType: "status_updated",
        timestamp: new Date(createdDate.getTime() + 3600000), // 1 hour later
        before: "new",
        after: "in_review",
        note: "Case under review",
      });
    } else if (template.status === "escalated") {
      report.auditTrail.push({
        actionType: "status_updated",
        timestamp: new Date(createdDate.getTime() + 3600000),
        before: "new",
        after: "in_review",
        note: "Case under review",
      });
      report.auditTrail.push({
        actionType: "status_updated",
        timestamp: new Date(createdDate.getTime() + 7200000), // 2 hours later
        before: "in_review",
        after: "escalated",
        note: "Escalated to senior coordinator",
      });
    } else if (template.status === "closed") {
      report.auditTrail.push({
        actionType: "status_updated",
        timestamp: new Date(createdDate.getTime() + 3600000),
        before: "new",
        after: "in_review",
        note: "Case under review",
      });
      report.auditTrail.push({
        actionType: "status_updated",
        timestamp: new Date(createdDate.getTime() + 86400000), // 1 day later
        before: "in_review",
        after: "closed",
        note: "Case resolved",
      });
    }

    safetyReports.push(report);
  }

  // Insert all reports
  await SafetyReport.deleteMany({}); // Clear existing dummy data
  await SafetyReport.insertMany(safetyReports);

  return NextResponse.json({ 
    ok: true, 
    programs: results,
    safetyReports: safetyReports.length,
  });
}
