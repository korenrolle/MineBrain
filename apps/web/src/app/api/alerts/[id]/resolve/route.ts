import { prisma } from "@minebrain/database";
import { NextResponse } from "next/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const alert = await prisma.alert.update({
      where: { id },
      data: { status: "RESOLVED", resolvedAt: new Date() },
    });

    await prisma.auditLog.create({
      data: {
        entityType: "alert",
        entityId: id,
        action: "resolved",
        performedBy: "admin",
      },
    });

    return NextResponse.json({ data: alert });
  } catch {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }
}
