import { prisma } from "@minebrain/database";
import { PageHeader } from "@/components/page-header";
import { AlertSeverityBadge } from "@/components/alert-severity-badge";
import { formatRelativeTime } from "@/lib/utils";
import Link from "next/link";
import { AlertActions } from "./alert-actions";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const alerts = await prisma.alert.findMany({
    orderBy: { createdAt: "desc" },
    include: { worker: { select: { name: true } } },
    take: 100,
  });

  const activeCount = alerts.filter((a) => a.status === "ACTIVE").length;

  return (
    <>
      <PageHeader
        title="Alerts"
        description={`${activeCount} active alert${activeCount !== 1 ? "s" : ""}`}
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-left text-gray-400">
                <th className="px-4 pb-3 font-medium">Severity</th>
                <th className="px-4 pb-3 font-medium">Title</th>
                <th className="px-4 pb-3 font-medium">Worker</th>
                <th className="px-4 pb-3 font-medium">Status</th>
                <th className="px-4 pb-3 font-medium">Source</th>
                <th className="px-4 pb-3 font-medium text-right">Created</th>
                <th className="px-4 pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr
                  key={alert.id}
                  className="border-b border-gray-800/50 transition-colors hover:bg-gray-800/30 last:border-0"
                >
                  <td className="px-4 py-3">
                    <AlertSeverityBadge severity={alert.severity} />
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-white">{alert.title}</p>
                      <p className="text-xs text-gray-400">{alert.message}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {alert.worker ? (
                      <Link
                        href={`/dashboard/workers/${alert.workerId}`}
                        className="text-brand-400 hover:text-brand-300"
                      >
                        {alert.worker.name}
                      </Link>
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${
                        alert.status === "ACTIVE"
                          ? "bg-red-400/10 text-red-400"
                          : alert.status === "ACKNOWLEDGED"
                            ? "bg-amber-400/10 text-amber-400"
                            : "bg-gray-400/10 text-gray-400"
                      }`}
                    >
                      {alert.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{alert.source}</td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {formatRelativeTime(alert.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {alert.status === "ACTIVE" && (
                      <AlertActions alertId={alert.id} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
