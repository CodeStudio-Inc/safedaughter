import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { rateLimit } from "@/lib/rateLimit";
import { getSessionUserById } from "@/lib/auth";
import { Lesson } from "@/models/Lesson";
import { Progress } from "@/models/Progress";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("sdi_session")?.value;
  const session = await getSessionUserById(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = request.headers.get("x-forwarded-for") ?? "local";
  const limit = rateLimit(`quiz:${ip}`, 20, 60_000);

  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  }

  const body = await request.json();
  const lessonId = String(body.lessonId ?? "");
  const answerIndex = Number(body.answerIndex ?? -1);

  if (!lessonId || Number.isNaN(answerIndex)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await connectToDatabase();

  const lesson = await Lesson.findById(lessonId).lean();
  if (!lesson?.quiz || typeof lesson.quiz.answerIndex !== "number") {
    return NextResponse.json({ error: "Quiz not available" }, { status: 404 });
  }

  const score = lesson.quiz.answerIndex === answerIndex ? 100 : 0;
  const completedAt = new Date();

  await Progress.findOneAndUpdate(
    { userId: session.user._id, lessonId: lesson._id },
    { userId: session.user._id, lessonId: lesson._id, quizScore: score, completedAt },
    { upsert: true, new: true }
  );

  return NextResponse.json({ ok: true, score });
}
