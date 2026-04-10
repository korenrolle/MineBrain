import { prisma } from "@minebrain/database";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { WorkerStatusBadge } from "@/components/worker-status-badge";
import { AlertSeverityBadge } from "@/components/alert-severity-badge";
import { WorkerMetricCharts } from "@/components/worker-metric-charts";
import {
  formatHashrate,
  formatPower,
  formatTemp,
  formatRelativeTime,
  formatUptime,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WorkerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [worker, metrics, alerts, actions] = await Promise.all([
    prisma.worker.findUnique({ where: { id } }),
    prisma.workerMetric.findMany({
      where: { workerId: id },
      orderBy: { recordedAt: "desc" },
      take: 20,
    }),
    prisma.alert.findMany({
      where: { workerId: id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.action.findMany({
      where: { workerId: id },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  if (!worker) notFound();

  const metricsAscending = [...metrics].sort(
    (a, b) => a.recordedAt.getTime() - b.recordedAt.getTime()
  );

  return (
    <>
      <PageHeader
        title={worker.name}
        description={`${worker.rigId ?? "No rig ID"} · ${worker.ipAddress ?? "No IP"}`}
        actions={
          <Link href="/dashboard/workers" className="btn-secondary">
            Back to Workers
          </Link>
        }
      />

      {/* Worker Info Grid */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <InfoTile label="Status">
          <WorkerStatusBadge status={worker.status} />
        </InfoTile>
        <InfoTile label="Coin">
          <span className="text-lg font-semibold text-white">
            {worker.currentCoin ?? "—"}
          </span>
          {worker.currentAlgo && (
            <span className="text-xs text-gray-500">{worker.currentAlgo}</span>
          )}
        </InfoTile>
        <InfoTile label="Hashrate">
          <span className="text-lg font-semibold text-white">
            {formatHashrate(worker.hashrate)}
          </span>
        </InfoTile>
        <InfoTile label="Temperature">
          <span
            className={`text-lg font-semibold ${
              worker.temperature && worker.temperature > 80
                ? "text-red-400"
                : "text-white"
            }`}
          >
            {formatTemp(worker.temperature)}
          </span>
        </InfoTile>
        <InfoTile label="Power">
          <span className="text-lg font-semibold text-white">
            {formatPower(worker.powerDraw)}
          </span>
        </InfoTile>
        <InfoTile label="Uptime">
          <span className="text-lg font-semibold text-white">
            {formatUptime(worker.uptime)}
          </span>
        </InfoTile>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <WorkerMetricCharts
          metrics={metricsAscending.map((metric) => ({
            recordedAt: metric.recordedAt.toISOString(),
            hashrate: metric.hashrate,
            temperature: metric.temperature,
          }))}
        />

        {/* Recent Metrics */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Recent Metrics
          </h2>
          {metrics.length === 0 ? (
            <p className="text-sm text-gray-500">No metrics recorded yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-left text-gray-400">
                    <th className="pb-2 font-medium">Time</th>
                    <th className="pb-2 font-medium text-right">Hashrate</th>
                    <th className="pb-2 font-medium text-right">Temp</th>
                    <th className="pb-2 font-medium text-right">Power</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.slice(0, 10).map((m) => (
                    <tr
                      key={m.id}
                      className="border-b border-gray-800/50 last:border-0"
                    >
                      <td className="py-2 text-gray-400">
                        {formatRelativeTime(m.recordedAt)}
                      </td>
                      <td className="py-2 text-right text-gray-300">
                        {formatHashrate(m.hashrate)}
                      </td>
                      <td className="py-2 text-right text-gray-300">
                        {formatTemp(m.temperature)}
                      </td>
                      <td className="py-2 text-right text-gray-300">
                        {formatPower(m.powerDraw)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Alerts */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-white">Alerts</h2>
          {alerts.length === 0 ? (
            <p className="text-sm text-gray-500">No alerts for this worker</p>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-lg border border-gray-800 p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertSeverityBadge severity={alert.severity} />
                      <span className="text-sm font-medium text-white">
                        {alert.title}
                      </span>
                    </div>
                    <span className="badge bg-gray-800 text-gray-400">
                      {alert.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-400">{alert.message}</p>
                  <p className="mt-1 text-xs text-gray-600">
                    {formatRelativeTime(alert.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="card lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-white">Actions</h2>
          {actions.length === 0 ? (
            <p className="text-sm text-gray-500">
              No actions recorded for this worker
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-left text-gray-400">
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Triggered By</th>
                    <th className="pb-2 font-medium text-right">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {actions.map((action) => (
                    <tr
                      key={action.id}
                      className="border-b border-gray-800/50 last:border-0"
                    >
                      <td className="py-2 text-gray-300">{action.type}</td>
                      <td className="py-2">
                        <span
                          className={`badge ${
                            action.status === "SIMULATED"
                              ? "bg-blue-400/10 text-blue-400"
                              : action.status === "COMPLETED"
                                ? "bg-emerald-400/10 text-emerald-400"
                                : action.status === "FAILED"
                                  ? "bg-red-400/10 text-red-400"
                                  : "bg-gray-400/10 text-gray-400"
                          }`}
                        >
                          {action.status}
                        </span>
                      </td>
                      <td className="py-2 text-gray-500">
                        {action.triggeredBy ?? "—"}
                      </td>
                      <td className="py-2 text-right text-gray-500">
                        {formatRelativeTime(action.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function InfoTile({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card-compact">
      <p className="mb-1 text-xs text-gray-400">{label}</p>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}
