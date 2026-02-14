import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { getPaginationParams } from "@/lib/pagination";
import { ForumGroup } from "@/models/ForumGroup";
import { Post } from "@/models/Post";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const params = await context.params;
  await connectToDatabase();

  const group = await ForumGroup.findOne({ slug: params.slug }).lean();
  if (!group) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 20,
    maxPageSize: 50,
  });
  const posts = await Post.find({ groupId: group._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = posts.length > pageSize;
  const pageItems = hasMore ? posts.slice(0, pageSize) : posts;

  return NextResponse.json({
    group: {
      id: group._id,
      slug: group.slug,
      title: group.title,
      description: group.description ?? "",
      roles: group.roles ?? [],
    },
    posts: pageItems.map((post) => ({
      id: post._id,
      title: post.title,
      body: post.body,
      createdAt: post.createdAt,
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
  context: { params: Promise<{ slug: string }> }
) {
  const params = await context.params;
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();

  const group = await ForumGroup.findOne({ slug: params.slug }).lean();
  if (!group) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (Array.isArray(group.roles) && group.roles.length > 0) {
    if (!group.roles.includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const content = String(body.body ?? "").trim();

  if (!title || !content) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const post = await Post.create({
    groupId: group._id,
    authorId: session.user._id,
    title,
    body: content,
  });

  return NextResponse.json({
    post: {
      id: post._id,
      title: post.title,
      body: post.body,
      createdAt: post.createdAt,
    },
  });
}
