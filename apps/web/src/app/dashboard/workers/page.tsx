import { prisma } from "@minebrain/database";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { WorkerStatusBadge } from "@/components/worker-status-badge";
import {
  formatHashrate,
  formatPower,
  formatTemp,
  formatRelativeTime,
  formatUptime,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WorkersPage() {
  const workers = await prisma.worker.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { alerts: { where: { status: "ACTIVE" } } } },
    },
  });

  return (
    <>
      <PageHeader
        title="Workers"
        description={`${workers.length} mining rigs registered`}
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-left text-gray-400">
                <th className="px-4 pb-3 font-medium">Name</th>
                <th className="px-4 pb-3 font-medium">Status</th>
                <th className="px-4 pb-3 font-medium">Coin</th>
                <th className="px-4 pb-3 font-medium text-right">Hashrate</th>
                <th className="px-4 pb-3 font-medium text-right">Temp</th>
                <th className="px-4 pb-3 font-medium text-right">Power</th>
                <th className="px-4 pb-3 font-medium text-right">Uptime</th>
                <th className="px-4 pb-3 font-medium text-right">Last Seen</th>
                <th className="px-4 pb-3 font-medium text-right">Alerts</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((worker) => (
                <tr
                  key={worker.id}
                  className="border-b border-gray-800/50 transition-colors hover:bg-gray-800/30 last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/workers/${worker.id}`}
                      className="font-medium text-white hover:text-brand-400"
                    >
                      {worker.name}
                    </Link>
                    {worker.rigId && (
                      <p className="text-xs text-gray-500">{worker.rigId}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <WorkerStatusBadge status={worker.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-300">
                    {worker.currentCoin ?? "—"}
                    {worker.currentAlgo && (
                      <span className="ml-1 text-xs text-gray-500">
                        ({worker.currentAlgo})
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">
                    {formatHashrate(worker.hashrate)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={
                        worker.temperature && worker.temperature > 80
                          ? "text-red-400"
                          : "text-gray-300"
                      }
                    >
                      {formatTemp(worker.temperature)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">
                    {formatPower(worker.powerDraw)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">
                    {formatUptime(worker.uptime)}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">
                    {formatRelativeTime(worker.lastSeenAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {worker._count.alerts > 0 ? (
                      <span className="badge bg-red-400/10 text-red-400">
                        {worker._count.alerts}
                      </span>
                    ) : (
                      <span className="text-gray-600">0</span>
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
