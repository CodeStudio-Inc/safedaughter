import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Program } from "@/models/Program";
import { Module } from "@/models/Module";
import { Lesson } from "@/models/Lesson";
import { Resource } from "@/models/Resource";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const params = await context.params;
  await connectToDatabase();

  const program = await Program.findOne({ slug: params.slug }).lean();

  if (!program) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const modules = await Module.find({ programId: program._id })
    .sort({ order: 1 })
    .lean();

  const moduleIds = modules.map((module) => module._id);
  const lessons = await Lesson.find({ moduleId: { $in: moduleIds } }).lean();
  const resources = await Resource.find({ programId: program._id }).lean();

  const lessonsByModule = moduleIds.reduce<Record<string, typeof lessons>>(
    (acc, moduleId) => {
      acc[moduleId.toString()] = [];
      return acc;
    },
    {}
  );

  for (const lesson of lessons) {
    const key = lesson.moduleId.toString();
    if (!lessonsByModule[key]) {
      lessonsByModule[key] = [];
    }
    lessonsByModule[key].push(lesson);
  }

  const response = NextResponse.json({
    program: {
      id: program._id,
      slug: program.slug,
      title: program.title,
      summary: program.summary,
      objectives: program.objectives ?? [],
    },
    modules: modules.map((module) => ({
      id: module._id,
      title: module.title,
      order: module.order,
      lessons: (lessonsByModule[module._id.toString()] ?? []).map((lesson) => ({
        id: lesson._id,
        title: lesson.title,
      })),
    })),
    resources: resources.map((resource) => ({
      id: resource._id,
      title: resource.title,
      type: resource.type,
      url: resource.url,
    })),
  });

  response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  return response;
}
