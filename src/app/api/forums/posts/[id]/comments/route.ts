import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { getPaginationParams } from "@/lib/pagination";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  await connectToDatabase();

  const post = await Post.findById(params.id).lean();
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 30,
    maxPageSize: 100,
  });
  const comments = await Comment.find({ postId: post._id })
    .sort({ createdAt: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = comments.length > pageSize;
  const pageItems = hasMore ? comments.slice(0, pageSize) : comments;

  return NextResponse.json({
    post: {
      id: post._id,
      title: post.title,
      body: post.body,
      createdAt: post.createdAt,
    },
    comments: pageItems.map((comment) => ({
      id: comment._id,
      body: comment.body,
      createdAt: comment.createdAt,
    })),
    meta: {
      page,
      pageSize,
      hasMore,
    },
  });
}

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

  await connectToDatabase();

  const post = await Post.findById(params.id).lean();
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const content = String(body.body ?? "").trim();

  if (!content) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const comment = await Comment.create({
    postId: post._id,
    authorId: session.user._id,
    body: content,
  });

  return NextResponse.json({
    comment: {
      id: comment._id,
      body: comment.body,
      createdAt: comment.createdAt,
    },
  });
}
