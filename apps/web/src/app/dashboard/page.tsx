import { prisma } from "@minebrain/database";
import { Server, Bell, Zap, Activity } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { PageHeader } from "@/components/page-header";
import { WorkerStatusBadge } from "@/components/worker-status-badge";
import { AlertSeverityBadge } from "@/components/alert-severity-badge";
import { formatHashrate, formatPower, formatRelativeTime } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [workers, alerts, recentActions, recentAudit] = await Promise.all([
    prisma.worker.findMany({ orderBy: { name: "asc" } }),
    prisma.alert.findMany({
      where: { status: "ACTIVE" },
      include: { worker: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.action.count({
      where: { createdAt: { gte: new Date(Date.now() - 86400000) } },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const onlineWorkers = workers.filter((w) => w.status === "ONLINE");
  const offlineWorkers = workers.filter((w) => w.status === "OFFLINE");
  const errorWorkers = workers.filter((w) => w.status === "ERROR");
  const totalHashrate = workers.reduce((sum, w) => sum + (w.hashrate ?? 0), 0);
  const totalPower = workers.reduce((sum, w) => sum + (w.powerDraw ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Mining operations overview"
      />

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Workers Online"
          value={`${onlineWorkers.length}/${workers.length}`}
          subtitle={
            offlineWorkers.length > 0
              ? `${offlineWorkers.length} offline`
              : "All operational"
          }
          icon={Server}
          color="text-emerald-400"
        />
        <StatCard
          title="Total Hashrate"
          value={formatHashrate(totalHashrate)}
          icon={Activity}
          color="text-brand-400"
        />
        <StatCard
          title="Total Power"
          value={formatPower(totalPower)}
          icon={Zap}
          color="text-amber-400"
        />
        <StatCard
          title="Active Alerts"
          value={alerts.length}
          subtitle={
            alerts.filter((a) => a.severity === "CRITICAL").length > 0
              ? `${alerts.filter((a) => a.severity === "CRITICAL").length} critical`
              : "No critical alerts"
          }
          icon={Bell}
          color={alerts.length > 0 ? "text-red-400" : "text-emerald-400"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Workers Table */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Workers</h2>
            <Link
              href="/dashboard/workers"
              className="text-sm text-brand-400 hover:text-brand-300"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-left text-gray-400">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Coin</th>
                  <th className="pb-3 font-medium text-right">Hashrate</th>
                </tr>
              </thead>
              <tbody>
                {workers.map((worker) => (
                  <tr
                    key={worker.id}
                    className="border-b border-gray-800/50 last:border-0"
                  >
                    <td className="py-3">
                      <Link
                        href={`/dashboard/workers/${worker.id}`}
                        className="font-medium text-white hover:text-brand-400"
                      >
                        {worker.name}
                      </Link>
                    </td>
                    <td className="py-3">
                      <WorkerStatusBadge status={worker.status} />
                    </td>
                    <td className="py-3 text-gray-300">
                      {worker.currentCoin ?? "—"}
                    </td>
                    <td className="py-3 text-right text-gray-300">
                      {formatHashrate(worker.hashrate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Active Alerts
            </h2>
            <Link
              href="/dashboard/alerts"
              className="text-sm text-brand-400 hover:text-brand-300"
            >
              View all
            </Link>
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-gray-500">No active alerts</p>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start justify-between rounded-lg border border-gray-800 p-3"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <AlertSeverityBadge severity={alert.severity} />
                      <span className="text-sm font-medium text-white">
                        {alert.title}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      {alert.message}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatRelativeTime(alert.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Audit Log */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              Recent Activity
            </h2>
            <Link
              href="/dashboard/audit"
              className="text-sm text-brand-400 hover:text-brand-300"
            >
              View full log
            </Link>
          </div>
          <div className="space-y-2">
            {recentAudit.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-lg border border-gray-800/50 px-3 py-2"
              >
                <div className="flex items-center gap-3">
                  <span className="badge bg-gray-800 text-gray-400">
                    {entry.entityType}
                  </span>
                  <span className="text-sm text-gray-300">
                    {entry.action}
                  </span>
                  {entry.entityId && (
                    <span className="text-xs text-gray-500">
                      {entry.entityId.slice(0, 12)}...
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  {formatRelativeTime(entry.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
