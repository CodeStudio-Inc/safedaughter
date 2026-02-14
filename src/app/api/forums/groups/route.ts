import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { getPaginationParams } from "@/lib/pagination";
import { ForumGroup } from "@/models/ForumGroup";

export async function GET(request: NextRequest) {
  await connectToDatabase();
  const { page, pageSize, skip, limit } = getPaginationParams(request, {
    pageSize: 20,
  });
  const groups = await ForumGroup.find({})
    .sort({ title: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const hasMore = groups.length > pageSize;
  const pageItems = hasMore ? groups.slice(0, pageSize) : groups;

  return NextResponse.json({
    groups: pageItems.map((group) => ({
      id: group._id,
      slug: group.slug,
      title: group.title,
      description: group.description ?? "",
      roles: group.roles ?? [],
    })),
    meta: {
      page,
      pageSize,
      hasMore,
    },
  });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const slug = String(body.slug ?? "").trim();
  const description = String(body.description ?? "");
  const roles = Array.isArray(body.roles) ? body.roles : [];

  if (!title || !slug) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await connectToDatabase();
  const group = await ForumGroup.create({ title, slug, description, roles });

  return NextResponse.json({
    group: {
      id: group._id,
      slug: group.slug,
      title: group.title,
      description: group.description ?? "",
      roles: group.roles ?? [],
    },
  });
}
