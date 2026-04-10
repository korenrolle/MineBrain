import { prisma } from "@minebrain/database";
import { NextResponse } from "next/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const alert = await prisma.alert.update({
    where: { id },
    data: { status: "ACKNOWLEDGED" },
  });

  await prisma.auditLog.create({
    data: {
      entityType: "alert",
      entityId: id,
      action: "acknowledged",
      performedBy: "admin",
    },
  });

  return NextResponse.json({ data: alert });
}
