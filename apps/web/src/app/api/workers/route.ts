import { prisma } from "@minebrain/database";
import { NextResponse } from "next/server";

export async function GET() {
  const workers = await prisma.worker.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ data: workers });
}
