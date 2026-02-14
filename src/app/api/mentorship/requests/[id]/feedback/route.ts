import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { MentorshipRequest } from "@/models/MentorshipRequest";
import { MentorshipFeedback } from "@/models/MentorshipFeedback";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const rating = Number(body.rating ?? 0);
  const comments = String(body.comments ?? "").trim();

  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be 1-5" }, { status: 400 });
  }

  await connectToDatabase();
  const requestDoc = await MentorshipRequest.findById(params.id).lean();

  if (!requestDoc || requestDoc.requesterId.toString() !== session.user._id.toString()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const feedback = await MentorshipFeedback.findOneAndUpdate(
    { requestId: requestDoc._id },
    { rating, comments },
    { upsert: true, new: true }
  );

  return NextResponse.json({
    feedback: {
      id: feedback._id,
      rating: feedback.rating,
      comments: feedback.comments ?? "",
    },
  });
}
