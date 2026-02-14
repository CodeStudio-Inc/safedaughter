import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { Flag } from "@/models/Flag";

export async function GET() {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const flags = await Flag.find({}).sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    flags: flags.map((flag) => ({
      id: flag._id,
      targetType: flag.targetType,
      targetId: flag.targetId,
      reason: flag.reason,
      status: flag.status,
      notes: flag.notes ?? "",
      createdAt: flag.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const targetType = String(body.targetType ?? "");
  const targetId = String(body.targetId ?? "");
  const reason = String(body.reason ?? "").trim();

  if (!targetType || !targetId || !reason) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await connectToDatabase();
  const flag = await Flag.create({
    targetType,
    targetId,
    reason,
    reporterId: session.user._id,
  });

  return NextResponse.json({
    flag: {
      id: flag._id,
      targetType: flag.targetType,
      targetId: flag.targetId,
      reason: flag.reason,
      status: flag.status,
      createdAt: flag.createdAt,
    },
  });
}
