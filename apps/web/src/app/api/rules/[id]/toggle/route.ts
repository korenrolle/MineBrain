import { prisma } from "@minebrain/database";
import { NextResponse } from "next/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const { enabled } = body as { enabled: boolean };

    const rule = await prisma.rule.update({
      where: { id },
      data: { enabled },
    });

    await prisma.auditLog.create({
      data: {
        entityType: "rule",
        entityId: id,
        action: enabled ? "enabled" : "disabled",
        details: { ruleName: rule.name },
        performedBy: "admin",
      },
    });

    return NextResponse.json({ data: rule });
  } catch {
    return NextResponse.json({ error: "Rule not found" }, { status: 404 });
  }
}
