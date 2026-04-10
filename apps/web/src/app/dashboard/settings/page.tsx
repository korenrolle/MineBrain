import { prisma } from "@minebrain/database";
import { PageHeader } from "@/components/page-header";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const integrations = await prisma.integration.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <>
      <PageHeader
        title="Settings"
        description="Integrations and system configuration"
      />

      <div className="space-y-6">
        {/* Integrations */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Integrations
          </h2>
          {integrations.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-700 p-8 text-center">
              <p className="text-gray-400">No integrations configured yet</p>
              <p className="mt-2 text-sm text-gray-500">
                Integrations with HiveOS, minerstat, NiceHash, Telegram, and
                more will be available in future versions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {integrations.map((integration) => (
                <div
                  key={integration.id}
                  className="flex items-center justify-between rounded-lg border border-gray-800 p-4"
                >
                  <div>
                    <h3 className="font-medium text-white">
                      {integration.name}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {integration.provider} · {integration.type}
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      integration.enabled
                        ? "bg-emerald-400/10 text-emerald-400"
                        : "bg-gray-400/10 text-gray-400"
                    }`}
                  >
                    {integration.enabled ? "Active" : "Disabled"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System Info */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-white">
            System Info
          </h2>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-gray-400">Version</dt>
              <dd className="font-medium text-white">0.1.0 (MVP)</dd>
            </div>
            <div>
              <dt className="text-gray-400">Mode</dt>
              <dd className="font-medium text-white">
                Simulation (mock adapters)
              </dd>
            </div>
            <div>
              <dt className="text-gray-400">Backend</dt>
              <dd className="font-medium text-white">Brain Service</dd>
            </div>
            <div>
              <dt className="text-gray-400">Database</dt>
              <dd className="font-medium text-white">PostgreSQL + Prisma</dd>
            </div>
          </dl>
        </div>

        {/* Placeholder Sections */}
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-white">
            Notification Channels
          </h2>
          <div className="rounded-lg border border-dashed border-gray-700 p-8 text-center">
            <p className="text-gray-400">Coming soon</p>
            <p className="mt-2 text-sm text-gray-500">
              Telegram, Discord, and email notifications will be configurable
              here.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
