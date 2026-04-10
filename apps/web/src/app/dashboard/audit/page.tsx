import { prisma } from "@minebrain/database";
import { PageHeader } from "@/components/page-header";
import { formatRelativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const entries = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <>
      <PageHeader
        title="Audit Log"
        description="Transparent record of all system events, decisions, and actions"
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-left text-gray-400">
                <th className="px-4 pb-3 font-medium">Time</th>
                <th className="px-4 pb-3 font-medium">Entity</th>
                <th className="px-4 pb-3 font-medium">Action</th>
                <th className="px-4 pb-3 font-medium">Details</th>
                <th className="px-4 pb-3 font-medium">By</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-gray-800/50 last:border-0"
                >
                  <td className="px-4 py-3 text-gray-400">
                    {formatRelativeTime(entry.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge bg-gray-800 text-gray-400">
                      {entry.entityType}
                    </span>
                    {entry.entityId && (
                      <span className="ml-2 text-xs text-gray-600">
                        {entry.entityId.length > 16
                          ? `${entry.entityId.slice(0, 16)}...`
                          : entry.entityId}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-300">
                    {entry.action}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {entry.details
                      ? JSON.stringify(entry.details).slice(0, 80)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {entry.performedBy ?? "—"}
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
