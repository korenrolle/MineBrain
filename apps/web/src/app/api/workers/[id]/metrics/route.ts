import { prisma } from "@minebrain/database";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const metrics = await prisma.workerMetric.findMany({
    where: { workerId: id },
    orderBy: { recordedAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ data: metrics });
}
