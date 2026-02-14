import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getSessionUserById } from "@/lib/auth";
import { Flag } from "@/models/Flag";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const session = await getSessionUserById(cookieStore.get("sdi_session")?.value);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  const body = await request.json();
  const status = String(body.status ?? "");
  const notes = String(body.notes ?? "");

  if (!status) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  await connectToDatabase();
  const flag = await Flag.findByIdAndUpdate(
    params.id,
    { status, notes },
    { new: true }
  ).lean();

  if (!flag) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    flag: {
      id: flag._id,
      targetType: flag.targetType,
      targetId: flag.targetId,
      reason: flag.reason,
      status: flag.status,
      notes: flag.notes ?? "",
      createdAt: flag.createdAt,
    },
  });
}
