import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { Progress } from "@/models/Progress";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("sdi_session")?.value;
  const session = await getSessionUserById(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  await connectToDatabase();

  const progress = await Progress.findOne({
    userId: session.user._id,
    lessonId: params.id,
  }).lean();

  const totalCompleted = await Progress.countDocuments({
    userId: session.user._id,
    completedAt: { $ne: null },
  });

  const badges = [] as string[];

  if (totalCompleted >= 1) {
    badges.push("first-lesson");
  }

  if (totalCompleted >= 5) {
    badges.push("learning-streak-5");
  }

  return NextResponse.json({
    progress: {
      completedAt: progress?.completedAt ?? null,
      quizScore: progress?.quizScore ?? null,
    },
    badges,
  });
}
