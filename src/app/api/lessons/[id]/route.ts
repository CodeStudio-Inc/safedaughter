import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import { Module } from "@/models/Module";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  await connectToDatabase();

  const lesson = await Lesson.findById(params.id).lean();

  if (!lesson) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const module = await Module.findById(lesson.moduleId).lean();

  return NextResponse.json({
    lesson: {
      id: lesson._id,
      title: lesson.title,
      content: lesson.content,
      videoUrl: lesson.videoUrl,
      pdfUrl: lesson.pdfUrl,
      quiz: lesson.quiz
        ? {
            question: lesson.quiz.question,
            options: lesson.quiz.options,
          }
        : null,
      moduleId: lesson.moduleId,
      moduleTitle: module?.title ?? "",
    },
  });
}
