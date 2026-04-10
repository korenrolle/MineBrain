import { prisma } from "@minebrain/database";
import { NextResponse } from "next/server";
import type { DashboardStats } from "@minebrain/shared";

export async function GET() {
  const [workers, alertCount, actionCount] = await Promise.all([
    prisma.worker.findMany(),
    prisma.alert.count({ where: { status: "ACTIVE" } }),
    prisma.action.count({
      where: { createdAt: { gte: new Date(Date.now() - 86400000) } },
    }),
  ]);

  const stats: DashboardStats = {
    totalWorkers: workers.length,
    onlineWorkers: workers.filter((w) => w.status === "ONLINE").length,
    offlineWorkers: workers.filter((w) => w.status === "OFFLINE").length,
    errorWorkers: workers.filter((w) => w.status === "ERROR").length,
    totalHashrate: workers.reduce((sum, w) => sum + (w.hashrate ?? 0), 0),
    totalPower: workers.reduce((sum, w) => sum + (w.powerDraw ?? 0), 0),
    activeAlerts: alertCount,
    recentActions: actionCount,
  };

  return NextResponse.json({ data: stats });
}
