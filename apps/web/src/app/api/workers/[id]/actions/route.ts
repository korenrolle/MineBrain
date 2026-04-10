import { prisma } from "@minebrain/database";
import type { Prisma } from "@minebrain/database";
import { NextResponse } from "next/server";
import type { ActionType } from "@minebrain/shared";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const actions = await prisma.action.findMany({
    where: { workerId: id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ data: actions });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { type, actionParams } = body as {
    type: ActionType;
    actionParams?: Prisma.InputJsonValue;
  };

  // Validate worker exists
  const worker = await prisma.worker.findUnique({ where: { id } });
  if (!worker) {
    return NextResponse.json({ error: "Worker not found" }, { status: 404 });
  }

  // Create simulated action
  const action = await prisma.action.create({
    data: {
      workerId: id,
      type,
      status: "SIMULATED",
      params: actionParams ?? undefined,
      triggeredBy: "manual",
      completedAt: new Date(),
      result: { simulated: true, message: `${type} simulated for ${worker.name}` },
    },
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      entityType: "action",
      entityId: action.id,
      action: `${type}_manual`,
      details: { workerId: id, workerName: worker.name },
      performedBy: "admin",
    },
  });

  return NextResponse.json({ data: action }, { status: 201 });
}
